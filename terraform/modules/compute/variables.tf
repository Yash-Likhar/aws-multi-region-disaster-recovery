variable "project_name" {
  description = "Name of the project"
  type        = string
}

variable "environment" {
  description = "Environment name"
  type        = string
}

variable "subnet_ids" {
  description = "Private application subnet IDs where EC2 instances will be deployed"
  type        = list(string)
}

variable "application_port" {
  description = "Port on which the backend application listens"
  type        = number
}

variable "security_group_id" {
  description = "Security group ID for the EC2 instances"
  type        = string
}

variable "instance_type" {
  description = "EC2 instance type"
  type        = string
}

variable "target_group_arn" {
  description = "ALB target group ARN for registering EC2 instances"
  type        = string
}

variable "db_master_secret_arn" {
  description = "Secrets Manager ARN containing the RDS master credentials"
  type        = string
  default     = null
}

variable "min_size" {
  description = "Minimum number of EC2 instances"
  type        = number
}

variable "desired_capacity" {
  description = "Desired number of EC2 instances"
  type        = number
}

variable "max_size" {
  description = "Maximum number of EC2 instances"
  type        = number
}

variable "create_database_secret_access" {
  description = "Whether to create the IAM policy for database secret access"
  type        = bool
}