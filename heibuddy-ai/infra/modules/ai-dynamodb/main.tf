# DynamoDB tables for AI engines
# All tables use on-demand billing (no capacity planning needed)

resource "aws_dynamodb_table" "voice_conversations" {
  name         = "heibuddy-voice-conversations"
  billing_mode = "PAY_PER_REQUEST"
  hash_key     = "pk"
  range_key    = "sk"

  attribute {
    name = "pk"
    type = "S"
  }

  attribute {
    name = "sk"
    type = "S"
  }

  tags = merge(var.tags, {
    Name = "heibuddy-voice-conversations"
  })
}

resource "aws_dynamodb_table" "persona_tokens" {
  name         = "ai-persona-tokens"
  billing_mode = "PAY_PER_REQUEST"
  hash_key     = "pk"
  range_key    = "sk"

  attribute {
    name = "pk"
    type = "S"
  }

  attribute {
    name = "sk"
    type = "S"
  }

  ttl {
    attribute_name = "ttl"
    enabled        = true
  }

  tags = merge(var.tags, {
    Name = "ai-persona-tokens"
  })
}

resource "aws_dynamodb_table" "consent_records" {
  name         = "ai-consent-records"
  billing_mode = "PAY_PER_REQUEST"
  hash_key     = "pk"
  range_key    = "sk"

  attribute {
    name = "pk"
    type = "S"
  }

  attribute {
    name = "sk"
    type = "S"
  }

  # No TTL — consent records are permanent for audit compliance

  point_in_time_recovery {
    enabled = true
  }

  tags = merge(var.tags, {
    Name = "ai-consent-records"
  })
}

resource "aws_dynamodb_table" "trust_scores" {
  name         = "ai-trust-scores"
  billing_mode = "PAY_PER_REQUEST"
  hash_key     = "pk"
  range_key    = "sk"

  attribute {
    name = "pk"
    type = "S"
  }

  attribute {
    name = "sk"
    type = "S"
  }

  tags = merge(var.tags, {
    Name = "ai-trust-scores"
  })
}

resource "aws_dynamodb_table" "engine_state" {
  name         = "ai-engine-state"
  billing_mode = "PAY_PER_REQUEST"
  hash_key     = "pk"
  range_key    = "sk"

  attribute {
    name = "pk"
    type = "S"
  }

  attribute {
    name = "sk"
    type = "S"
  }

  ttl {
    attribute_name = "ttl"
    enabled        = true
  }

  tags = merge(var.tags, {
    Name = "ai-engine-state"
  })
}
