variable "domain_name" {
    type        = string
    description = "The domain name for the Route 53 hosted zone"
}

variable "cloudfront_domain_name" {
  description = "CloudFront distribution domain name"
  type        = string
}

variable "cloudfront_hosted_zone_id" {
  description = "CloudFront distribution hosted zone ID"
  type        = string
}

variable "primary_alb_dns_name" {
  description = "Primary Mumbai ALB DNS name"
  type        = string
}

variable "primary_alb_zone_id" {
  description = "Primary Mumbai ALB hosted zone ID"
  type        = string
}

variable "dr_alb_dns_name" {
  description = "DR Hyderabad ALB DNS name"
  type        = string
  default     = null
}

variable "dr_alb_zone_id" {
  description = "DR Hyderabad ALB hosted zone ID"
  type        = string
  default     = null
}

variable "dr_active" {
  description = "Set to true to shift API traffic from Mumbai (primary) to Hyderabad (DR)"
  type        = bool
  default     = false
}
