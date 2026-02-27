# ─── DynamoDB ─────────────────────────────────────────────────────
output "dynamodb_table_arns" {
  description = "All DynamoDB table ARNs"
  value       = module.dynamodb.all_table_arns
}

# ─── SQS ──────────────────────────────────────────────────────────
output "sqs_ai_tasks_queue_url" {
  description = "AI tasks queue URL"
  value       = module.sqs.ai_tasks_queue_url
}

output "sqs_ai_feedback_queue_url" {
  description = "AI feedback queue URL"
  value       = module.sqs.ai_feedback_queue_url
}

# ─── EventBridge ──────────────────────────────────────────────────
output "eventbridge_bus_name" {
  description = "EventBridge bus name"
  value       = module.eventbridge.event_bus_name
}

# ─── IAM ──────────────────────────────────────────────────────────
output "eks_role_arn" {
  description = "IAM role ARN for EKS pods (IRSA)"
  value       = module.iam.ai_eks_role_arn
}

output "lambda_role_arn" {
  description = "IAM role ARN for Lambda workers"
  value       = module.iam.ai_lambda_role_arn
}
