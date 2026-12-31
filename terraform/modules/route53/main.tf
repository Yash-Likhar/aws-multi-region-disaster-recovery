data "aws_route53_zone" "main" {
  name         = var.domain_name
  private_zone = false
}

resource "aws_route53_record" "cloudfront" {
  for_each = toset([
    var.domain_name,
    "www.${var.domain_name}"
  ])

  zone_id = data.aws_route53_zone.main.zone_id
  name    = each.value
  type    = "A"

  alias {
    name                   = var.cloudfront_domain_name
    zone_id                = var.cloudfront_hosted_zone_id
    evaluate_target_health = false
  }
}

resource "aws_route53_record" "api_primary" {
  zone_id        = data.aws_route53_zone.main.zone_id
  name           = "api.${var.domain_name}"
  type           = "A"
  set_identifier = "mumbai-primary"

  weighted_routing_policy {
    weight = var.dr_active ? 0 : 100
  }

  alias {
    name                   = var.primary_alb_dns_name
    zone_id                = var.primary_alb_zone_id
    evaluate_target_health = false
  }

  lifecycle {
    precondition {
      condition = !var.dr_active || (
        var.dr_alb_dns_name != null &&
        var.dr_alb_zone_id != null
      )

      error_message = "Cannot activate DR routing until the DR ALB exists."
    }
  }
}

resource "aws_route53_record" "api_dr" {
  count = var.dr_alb_dns_name != null && var.dr_alb_zone_id != null ? 1 : 0

  zone_id        = data.aws_route53_zone.main.zone_id
  name           = "api.${var.domain_name}"
  type           = "A"
  set_identifier = "hyderabad-dr"

  weighted_routing_policy {
    weight = var.dr_active ? 100 : 0
  }

  alias {
    name                   = var.dr_alb_dns_name
    zone_id                = var.dr_alb_zone_id
    evaluate_target_health = false
  }
}