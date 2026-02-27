# SQS queues for async AI task processing

resource "aws_sqs_queue" "ai_tasks_dlq" {
  name = "ai-tasks-dlq"

  message_retention_seconds = 1209600 # 14 days

  tags = merge(var.tags, {
    Name = "ai-tasks-dlq"
  })
}

resource "aws_sqs_queue" "ai_tasks" {
  name = "ai-tasks"

  visibility_timeout_seconds = 300 # 5 minutes (matches Lambda timeout)
  message_retention_seconds  = 86400 # 1 day

  redrive_policy = jsonencode({
    deadLetterTargetArn = aws_sqs_queue.ai_tasks_dlq.arn
    maxReceiveCount     = 3
  })

  tags = merge(var.tags, {
    Name = "ai-tasks"
  })
}

resource "aws_sqs_queue" "ai_feedback_dlq" {
  name = "ai-feedback-dlq"

  message_retention_seconds = 1209600

  tags = merge(var.tags, {
    Name = "ai-feedback-dlq"
  })
}

resource "aws_sqs_queue" "ai_feedback" {
  name = "ai-feedback"

  visibility_timeout_seconds = 300
  message_retention_seconds  = 86400

  redrive_policy = jsonencode({
    deadLetterTargetArn = aws_sqs_queue.ai_feedback_dlq.arn
    maxReceiveCount     = 3
  })

  tags = merge(var.tags, {
    Name = "ai-feedback"
  })
}
