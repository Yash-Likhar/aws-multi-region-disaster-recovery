variable "aws_region" {
  description = "AWS region for the primary environment"
  type        = string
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
  description = "CIDR block for the primary VPC"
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

variable "database_username" {
  description = "Master username for the RDS database"
  type        = string
  sensitive   = true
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

variable "domain_name" {
  description = "Root domain name ."
  type        = string
}

