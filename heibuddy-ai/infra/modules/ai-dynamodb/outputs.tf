output "voice_conversations_table_arn" {
  value = aws_dynamodb_table.voice_conversations.arn
}

output "persona_tokens_table_arn" {
  value = aws_dynamodb_table.persona_tokens.arn
}

output "consent_records_table_arn" {
  value = aws_dynamodb_table.consent_records.arn
}

output "trust_scores_table_arn" {
  value = aws_dynamodb_table.trust_scores.arn
}

output "engine_state_table_arn" {
  value = aws_dynamodb_table.engine_state.arn
}

output "all_table_arns" {
  description = "All AI DynamoDB table ARNs for IAM policies"
  value = [
    aws_dynamodb_table.voice_conversations.arn,
    aws_dynamodb_table.persona_tokens.arn,
    aws_dynamodb_table.consent_records.arn,
    aws_dynamodb_table.trust_scores.arn,
    aws_dynamodb_table.engine_state.arn,
  ]
}
