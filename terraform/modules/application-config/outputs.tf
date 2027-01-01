
output "parameter_names" {
  description = "Names of application configuration parameters"
  value = {
    for key, parameter in aws_ssm_parameter.application_config :
    key => parameter.name
  }
}

output "parameter_arns" {
  description = "ARNs of application configuration parameters"
  value = {
    for key, parameter in aws_ssm_parameter.application_config :
    key => parameter.arn
  }
}
