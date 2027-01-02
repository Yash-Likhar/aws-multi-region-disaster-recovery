output "replication_arn" {
  description = "ARN of the replicated automated backups"
  value       = aws_db_instance_automated_backups_replication.this.id
}

output "kms_key_arn" {
  description = "ARN of the KMS key used to encrypt replicated RDS backups"
  value       = aws_kms_key.backup_replication.arn
}

output "dr_db_secret_arn" {
  description = "ARN of the replicated database secret in DR region"
  value       = local.dr_db_secret_arn
}