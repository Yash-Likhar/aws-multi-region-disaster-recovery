variable "project_name" {
  description = "Project name"
  type        = string
}

variable "environment" {
  description = "Environment name"
  type        = string
}

variable "domain_name" {
  description = "Primary domain name"
  type        = string
}

variable "frontend_bucket_regional_domain_name" {
  description = "Regional domain name of the frontend S3 bucket"
  type        = string
}

variable "frontend_bucket_arn" {
  description = "ARN of the frontend S3 bucket"
  type        = string
}

variable "dr_frontend_bucket_regional_domain_name" {
  description = "Regional domain name of the DR frontend S3 bucket"
  type        = string
}

variable "dr_frontend_bucket_arn" {
  description = "ARN of the DR frontend S3 bucket"
  type        = string
}

variable "acm_certificate_arn" {
  description = "ACM certificate ARN for CloudFront"
  type        = string
}

variable "product_images_bucket_regional_domain_name" {
  description = "Primary product images bucket regional domain name"
  type        = string
}

variable "dr_product_images_bucket_regional_domain_name" {
  description = "DR product images bucket regional domain name"
  type        = string
}

variable "product_images_bucket_arn" {
  description = "Primary product images bucket ARN"
  type        = string
}

variable "dr_product_images_bucket_arn" {
  description = "DR product images bucket ARN"
  type        = string
}