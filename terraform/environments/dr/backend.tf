terraform {
  backend "s3" {
    bucket       = "techstore-terraform-state-primary-2026"
    key          = "dr/terraform.tfstate"
    region       = "ap-south-2"
    encrypt      = true
    use_lockfile = true
  }
}