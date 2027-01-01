
variable "region_name" {
  type = string
}

variable "app_port" {
  type    = number
  default = 5000
}

variable "db_host" {
  type = string
}

variable "db_port" {
  type    = number
  default = 3306
}

variable "db_name" {
  type = string
}

variable "aws_region" {
  type = string
}

variable "s3_bucket_name" {
  type = string
}

variable "project_name" {
  type = string
}

variable "create_jwt_secret" {
  type    = bool
  default = true
}
