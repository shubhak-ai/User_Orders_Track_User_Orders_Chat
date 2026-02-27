variable "aws_region" {
  description = "AWS region for all resources"
  type        = string
  default     = "ap-south-1"
}

variable "environment" {
  description = "Deployment environment (dev, staging, prod)"
  type        = string
  default     = "dev"
}

variable "account_id" {
  description = "AWS account ID"
  type        = string
}

variable "eks_oidc_provider" {
  description = "EKS OIDC provider URL (without https://)"
  type        = string
}

# ─── Lambda ARNs (created externally or via separate Lambda module) ──

variable "recalc_trust_score_lambda_arn" {
  description = "ARN of the trust score recalculation Lambda"
  type        = string
  default     = ""
}

variable "consent_revoked_lambda_arn" {
  description = "ARN of the consent revocation Lambda"
  type        = string
  default     = ""
}

variable "detect_anomaly_lambda_arn" {
  description = "ARN of the anomaly detection Lambda"
  type        = string
  default     = ""
}
