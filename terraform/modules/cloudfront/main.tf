terraform {
  required_providers {
    aws = {
      source                = "hashicorp/aws"
      configuration_aliases = [aws.primary, aws.dr]
    }
  }
}


resource "aws_cloudfront_origin_access_control" "this" {
  name                              = "${var.project_name}-${var.environment}-oac"
  description                       = "OAC for TechStore frontend and product images"
  origin_access_control_origin_type = "s3"
  signing_behavior                  = "always"
  signing_protocol                  = "sigv4"
}


resource "aws_cloudfront_distribution" "this" {
  enabled         = true
  is_ipv6_enabled = true
  comment         = "TechStore multi-region distribution"
  price_class     = "PriceClass_100"

  aliases = [
    var.domain_name,
    "www.${var.domain_name}"
  ]

  # Mumbai frontend
  origin {
    domain_name              = var.frontend_bucket_regional_domain_name
    origin_id                = "primary-frontend"
    origin_access_control_id = aws_cloudfront_origin_access_control.this.id
  }

  # Hyderabad frontend
  origin {
    domain_name              = var.dr_frontend_bucket_regional_domain_name
    origin_id                = "dr-frontend"
    origin_access_control_id = aws_cloudfront_origin_access_control.this.id
  }

  # Mumbai product images
  origin {
    domain_name              = var.product_images_bucket_regional_domain_name
    origin_id                = "primary-product-images"
    origin_access_control_id = aws_cloudfront_origin_access_control.this.id
  }

  # Hyderabad product images
  origin {
    domain_name              = var.dr_product_images_bucket_regional_domain_name
    origin_id                = "dr-product-images"
    origin_access_control_id = aws_cloudfront_origin_access_control.this.id
  }

  # Frontend failover group
  origin_group {
    origin_id = "frontend-origin-group"

    failover_criteria {
      status_codes = [500, 502, 503, 504]
    }

    member {
      origin_id = "primary-frontend"
    }

    member {
      origin_id = "dr-frontend"
    }
  }

  # Product images failover group
  origin_group {
    origin_id = "product-images-origin-group"

    failover_criteria {
      status_codes = [500, 502, 503, 504]
    }

    member {
      origin_id = "primary-product-images"
    }

    member {
      origin_id = "dr-product-images"
    }
  }

  # Frontend default behavior
  default_cache_behavior {
    target_origin_id       = "frontend-origin-group"
    viewer_protocol_policy = "redirect-to-https"

    allowed_methods = ["GET", "HEAD", "OPTIONS"]
    cached_methods  = ["GET", "HEAD"]

    compress        = true
    cache_policy_id = "658327ea-f89d-4fab-a63d-7e88639e58f6"
  }

  # Product images behavior
  ordered_cache_behavior {
    path_pattern           = "/products/*"
    target_origin_id       = "product-images-origin-group"
    viewer_protocol_policy = "redirect-to-https"

    allowed_methods = ["GET", "HEAD", "OPTIONS"]
    cached_methods  = ["GET", "HEAD"]

    compress        = true
    cache_policy_id = "658327ea-f89d-4fab-a63d-7e88639e58f6"
  }

  default_root_object = "index.html"

  custom_error_response {
    error_code            = 403
    response_code         = 200
    response_page_path    = "/index.html"
    error_caching_min_ttl = 0
  }

  custom_error_response {
    error_code            = 404
    response_code         = 200
    response_page_path    = "/index.html"
    error_caching_min_ttl = 0
  }

  restrictions {
    geo_restriction {
      restriction_type = "none"
    }
  }

  viewer_certificate {
    acm_certificate_arn      = var.acm_certificate_arn
    ssl_support_method       = "sni-only"
    minimum_protocol_version = "TLSv1.2_2021"
  }

  tags = {
    Name      = "${var.project_name}-cloudfront"
    ManagedBy = "Terraform"
  }
}

locals {
  primary_cloudfront_bucket_arns = {
    primary_frontend       = var.frontend_bucket_arn
    primary_product_images = var.product_images_bucket_arn
  }

  dr_cloudfront_bucket_arns = {
    dr_frontend       = var.dr_frontend_bucket_arn
    dr_product_images = var.dr_product_images_bucket_arn
  }
}

resource "aws_s3_bucket_policy" "primary_cloudfront_access" {
  for_each = local.primary_cloudfront_bucket_arns
  provider = aws.primary

  bucket = replace(each.value, "arn:aws:s3:::", "")

  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Sid    = "AllowCloudFrontRead"
        Effect = "Allow"
        Principal = {
          Service = "cloudfront.amazonaws.com"
        }
        Action   = "s3:GetObject"
        Resource = "${each.value}/*"
        Condition = {
          StringEquals = {
            "AWS:SourceArn" = aws_cloudfront_distribution.this.arn
          }
        }
      }
    ]
  })
}

resource "aws_s3_bucket_policy" "dr_cloudfront_access" {
  for_each = local.dr_cloudfront_bucket_arns
  provider = aws.dr

  bucket = replace(each.value, "arn:aws:s3:::", "")

  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Sid    = "AllowCloudFrontRead"
        Effect = "Allow"
        Principal = {
          Service = "cloudfront.amazonaws.com"
        }
        Action   = "s3:GetObject"
        Resource = "${each.value}/*"
        Condition = {
          StringEquals = {
            "AWS:SourceArn" = aws_cloudfront_distribution.this.arn
          }
        }
      }
    ]
  })
}
