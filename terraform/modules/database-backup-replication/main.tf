terraform {
  required_providers {
    aws = {
      source = "hashicorp/aws"

      configuration_aliases = [
        aws.primary
      ]
    }
  }
}

resource "aws_db_instance_automated_backups_replication" "this" {
  source_db_instance_arn = var.source_db_instance_arn
  retention_period       = 1
  kms_key_id             = aws_kms_key.backup_replication.arn
}

resource "aws_kms_key" "backup_replication" {
  description             = "TechStore DR RDS backup encryption key"
  deletion_window_in_days = 7
  enable_key_rotation     = true

  tags = {
    Name        = "techstore-dr-rds-backup-key"
    Environment = "dr"
    ManagedBy   = "Terraform"
  }
}

resource "aws_kms_alias" "backup_replication" {
  name          = "alias/techstore-dr-rds-backup"
  target_key_id = aws_kms_key.backup_replication.key_id
}

# 1. Read the RDS-managed secret in Mumbai (ap-south-1)
data "aws_secretsmanager_secret_version" "rds_managed" {
  provider = aws.primary
  secret_id = var.primary_master_user_secret_arn
}

# 2. Create a standard secret in Mumbai and replicate it natively to Hyderabad (ap-south-2)
resource "aws_secretsmanager_secret" "db_replicated" {
  provider = aws.primary
  name = "techstore/prod/db-credentials"

  replica {
    region = "ap-south-2"
    # kms_key_id = var.dr_kms_key_arn # optional; defaults to aws/secretsmanager
  }

  recovery_window_in_days = 0
}

resource "aws_secretsmanager_secret_version" "db_replicated" {
  provider = aws.primary
  depends_on = [aws_secretsmanager_secret.db_replicated]
  secret_id     = aws_secretsmanager_secret.db_replicated.id
  secret_string = data.aws_secretsmanager_secret_version.rds_managed.secret_string
}

locals {
  dr_db_secret_arn = replace(aws_secretsmanager_secret.db_replicated.arn, "ap-south-1", "ap-south-2")
}
