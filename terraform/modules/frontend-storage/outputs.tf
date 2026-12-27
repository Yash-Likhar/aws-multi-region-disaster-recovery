
output "frontend_bucket_name" {
  description = "Name of the frontend S3 bucket"
  value       = aws_s3_bucket.frontend.bucket
}

output "frontend_bucket_arn" {
  description = "ARN of the frontend S3 bucket"
  value       = aws_s3_bucket.frontend.arn
}

output "frontend_bucket_regional_domain_name" {
  description = "Regional domain name of the frontend S3 bucket"
  value       = aws_s3_bucket.frontend.bucket_regional_domain_name
}


output "product_images_bucket_name" {
  description = "Name of the product images S3 bucket"
  value       = aws_s3_bucket.product_images.bucket
}

output "product_images_bucket_arn" {
  description = "ARN of the product images S3 bucket"
  value       = aws_s3_bucket.product_images.arn
}

output "product_images_bucket_regional_domain_name" {
  description = "Regional domain name of the product images S3 bucket"
  value       = aws_s3_bucket.product_images.bucket_regional_domain_name
}
