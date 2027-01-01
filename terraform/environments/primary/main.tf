data "aws_route53_zone" "main" {
  name         = var.domain_name
  private_zone = false
}

module "networking" {
  source = "../../modules/networking"

  project_name             = var.project_name
  environment              = var.environment
  vpc_cidr                 = var.vpc_cidr
  public_subnet_cidrs      = var.public_subnet_cidrs
  application_subnet_cidrs = var.application_subnet_cidrs
  database_subnet_cidrs    = var.database_subnet_cidrs
}

module "security" {
  source = "../../modules/security"

  project_name     = var.project_name
  environment      = var.environment
  vpc_id           = module.networking.vpc_id
  application_port = var.application_port
  database_port    = var.database_port

}

module "frontend_storage" {
  source = "../../modules/frontend-storage"

  project_name = var.project_name
  environment  = var.environment
}

module "alb_certificate" {
  source = "../../modules/acm-certificate"

  domain_name               = "api.${var.domain_name}"
  certificate_name          = "${var.project_name}-${var.environment}-alb-certificate"
  key_algorithm             = "RSA_2048"
  zone_id                   = data.aws_route53_zone.main.zone_id
  create_validation_records = true
}

module "alb" {
  source = "../../modules/alb"

  project_name          = var.project_name
  environment           = var.environment
  vpc_id                = module.networking.vpc_id
  public_subnet_ids     = module.networking.public_subnet_ids
  alb_security_group_id = module.security.alb_security_group_id
  application_port      = var.application_port

  alb_certificate_arn = module.alb_certificate.certificate_arn
}



module "database" {
  source = "../../modules/database"

  project_name            = var.project_name
  environment             = var.environment
  subnet_ids              = module.networking.database_subnet_ids
  security_group_id       = module.security.database_security_group_id
  backup_retention_period = 1

  database_name     = "techstore"
  database_username = var.database_username
}

module "compute" {
  source = "../../modules/compute"

  project_name      = var.project_name
  environment       = var.environment
  subnet_ids        = module.networking.application_subnet_ids
  security_group_id = module.security.application_security_group_id
  instance_type     = var.instance_type
  application_port  = var.application_port
  target_group_arn  = module.alb.application_target_group_arn
  aws_region        = var.aws_region

  secret_arns = [
    module.database.db_master_secret_arn
  ]
  min_size         = var.min_size
  desired_capacity = var.desired_capacity
  max_size         = var.max_size

}


module "application_config" {
  source = "../../modules/application-config"

  region_name    = "primary"
  app_port       = var.application_port
  db_host        = module.database.db_address
  db_port        = module.database.db_port
  db_name        = module.database.db_name
  aws_region     = var.aws_region
  s3_bucket_name = module.frontend_storage.product_images_bucket_name
  project_name   = var.project_name
}

