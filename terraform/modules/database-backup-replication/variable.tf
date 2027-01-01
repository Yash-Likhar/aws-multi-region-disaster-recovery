variable "source_db_instance_arn" {
  description = "ARN of the primary RDS instance"
  type        = string
}

variable "primary_master_user_secret_arn" {
  description = "ARN of the Secrets Manager secret containing the primary RDS master user credentials"
  type        = string
}