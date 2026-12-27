output "vpc_id" {
  description = "Primary VPC ID"
  value       = module.networking.vpc_id
}

output "public_subnet_ids" {
  description = "Public subnet IDs"
  value       = module.networking.public_subnet_ids
}

output "application_subnet_ids" {
  description = "Private application subnet IDs"
  value       = module.networking.application_subnet_ids
}

output "database_subnet_ids" {
  description = "Private database subnet IDs"
  value       = module.networking.database_subnet_ids
}

output "alb_security_group_id" {
  value = module.security.alb_security_group_id
}

output "application_security_group_id" {
  value = module.security.application_security_group_id
}

output "database_security_group_id" {
  value = module.security.database_security_group_id
}

output "primary_alb_certificate_arn" {
  description = "ARN of the primary ALB ACM certificate"
  value       = module.alb_certificate.certificate_arn
}

output "primary_alb_certificate_validation_options" {
  description = "DNS validation records required for the primary ALB certificate"
  value       = module.alb_certificate.domain_validation_options
}

output "primary_db_endpoint" {
  description = "Primary RDS database endpoint"
  value       = module.database.db_endpoint
}

output "primary_db_name" {
  description = "Primary TechStore database name"
  value       = module.database.db_name
}

output "primary_db_port" {
  description = "Primary RDS database port"
  value       = module.database.db_port
}

output "primary_db_secret_arn" {
  description = "Primary RDS credentials secret ARN"
  value       = module.database.db_master_secret_arn
}

output "primary_db_instance_arn" {
  description = "ARN of the primary RDS instance for cross-region backup replication"
  value       = module.database.db_instance_arn
}

output "primary_frontend_bucket_name" {
  description = "Primary frontend S3 bucket name"
  value       = module.frontend_storage.frontend_bucket_name
}

output "primary_frontend_bucket_arn" {
  description = "Primary frontend S3 bucket ARN"
  value       = module.frontend_storage.frontend_bucket_arn
}

output "primary_frontend_bucket_regional_domain_name" {
  description = "Primary frontend S3 bucket regional domain name"
  value       = module.frontend_storage.frontend_bucket_regional_domain_name
}

output "primary_product_images_bucket_name" {
  description = "Primary product images S3 bucket name"
  value       = module.frontend_storage.product_images_bucket_name
}

output "primary_product_images_bucket_arn" {
  description = "Primary product images S3 bucket ARN"
  value       = module.frontend_storage.product_images_bucket_arn
}

output "primary_product_images_bucket_regional_domain_name" {
  description = "Primary product images S3 bucket regional domain name"
  value       = module.frontend_storage.product_images_bucket_regional_domain_name
}

output "primary_alb_dns_name" {
  description = "Primary ALB DNS name"
  value       = module.alb.alb_dns_name
}

output "primary_alb_zone_id" {
  description = "Primary ALB hosted zone ID"
  value       = module.alb.alb_zone_id
}