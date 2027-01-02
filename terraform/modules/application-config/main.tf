
locals {
  parameters = {
    PORT           = tostring(var.app_port)
    DB_HOST        = var.db_host
    DB_PORT        = tostring(var.db_port)
    DB_NAME        = var.db_name
    AWS_REGION     = var.aws_region
    S3_BUCKET_NAME = var.s3_bucket_name
  }
}

resource "aws_ssm_parameter" "application_config" {
  for_each = local.parameters

  name  = "/techstore/${var.region_name}/${each.key}"
  type  = "String"
  value = each.value

  tags = {
    Project     = "techstore"
    Environment = var.region_name
    ManagedBy   = "Terraform"
  }
}

resource "aws_secretsmanager_secret" "jwt_secret" {
  count = var.create_jwt_secret ? 1 : 0

  name        = "${var.project_name}/jwt-secret"
  description = "TechStore JWT signing secret"

  replica {
    region = "ap-south-2"
  }

  recovery_window_in_days = 0
}

