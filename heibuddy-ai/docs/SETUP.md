# HeiBuddy AI — Setup Guide

## Prerequisites

| Tool | Version | Purpose |
|------|---------|---------|
| Node.js | >= 20.x | Runtime |
| npm | >= 10.x | Package manager |
| Docker + Docker Compose | Latest | Local Redis + DynamoDB |
| AWS CLI | v2 | Cloud access |
| kubectl | Latest | EKS deployments |
| Terraform | >= 1.0 | Infrastructure |
| Git | Latest | Version control |

---

## Local Development Setup

### 1. Clone and Install

```bash
git clone <repo-url> heibuddy-ai
cd heibuddy-ai
npm install
```

### 2. Environment Variables

```bash
cp .env.example .env
```

Edit `.env` with your values. Required for local development:
- `AWS_REGION` — `ap-south-1` (matches existing infra)
- `BEDROCK_MODEL_ID` — Must have Bedrock model access enabled
- `COGNITO_USER_POOL_ID` / `COGNITO_CLIENT_ID` — From your Cognito setup

For AWS credentials, configure via AWS CLI:
```bash
aws configure --profile heibuddy
export AWS_PROFILE=heibuddy
```

### 3. Start Local Services

```bash
npm run docker:up
```

This starts:
- **Redis** on port 6379 (session cache)
- **DynamoDB Local** on port 8000 (conversation state)

### 4. Run the Development Server

```bash
npm run dev
```

Server starts on `http://localhost:3002`. Endpoints:
- `GET /` — Service info
- `GET /api/v1/health/live` — Liveness
- `GET /api/v1/health/ready` — Readiness
- `GET /api/v1/health/detail` — Engine-level health
- `POST /api/v1/ai/understand` — AI processing (requires JWT)
- `ws://localhost:3002/ws` — WebSocket for real-time AI

### 5. Run Tests

```bash
npm test                # Run all tests
npm run test:watch      # Watch mode
npm run test:coverage   # With coverage report
```

### 6. Lint and Type Check

```bash
npm run lint            # Check for lint errors
npm run lint:fix        # Auto-fix lint errors
npm run typecheck       # TypeScript type checking
```

---

## Working with the HeiBuddy API Locally

The AI service calls the core API for user profiles, orders, vendors. Set:

```env
HEIBUDDY_API_URL=http://localhost:3001
```

Make sure `heibuddy-api` is running on port 3001.

---

## AWS Bedrock Access

You need Bedrock model access enabled for:
- `anthropic.claude-3-5-haiku-20241022-v1:0` (classification)
- `anthropic.claude-3-5-sonnet-20241022-v2:0` (reasoning)
- `apac.amazon.nova-micro-v1:0` (fast responses)

Request access in the AWS Console under Bedrock > Model access.

---

## Deployment

### Build Docker Image

```bash
docker build -t heibuddy-ai .
```

### Deploy to EKS (via GitHub Actions)

1. Push to `main` → CI builds and pushes image to ECR
2. Go to Actions → "CD - Deploy to EKS" → Run workflow
3. Select environment (dev/staging/prod) and image tag

### Manual EKS Deploy

```bash
# Configure kubectl
aws eks update-kubeconfig --name heibuddy-eks --region us-west-1

# Apply manifests
export NAMESPACE=heibuddy-ai-dev
export DEPLOYMENT_NAME=heibuddy-ai
export IMAGE_URI=<your-ecr-uri>:latest
export REDIS_HOST=ai-redis.heibuddy-ai-dev.svc.cluster.local
export REDIS_PORT=6379
export ACM_CERT_ARN=<your-cert-arn>

envsubst < k8s/service-account.yml | kubectl apply -f -
envsubst < k8s/redis.yml | kubectl apply -f -
envsubst < k8s/deployment.yml | kubectl apply -f -
envsubst < k8s/ingress.yml | kubectl apply -f -
```

---

## Terraform (Infrastructure)

The `infra/` directory contains Terraform modules for AI-specific resources:

```bash
cd infra/modules/ai-dynamodb
terraform init
terraform plan
terraform apply
```

Modules:
- `ai-dynamodb/` — 4 DynamoDB tables
- `ai-sqs/` — 2 queues + 2 dead-letter queues
- `ai-eventbridge/` — Custom event bus + rules
- `ai-iam/` — EKS pod role (IRSA) + Lambda worker role

---

## Troubleshooting

### "Cannot find module" errors
Run `npm install` — you may be missing dependencies.

### Bedrock throttling
Check your Bedrock service quota in the AWS Console. Default limits may be low.

### Redis connection errors
The service degrades gracefully without Redis. Check `docker compose ps` to ensure Redis is running.

### JWT verification failures
Ensure your Cognito user pool IDs and client IDs in `.env` match your environment.
