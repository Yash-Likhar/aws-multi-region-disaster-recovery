
output "autoscaling_group_name" {
  description = "Name of the backend Auto Scaling Group"
  value       = aws_autoscaling_group.application.name
}

output "launch_template_id" {
  description = "ID of the backend EC2 Launch Template"
  value       = aws_launch_template.application.id
}

output "iam_role_arn" {
  description = "ARN of the EC2 IAM role"
  value       = aws_iam_role.ec2_role.arn
}

output "instance_profile_name" {
  description = "Name of the EC2 instance profile"
  value       = aws_iam_instance_profile.ec2_profile.name
}
