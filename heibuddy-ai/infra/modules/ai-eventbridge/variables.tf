variable "tags" {
  description = "Tags to apply to all resources"
  type        = map(string)
  default     = {}
}

variable "recalc_trust_score_lambda_arn" {
  description = "ARN of the trust score recalculation Lambda"
  type        = string
}

variable "consent_revoked_lambda_arn" {
  description = "ARN of the consent revocation Lambda"
  type        = string
}

variable "detect_anomaly_lambda_arn" {
  description = "ARN of the anomaly detection Lambda"
  type        = string
}
