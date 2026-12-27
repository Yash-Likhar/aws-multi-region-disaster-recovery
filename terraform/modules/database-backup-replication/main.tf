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