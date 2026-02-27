variable "aws_region" {
  description = "AWS region"
  type        = string
}

variable "account_id" {
  description = "AWS account ID"
  type        = string
}

variable "eks_oidc_provider" {
  description = "EKS OIDC provider URL (without https://)"
  type        = string
}

variable "dynamodb_table_arns" {
  description = "ARNs of all AI DynamoDB tables"
  type        = list(string)
}

variable "sqs_queue_arns" {
  description = "ARNs of all AI SQS queues"
  type        = list(string)
}

variable "eventbridge_bus_arn" {
  description = "ARN of the AI EventBridge bus"
  type        = string
}
