locals {
  tags = {
    Project     = "heibuddy-ai"
    Environment = var.environment
  }
}

# ─── DynamoDB Tables ───────────────────────────────────────────────
module "dynamodb" {
  source = "./modules/ai-dynamodb"
  tags   = local.tags
}

# ─── SQS Queues ───────────────────────────────────────────────────
module "sqs" {
  source = "./modules/ai-sqs"
  tags   = local.tags
}

# ─── EventBridge ──────────────────────────────────────────────────
module "eventbridge" {
  source = "./modules/ai-eventbridge"
  tags   = local.tags

  recalc_trust_score_lambda_arn = var.recalc_trust_score_lambda_arn
  consent_revoked_lambda_arn    = var.consent_revoked_lambda_arn
  detect_anomaly_lambda_arn     = var.detect_anomaly_lambda_arn
}

# ─── IAM Roles ────────────────────────────────────────────────────
module "iam" {
  source = "./modules/ai-iam"

  aws_region         = var.aws_region
  account_id         = var.account_id
  eks_oidc_provider  = var.eks_oidc_provider
  dynamodb_table_arns = module.dynamodb.all_table_arns
  sqs_queue_arns = [
    module.sqs.ai_tasks_queue_arn,
    module.sqs.ai_feedback_queue_arn,
  ]
  eventbridge_bus_arn = module.eventbridge.event_bus_arn
}
