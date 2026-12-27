
output "hosted_zone_id" {
  description = "ID of the existing Route 53 hosted zone"
  value       = data.aws_route53_zone.main.zone_id
}

output "name_servers" {
  description = "Name servers of the existing hosted zone"
  value       = data.aws_route53_zone.main.name_servers
}

output "hosted_zone_name" {
  description = "Name of the existing hosted zone"
  value       = data.aws_route53_zone.main.name
}
