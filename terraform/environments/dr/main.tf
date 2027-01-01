data "aws_route53_zone" "main" {
  name         = var.domain_name
  private_zone = false
}

data "terraform_remote_state" "primary" {
  backend = "s3"

  config = {
    bucket = "techstore-terraform-state-primary-2026"
    key    = "primary/terraform.tfstate"
    region = "ap-south-2"
  }
}

module "networking" {
  count  = var.create_networking ? 1 : 0
  source = "../../modules/networking"

  project_name             = var.project_name
  environment              = var.environment
  vpc_cidr                 = var.vpc_cidr
  public_subnet_cidrs      = var.public_subnet_cidrs
  application_subnet_cidrs = var.application_subnet_cidrs
  database_subnet_cidrs    = var.database_subnet_cidrs
}

module "security" {
  count  = var.create_security ? 1 : 0
  source = "../../modules/security"

  project_name     = var.project_name
  environment      = var.environment
  vpc_id           = module.networking[0].vpc_id
  application_port = var.application_port
  database_port    = var.database_port
}

module "frontend_storage" {
  count  = var.create_frontend_storage ? 1 : 0
  source = "../../modules/frontend-storage"

  project_name = var.project_name
  environment  = var.environment

}

module "s3_replication" {
  count  = var.create_frontend_storage ? 1 : 0
  source = "../../modules/s3-replication"

  providers = {
    aws         = aws
    aws.primary = aws.primary
  }

  project_name = var.project_name

  # Mumbai source buckets
  primary_frontend_bucket_id  = data.terraform_remote_state.primary.outputs.primary_frontend_bucket_name
  primary_frontend_bucket_arn = data.terraform_remote_state.primary.outputs.primary_frontend_bucket_arn

  primary_product_images_bucket_id  = data.terraform_remote_state.primary.outputs.primary_product_images_bucket_name
  primary_product_images_bucket_arn = data.terraform_remote_state.primary.outputs.primary_product_images_bucket_arn

  # Hyderabad destination buckets
  dr_frontend_bucket_arn       = module.frontend_storage[0].frontend_bucket_arn
  dr_product_images_bucket_arn = module.frontend_storage[0].product_images_bucket_arn

  depends_on = [
    module.frontend_storage
  ]
}

module "alb_certificate" {
  count  = var.create_acm_certificate ? 1 : 0
  source = "../../modules/acm-certificate"

  domain_name               = "api.${var.domain_name}"
  certificate_name          = "${var.project_name}-${var.environment}-alb-certificate"
  key_algorithm             = "RSA_2048"
  zone_id                   = data.aws_route53_zone.main.zone_id
  create_validation_records = false
}

module "alb" {
  count  = var.create_alb ? 1 : 0
  source = "../../modules/alb"

  project_name          = var.project_name
  environment           = var.environment
  vpc_id                = module.networking[0].vpc_id
  public_subnet_ids     = module.networking[0].public_subnet_ids
  alb_security_group_id = module.security[0].alb_security_group_id
  application_port      = var.application_port

  alb_certificate_arn = module.alb_certificate[0].certificate_arn
}

data "aws_secretsmanager_secret" "dr_db" {
  name = "techstore/prod/db-credentials"
}

module "compute" {
  count  = var.create_compute ? 1 : 0
  source = "../../modules/compute"

  project_name      = var.project_name
  environment       = var.environment
  subnet_ids        = module.networking[0].application_subnet_ids
  security_group_id = module.security[0].application_security_group_id
  instance_type     = var.instance_type
  application_port  = var.application_port
  target_group_arn  = module.alb[0].application_target_group_arn
  aws_region        = var.aws_region
  secret_arns = [
    data.aws_secretsmanager_secret.dr_db.arn
  ]
  min_size         = var.min_size
  desired_capacity = var.desired_capacity
  max_size         = var.max_size
}

module "database" {
  count = (
    var.create_database && var.snapshot_identifier != null
    ? 1 : 0
  )

  source = "../../modules/database"

  project_name      = var.project_name
  environment       = var.environment
  subnet_ids        = module.networking[0].database_subnet_ids
  security_group_id = module.security[0].database_security_group_id


  backup_retention_period = 1
  snapshot_identifier     = var.snapshot_identifier
}

module "database_backup_replication" {

  providers = {
    aws         = aws
    aws.primary = aws.primary
  }

  count  = var.create_db_replication ? 1 : 0
  source = "../../modules/database-backup-replication"


  source_db_instance_arn         = data.terraform_remote_state.primary.outputs.primary_db_instance_arn
  primary_master_user_secret_arn = data.terraform_remote_state.primary.outputs.primary_db_secret_arn
}


module "application_config" {
  count = (
    var.create_database &&
    var.snapshot_identifier != null &&
    var.create_frontend_storage
  ) ? 1 : 0

  source = "../../modules/application-config"

  region_name    = "dr"
  app_port       = var.application_port
  db_host        = module.database[0].db_address
  db_port        = module.database[0].db_port
  db_name        = module.database[0].db_name
  aws_region     = var.aws_region
  s3_bucket_name = module.frontend_storage[0].product_images_bucket_name
  create_jwt_secret = false
  project_name   = var.project_name
}
