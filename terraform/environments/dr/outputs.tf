
output "dr_vpc_id" {
  description = "DR VPC ID"
  value       = try(module.networking[0].vpc_id, null)
}

output "dr_public_subnet_ids" {
  description = "DR public subnet IDs"
  value       = try(module.networking[0].public_subnet_ids, null)
}

output "dr_application_subnet_ids" {
  description = "DR private application subnet IDs"
  value       = try(module.networking[0].application_subnet_ids, null)
}

output "dr_database_subnet_ids" {
  description = "DR private database subnet IDs"
  value       = try(module.networking[0].database_subnet_ids, null)
}

output "dr_alb_security_group_id" {
  description = "DR ALB security group ID"
  value       = try(module.security[0].alb_security_group_id, null)
}

output "dr_application_security_group_id" {
  description = "DR application security group ID"
  value       = try(module.security[0].application_security_group_id, null)
}

output "dr_database_security_group_id" {
  description = "DR database security group ID"
  value       = try(module.security[0].database_security_group_id, null)
}

output "dr_alb_certificate_arn" {
  description = "DR ALB ACM certificate ARN"
  value       = try(module.alb_certificate[0].certificate_arn, null)
}

output "dr_alb_certificate_validation_options" {
  description = "DNS validation records for the DR ALB certificate"
  value       = try(module.alb_certificate[0].domain_validation_options, null)
}

output "dr_db_endpoint" {
  description = "DR RDS database endpoint"
  value       = try(module.database[0].db_endpoint, null)
}

output "dr_db_name" {
  description = "DR database name"
  value       = try(module.database[0].db_name, null)
}

output "dr_db_port" {
  description = "DR RDS database port"
  value       = try(module.database[0].db_port, null)
}

output "dr_db_secret_arn" {
  description = "DR RDS credentials secret ARN"
  value       = try(module.database[0].db_master_secret_arn, null)
}

output "dr_db_instance_arn" {
  description = "DR RDS database instance ARN"
  value       = try(module.database[0].db_instance_arn, null)
}

output "dr_frontend_bucket_name" {
  description = "DR frontend S3 bucket name"
  value       = try(module.frontend_storage[0].frontend_bucket_name, null)
}

output "dr_frontend_bucket_arn" {
  description = "DR frontend S3 bucket ARN"
  value       = try(module.frontend_storage[0].frontend_bucket_arn, null)
}

output "dr_frontend_bucket_regional_domain_name" {
  description = "DR frontend S3 bucket regional domain name"
  value       = try(module.frontend_storage[0].frontend_bucket_regional_domain_name, null)
}

output "dr_product_images_bucket_name" {
  description = "DR product images S3 bucket name"
  value       = try(module.frontend_storage[0].product_images_bucket_name, null)
}

output "dr_product_images_bucket_arn" {
  description = "DR product images S3 bucket ARN"
  value       = try(module.frontend_storage[0].product_images_bucket_arn, null)
}

output "dr_product_images_bucket_regional_domain_name" {
  description = "DR product images S3 bucket regional domain name"
  value       = try(module.frontend_storage[0].product_images_bucket_regional_domain_name, null)
}

output "dr_alb_dns_name" {
  description = "DR ALB DNS name"
  value       = try(module.alb[0].alb_dns_name, null)
}

output "dr_alb_zone_id" {
  description = "DR ALB hosted zone ID"
  value       = try(module.alb[0].alb_zone_id, null)
}