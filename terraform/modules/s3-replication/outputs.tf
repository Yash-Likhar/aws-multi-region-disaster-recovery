variable "project_name" {
  description = "Project name"
  type        = string
}

variable "primary_frontend_bucket_id" {
  description = "Mumbai frontend source bucket ID"
  type        = string
}

variable "primary_frontend_bucket_arn" {
  description = "Mumbai frontend source bucket ARN"
  type        = string
}

variable "primary_product_images_bucket_id" {
  description = "Mumbai product images source bucket ID"
  type        = string
}

variable "primary_product_images_bucket_arn" {
  description = "Mumbai product images source bucket ARN"
  type        = string
}

variable "dr_frontend_bucket_arn" {
  description = "Hyderabad frontend destination bucket ARN"
  type        = string
}

variable "dr_product_images_bucket_arn" {
  description = "Hyderabad product images destination bucket ARN"
  type        = string
}