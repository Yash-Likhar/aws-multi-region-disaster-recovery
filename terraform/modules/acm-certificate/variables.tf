
variable "domain_name" {
  description = "Domain name for the ACM certificate"
  type        = string
}

variable "subject_alternative_names" {
  description = "Additional domain names for the certificate"
  type        = list(string)
  default     = []
}

variable "certificate_name" {
  description = "Name tag for the ACM certificate"
  type        = string
}

variable "key_algorithm" {
  description = "Key algorithm for the ACM certificate"
  type        = string
}

variable "create_validation_records" {
  description = "Whether to create ACM DNS validation records"
  type        = bool
  default     = true
}

variable "zone_id" {
  description = "Route 53 hosted zone ID for ACM DNS validation"
  type        = string
}
