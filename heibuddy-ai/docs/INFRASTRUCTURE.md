# HeiBuddy AI — Infrastructure Guide

## AWS Services Used

### Already Existing (Reused from Platform)

| Service | Resource | Purpose |
|---------|----------|---------|
| EKS | `heibuddy-eks` (us-west-1) | Container orchestration |
| ECR | `heibuddy-ai` | Docker image registry |
| Cognito | 2 user pools (ap-south-1) | JWT authentication |
| Bedrock | Claude Haiku, Sonnet, Nova | LLM inference |
| DynamoDB | `heibuddy-voice-conversations` | Conversation history |
| Secrets Manager | `ElevenLabAPIKey` | API key storage |
| AWS Translate | — | Multi-language support |
| VPC | 10.0.0.0/16 | Network isolation |
| NAT Gateway | In public subnet | Lambda outbound access |
| ALB | Via AWS LB Controller | HTTPS + WebSocket ingress |
| ACM | TLS certificate | HTTPS termination |

### New (Created by This Repo's Terraform)

| Service | Resource | Terraform Module | Cost |
|---------|----------|------------------|------|
| DynamoDB | `ai-persona-tokens` | `ai-dynamodb` | Pay-per-request |
| DynamoDB | `ai-consent-records` | `ai-dynamodb` | Pay-per-request |
| DynamoDB | `ai-trust-scores` | `ai-dynamodb` | Pay-per-request |
| DynamoDB | `ai-engine-state` | `ai-dynamodb` | Pay-per-request |
| SQS | `ai-tasks` + DLQ | `ai-sqs` | ~$0-5/mo |
| SQS | `ai-feedback` + DLQ | `ai-sqs` | ~$0-5/mo |
| EventBridge | `heibuddy-ai-events` bus | `ai-eventbridge` | ~$1/mo |
| IAM | `heibuddy-ai-eks-role` | `ai-iam` | Free |
| IAM | `heibuddy-ai-lambda-role` | `ai-iam` | Free |

**Estimated additional cost**: ~$15-30/month (excluding Bedrock token usage)

---

## DynamoDB Table Design

All tables use single-table design with `pk` (partition key) and `sk` (sort key).

### ai-persona-tokens
| pk | sk | Description |
|----|-----|-------------|
| `USER#<userId>` | `PERSONA#<tokenId>` | Current persona token |

- **TTL enabled**: Tokens auto-expire based on `decayTimestamp`
- **Access pattern**: Get current persona by userId

### ai-consent-records
| pk | sk | Description |
|----|-----|-------------|
| `USER#<userId>` | `CONSENT#<timestamp>#<scope>` | Consent event |

- **No TTL**: Permanent records for audit compliance
- **Point-in-time recovery**: Enabled
- **Access pattern**: Query all consent events for a user, sorted by time

### ai-trust-scores
| pk | sk | Description |
|----|-----|-------------|
| `PARTNER#<partnerId>` | `TRUST#latest` | Current trust score |
| `PARTNER#<partnerId>` | `TRUST#<timestamp>` | Historical snapshot |

- **Access pattern**: Get latest trust score; query history

### ai-engine-state
| pk | sk | Description |
|----|-----|-------------|
| `ENGINE#<engineName>` | `STATE#<key>` | Engine checkpoint data |

- **TTL enabled**: Transient state auto-expires
- **Access pattern**: Engine reads/writes its own state

---

## SQS Queue Configuration

### ai-tasks
- **Purpose**: Async AI task dispatch from heibuddy-api
- **Visibility timeout**: 300s (matches Lambda timeout)
- **Retention**: 1 day
- **DLQ**: `ai-tasks-dlq` (14-day retention, 3 max receives)
- **Consumer**: Lambda workers

### ai-feedback
- **Purpose**: User feedback ingestion for learning engine
- **Visibility timeout**: 300s
- **Retention**: 1 day
- **DLQ**: `ai-feedback-dlq` (14-day retention, 3 max receives)
- **Consumer**: process-feedback Lambda

---

## EventBridge Rules

| Rule | Trigger | Target |
|------|---------|--------|
| `ai-order-completed` | `order.completed` event | recalc-trust-score Lambda |
| `ai-consent-revoked` | `consent.revoked` event | consent-revoked Lambda |
| `ai-anomaly-schedule` | Every 15 minutes | detect-anomaly Lambda |

Events are published by:
- **heibuddy-api** → fires `order.completed`, `feedback.submitted`
- **AI engines** → fire `trust-score.updated`, `anomaly.detected`

---

## EKS Deployment

### Namespace Convention
```
heibuddy-ai-dev      → Development
heibuddy-ai-staging  → Staging
heibuddy-ai-prod     → Production
```

### Resource Allocation
| Resource | Request | Limit |
|----------|---------|-------|
| CPU | 500m | 1000m |
| Memory | 512Mi | 1Gi |
| Replicas | 2 | 2 |

### Service Account (IRSA)
The pod uses `heibuddy-ai-sa` service account annotated with an IAM role that grants:
- Bedrock InvokeModel
- DynamoDB CRUD on all AI tables
- SQS SendMessage
- EventBridge PutEvents
- Translate TranslateText
- Secrets Manager GetSecretValue
- CloudWatch Logs

---

## What We Intentionally Don't Use

| Technology | Why Not |
|-----------|---------|
| GPU instances | Bedrock handles inference serverlessly |
| SageMaker | No custom model training (yet) |
| OpenSearch / Vector DB | Add later when recommendation engine needs embeddings |
| Kinesis / Kafka | SQS + EventBridge handles our event volume |
| Step Functions | LangGraph handles multi-step workflows natively |
| S3 data lake | No ML training pipeline yet |
| ECS Fargate | Already running EKS |

---

## Terraform Usage

```bash
# From repo root
cd infra/modules/ai-dynamodb
terraform init
terraform plan -var-file=../../vars/dev.tfvars
terraform apply -var-file=../../vars/dev.tfvars
```

Apply modules in this order:
1. `ai-dynamodb` (tables have no dependencies)
2. `ai-sqs` (queues have no dependencies)
3. `ai-eventbridge` (needs Lambda ARNs — deploy Lambdas first)
4. `ai-iam` (needs table ARNs, queue ARNs, event bus ARN)
