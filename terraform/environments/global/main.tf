data "terraform_remote_state" "primary" {
  backend = "s3"

  config = {
    bucket = "techstore-terraform-state-primary-2026"
    key    = "primary/terraform.tfstate"
    region = "ap-south-2"
  }
}

data "terraform_remote_state" "dr" {
  backend = "s3"

  config = {
    bucket = "techstore-terraform-state-primary-2026"
    key    = "dr/terraform.tfstate"
    region = "ap-south-2"
  }
}

module "route53" {
  source = "../../modules/route53"

  domain_name               = var.domain_name
  cloudfront_domain_name    = module.cloudfront.distribution_domain_name
  cloudfront_hosted_zone_id = module.cloudfront.distribution_hosted_zone_id
  primary_alb_dns_name      = data.terraform_remote_state.primary.outputs.primary_alb_dns_name
  primary_alb_zone_id       = data.terraform_remote_state.primary.outputs.primary_alb_zone_id

  dr_alb_dns_name = try(data.terraform_remote_state.dr.outputs.dr_alb_dns_name, null)
  dr_alb_zone_id  = try(data.terraform_remote_state.dr.outputs.dr_alb_zone_id, null)

  dr_active = var.dr_active
}

module "cloudfront_certificate" {
  source = "../../modules/acm-certificate"

  domain_name               = var.domain_name
  subject_alternative_names = ["www.${var.domain_name}"]
  certificate_name          = "${var.project_name}-cloudfront-certificate"
  key_algorithm             = "RSA_2048"

  create_validation_records = true
  zone_id                   = module.route53.hosted_zone_id
}

module "cloudfront" {
  source = "../../modules/cloudfront"

  providers = {
    aws         = aws
    aws.primary = aws.primary
    aws.dr      = aws.dr
  }


  project_name = var.project_name
  environment  = "global"
  domain_name  = var.domain_name

  acm_certificate_arn = module.cloudfront_certificate.certificate_arn

  frontend_bucket_regional_domain_name = data.terraform_remote_state.primary.outputs.primary_frontend_bucket_regional_domain_name
  frontend_bucket_arn                  = data.terraform_remote_state.primary.outputs.primary_frontend_bucket_arn

  dr_frontend_bucket_regional_domain_name = data.terraform_remote_state.dr.outputs.dr_frontend_bucket_regional_domain_name
  dr_frontend_bucket_arn                  = data.terraform_remote_state.dr.outputs.dr_frontend_bucket_arn

  product_images_bucket_regional_domain_name = data.terraform_remote_state.primary.outputs.primary_product_images_bucket_regional_domain_name
  product_images_bucket_arn                  = data.terraform_remote_state.primary.outputs.primary_product_images_bucket_arn

  dr_product_images_bucket_regional_domain_name = data.terraform_remote_state.dr.outputs.dr_product_images_bucket_regional_domain_name
  dr_product_images_bucket_arn                  = data.terraform_remote_state.dr.outputs.dr_product_images_bucket_arn
}

