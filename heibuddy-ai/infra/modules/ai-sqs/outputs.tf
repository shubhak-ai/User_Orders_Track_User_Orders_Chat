output "ai_tasks_queue_url" {
  value = aws_sqs_queue.ai_tasks.url
}

output "ai_tasks_queue_arn" {
  value = aws_sqs_queue.ai_tasks.arn
}

output "ai_feedback_queue_url" {
  value = aws_sqs_queue.ai_feedback.url
}

output "ai_feedback_queue_arn" {
  value = aws_sqs_queue.ai_feedback.arn
}

output "ai_tasks_dlq_arn" {
  value = aws_sqs_queue.ai_tasks_dlq.arn
}

output "ai_feedback_dlq_arn" {
  value = aws_sqs_queue.ai_feedback_dlq.arn
}
