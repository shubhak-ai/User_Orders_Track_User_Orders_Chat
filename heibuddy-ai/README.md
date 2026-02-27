# HeiBuddy AI

The intelligence layer of the HeiBuddy platform. Processes user intents, orchestrates multi-service actions, and powers 29 AI engines for personalization, trust scoring, anomaly detection, and more.

## Quick Start

```bash
npm install
cp .env.example .env          # Edit with your AWS credentials
npm run docker:up              # Start Redis + DynamoDB Local
npm run dev                    # Start dev server on :3002
```

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Runtime | Node.js 20 + TypeScript |
| AI Orchestration | LangGraph.js |
| LLM Inference | Amazon Bedrock (Claude + Nova) |
| State | DynamoDB + Redis |
| Messaging | SQS + EventBridge |
| Auth | AWS Cognito (JWT) |
| Compute | EKS (real-time) + Lambda (async) |
| IaC | Terraform |
| CI/CD | GitHub Actions |

## Architecture

```
Device STT → text → [EKS Pod: LangGraph] → text → Device TTS
                          │
                    Bedrock (Claude)
                    DynamoDB (state)
                    Redis (cache)
                          │
              heibuddy-api ←→ SQS/EventBridge → Lambda Workers
```

Voice conversion (STT/TTS) happens on-device. This service only handles text.

## Project Structure

```
src/
├── config/          # Environment configuration
├── shared/          # Types, constants, AWS clients, utilities
├── engines/         # 29 AI engines (one directory each)
│   ├── _base/       # BaseEngine class + registry
│   ├── intent-understanding/
│   ├── trust-score/
│   └── ...
├── graph/           # LangGraph master state machine
├── routes/          # REST API endpoints
├── websocket/       # WebSocket handler
├── workers/         # Lambda handler functions
└── middlewares/     # Auth, error handling
```

## Documentation

| Document | Description |
|----------|-------------|
| [Architecture](docs/ARCHITECTURE.md) | System design, communication patterns, data flow |
| [Engines](docs/ENGINES.md) | All 29 engines: purpose, status, how to create one |
| [Setup](docs/SETUP.md) | Local dev, deployment, Terraform, troubleshooting |
| [Onboarding](docs/ONBOARDING.md) | New developer guide: concepts, first task, conventions |
| [Infrastructure](docs/INFRASTRUCTURE.md) | AWS services, DynamoDB schema, SQS/EventBridge config |

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server with hot reload |
| `npm run build` | Compile TypeScript to dist/ |
| `npm start` | Run compiled production server |
| `npm test` | Run Jest test suite |
| `npm run test:coverage` | Run tests with coverage report |
| `npm run lint` | Check for lint errors |
| `npm run typecheck` | TypeScript type checking |
| `npm run docker:up` | Start local Redis + DynamoDB |
| `npm run docker:down` | Stop local services |

## Deployment

Push to `main` triggers CI (lint, typecheck, test, Docker build, ECR push).
Deploy to EKS via GitHub Actions: "CD - Deploy to EKS" workflow.

See [Setup Guide](docs/SETUP.md) for details.
