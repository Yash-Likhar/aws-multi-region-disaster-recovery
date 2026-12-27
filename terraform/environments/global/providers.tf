
terraform {
  required_version = ">= 1.10.0"

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 6.0"
    }
  }
}

# Default provider for global resources
provider "aws" {
  region = var.aws_region
}

# Primary Mumbai region
provider "aws" {
  alias  = "primary"
  region = "ap-south-1"
}

# DR Hyderabad region
provider "aws" {
  alias  = "dr"
  region = "ap-south-2"
}
