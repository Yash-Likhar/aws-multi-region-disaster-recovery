variable "project_name" {
  description = "The name of the project."
  type        = string
}

variable "environment" {
  description = "The environment for the project ."
  type        = string
}

variable "vpc_id" {
  description = "The ID of the VPC."
  type        = string
}

variable "application_port" {
  description = "Port on which the Node.js backend listens"
  type        = number
}

variable "database_port" {
  description = "MySQL database port"
  type        = number

}
