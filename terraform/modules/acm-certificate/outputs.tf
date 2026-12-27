
output "domain_validation_options" {
  description = "DNS validation records required by ACM"
  value       = aws_acm_certificate.this.domain_validation_options
}

output "certificate_arn" {
  description = "ARN of the validated ACM certificate"
  value       = aws_acm_certificate_validation.this.certificate_arn
}