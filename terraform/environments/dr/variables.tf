
variable "aws_region" {
  description = "AWS region for the DR environment"
  type        = string
}

variable "alias_region" {
  type = string
}

variable "project_name" {
  description = "Project name"
  type        = string
}

variable "environment" {
  description = "Environment name"
  type        = string
}

variable "vpc_cidr" {
  description = "CIDR block for the DR VPC"
  type        = string
}

variable "public_subnet_cidrs" {
  description = "CIDR blocks for public subnets"
  type        = list(string)
}

variable "application_subnet_cidrs" {
  description = "CIDR blocks for application subnets"
  type        = list(string)
}

variable "database_subnet_cidrs" {
  description = "CIDR blocks for database subnets"
  type        = list(string)
}

variable "application_port" {
  description = "Port on which the Node.js backend listens"
  type        = number
}

variable "database_port" {
  description = "MySQL database port"
  type        = number
}

variable "instance_type" {
  description = "EC2 instance type for the backend application"
  type        = string
}


variable "min_size" {
  description = "Minimum number of EC2 instances in the Auto Scaling Group"
  type        = number
}

variable "desired_capacity" {
  description = "Desired number of EC2 instances in the Auto Scaling Group"
  type        = number
}

variable "max_size" {
  description = "Maximum number of EC2 instances in the Auto Scaling Group"
  type        = number
}

variable "snapshot_identifier" {
  description = "RDS snapshot identifier used during DR database recovery"
  type        = string
  default     = null

  validation {
    condition = (
      var.snapshot_identifier == null ||
      length(trimspace(var.snapshot_identifier)) > 0
    )

    error_message = "snapshot_identifier cannot be an empty string. Use null or provide a valid snapshot identifier."
  }
}

# Infrastructure feature flags

variable "create_networking" {
  description = "Whether to create DR networking infrastructure"
  type        = bool
  default     = true
}

variable "create_security" {
  description = "Whether to create DR security groups"
  type        = bool
  default     = true

  validation {
    condition     = !var.create_security || var.create_networking
    error_message = "create_networking must be true when create_security is true."
  }
}

variable "create_frontend_storage" {
  description = "Whether to create DR frontend and product image buckets"
  type        = bool
  default     = true
}

variable "create_alb" {
  description = "Whether to create the DR Application Load Balancer"
  type        = bool
  default     = true

  validation {
    condition = (
      !var.create_alb ||
      (
        var.create_networking &&
        var.create_security &&
        var.create_acm_certificate
      )
    )

    error_message = "Networking, security, and ACM certificate must be enabled when create_alb is true."
  }
}

variable "create_database" {
  description = "Whether to create or restore the DR database"
  type        = bool
  default     = false

  validation {
    condition = (
      !var.create_database ||
      (
        var.create_networking &&
        var.create_security
      )
    )

    error_message = "Networking and security must be enabled when create_database is true."
  }
}

variable "create_compute" {
  description = "Whether to create DR compute infrastructure"
  type        = bool
  default     = false

  validation {
    condition = (
      !var.create_compute ||
      (
        var.create_networking &&
        var.create_security &&
        var.create_alb
      )
    )

    error_message = "Networking, security, and ALB must be enabled when create_compute is true."
  }
}

variable "create_acm_certificate" {
  description = "Whether to create an ACM certificate for the DR ALB"
  type        = bool
  default     = true
}

variable "domain_name" {
  description = "Root Domain name."
  type        = string
}

variable "create_db_replication" {
  description = "db replication"
  type        = string
}
