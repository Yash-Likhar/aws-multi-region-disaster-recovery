
variable "aws_region" {
  description = "AWS region for global infrastructure"
  type        = string
}

variable "project_name" {
  description = "Project name"
  type        = string
  default     = "techstore"
}

variable "domain_name" {
  description = "Root domain name"
  type        = string
}

variable "dr_active" {
  description = "Set to true to shift API traffic from Mumbai (primary) to Hyderabad (DR)"
  type        = bool
}