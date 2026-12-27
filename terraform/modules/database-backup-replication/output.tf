output "replication_arn" {
  description = "ARN of the replicated automated backups"
  value       = aws_db_instance_automated_backups_replication.this.id
}

output "kms_key_arn" {
  description = "ARN of the KMS key used to encrypt replicated RDS backups"
  value       = aws_kms_key.backup_replication.arn
}
