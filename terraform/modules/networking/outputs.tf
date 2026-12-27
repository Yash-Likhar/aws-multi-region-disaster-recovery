output "vpc_id" {
  description = "ID of the VPC"
  value       = aws_vpc.main.id
}

output "vpc_cidr" {
  description = "VPC CIDR block"
  value       = aws_vpc.main.cidr_block
}

output "internet_gateway_id" {
  value = aws_internet_gateway.main.id
}

output "availability_zones" {
  value = data.aws_availability_zones.available.names
}

output "public_subnet_ids" {
  value = aws_subnet.public[*].id
}

output "application_subnet_ids" {
  value = aws_subnet.application[*].id
}

output "database_subnet_ids" {
  value = aws_subnet.database[*].id
}

output "public_route_table_id" {
  value = aws_route_table.public.id
}

output "application_route_table_id" {
  value = aws_route_table.application.id
}

output "database_route_table_id" {
  value = aws_route_table.database.id
}

output "nat_gateway_id" {
  value = aws_nat_gateway.main.id
}

output "nat_elastic_ip" {
  value = aws_eip.nat.public_ip
}