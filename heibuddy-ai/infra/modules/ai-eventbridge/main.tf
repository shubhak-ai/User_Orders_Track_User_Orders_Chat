# EventBridge custom event bus and rules for AI engine communication

resource "aws_cloudwatch_event_bus" "ai_events" {
  name = "heibuddy-ai-events"

  tags = merge(var.tags, {
    Name = "heibuddy-ai-events"
  })
}

# Rule: Order completed → recalculate trust score
resource "aws_cloudwatch_event_rule" "order_completed" {
  name           = "ai-order-completed"
  event_bus_name = aws_cloudwatch_event_bus.ai_events.name
  description    = "Trigger trust score recalculation when an order completes"

  event_pattern = jsonencode({
    detail-type = ["order.completed"]
  })

  tags = var.tags
}

resource "aws_cloudwatch_event_target" "order_completed_target" {
  count          = var.recalc_trust_score_lambda_arn != "" ? 1 : 0
  rule           = aws_cloudwatch_event_rule.order_completed.name
  event_bus_name = aws_cloudwatch_event_bus.ai_events.name
  target_id      = "recalc-trust-score"
  arn            = var.recalc_trust_score_lambda_arn
}

# Rule: Consent revoked → invalidate persona tokens
resource "aws_cloudwatch_event_rule" "consent_revoked" {
  name           = "ai-consent-revoked"
  event_bus_name = aws_cloudwatch_event_bus.ai_events.name
  description    = "Invalidate persona tokens when user revokes consent"

  event_pattern = jsonencode({
    detail-type = ["consent.revoked"]
  })

  tags = var.tags
}

resource "aws_cloudwatch_event_target" "consent_revoked_target" {
  count          = var.consent_revoked_lambda_arn != "" ? 1 : 0
  rule           = aws_cloudwatch_event_rule.consent_revoked.name
  event_bus_name = aws_cloudwatch_event_bus.ai_events.name
  target_id      = "consent-revoked"
  arn            = var.consent_revoked_lambda_arn
}

# Rule: Scheduled anomaly detection (every 15 minutes)
resource "aws_cloudwatch_event_rule" "anomaly_detection_schedule" {
  name                = "ai-anomaly-detection-schedule"
  schedule_expression = "rate(15 minutes)"
  description         = "Run periodic anomaly detection"

  tags = var.tags
}

resource "aws_cloudwatch_event_target" "anomaly_detection_target" {
  count     = var.detect_anomaly_lambda_arn != "" ? 1 : 0
  rule      = aws_cloudwatch_event_rule.anomaly_detection_schedule.name
  target_id = "detect-anomaly"
  arn       = var.detect_anomaly_lambda_arn
}
