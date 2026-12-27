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


resource "aws_iam_role" "s3_replication" {
  name = "${var.project_name}-dr-s3-replication-role"

  assume_role_policy = jsonencode({
    Version = "2012-10-17"

    Statement = [{
      Effect = "Allow"

      Principal = {
        Service = "s3.amazonaws.com"
      }

      Action = "sts:AssumeRole"
    }]
  })
}

resource "aws_iam_role_policy" "s3_replication" {
  name = "${var.project_name}-s3-replication-policy"
  role = aws_iam_role.s3_replication.id

  policy = jsonencode({
    Version = "2012-10-17"

    Statement = [
      {
        Effect = "Allow"

        Action = [
          "s3:GetReplicationConfiguration",
          "s3:ListBucket"
        ]

        Resource = [
          var.primary_frontend_bucket_arn,
          var.primary_product_images_bucket_arn
        ]
      },
      {
        Effect = "Allow"

        Action = [
          "s3:GetObjectVersionForReplication",
          "s3:GetObjectVersionAcl",
          "s3:GetObjectVersionTagging"
        ]

        Resource = [
          "${var.primary_frontend_bucket_arn}/*",
          "${var.primary_product_images_bucket_arn}/*"
        ]
      },
      {
        Effect = "Allow"

        Action = [
          "s3:ReplicateObject",
          "s3:ReplicateDelete",
          "s3:ReplicateTags"
        ]

        Resource = [
          "${var.dr_frontend_bucket_arn}/*",
          "${var.dr_product_images_bucket_arn}/*"
        ]
      }
    ]
  })
}

resource "aws_s3_bucket_replication_configuration" "frontend" {
  provider = aws.primary

  bucket = var.primary_frontend_bucket_id
  role   = aws_iam_role.s3_replication.arn

  rule {
    id     = "frontend-replication"
    status = "Enabled"

    filter {
      prefix = ""
    }

    delete_marker_replication {
      status = "Disabled"
    }

    destination {
      bucket = var.dr_frontend_bucket_arn
    }
  }

  depends_on = [
    aws_iam_role_policy.s3_replication
  ]
}

resource "aws_s3_bucket_replication_configuration" "product_images" {
  provider = aws.primary

  bucket = var.primary_product_images_bucket_id
  role   = aws_iam_role.s3_replication.arn

  rule {
    id     = "product-images-replication"
    status = "Enabled"

    filter {
      prefix = ""
    }

    delete_marker_replication {
      status = "Disabled"
    }

    destination {
      bucket = var.dr_product_images_bucket_arn
    }
  }

  depends_on = [
    aws_iam_role_policy.s3_replication
  ]
}