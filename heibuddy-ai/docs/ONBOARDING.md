# HeiBuddy AI — New Developer Onboarding

Welcome! This guide will get you productive on the HeiBuddy AI codebase quickly.

---

## What Is This Project?

HeiBuddy is a platform that aggregates local services (food, transport, home services, etc.) into one app. The AI service makes the platform intelligent:

- **Voice interaction**: Users speak to HeiBuddy in their language. The device converts speech to text, sends it here, and we return a text response that the device speaks back.
- **Smart recommendations**: We suggest services based on privacy-safe persona tokens.
- **Multi-intent handling**: "Order pizza and book a cab" is decomposed into two parallel service requests.
- **Trust and safety**: Partner trust scores, anomaly detection, dispute prediction.

---

## The Ecosystem (Multi-Repo)

| Repo | What It Does | Tech |
|------|-------------|------|
| `heibuddy-web` | Consumer web app | Next.js + React 19 |
| `heibuddy` | Consumer mobile app | React Native |
| `heibuddy-partner` | Partner mobile app | React Native + Redux |
| `heibuddy-api` | Core REST API | Express + MSSQL |
| `heibuddy-lambdas` | Serverless functions | Lambda + Node 20 |
| `heibuddy-infra` | Infrastructure as Code | Terraform |
| `helm-chart` | K8s deployment charts | Helm |
| **`heibuddy-ai`** | **AI service (this repo)** | **LangGraph + Bedrock** |

---

## Key Concepts You Need to Know

### 1. Engines
An "engine" is a self-contained AI module. There are 29 of them. Each one:
- Has a single responsibility (e.g., intent classification, trust scoring)
- Extends `BaseEngine` which handles metrics, logging, and error wrapping
- Lives in its own directory under `src/engines/`
- Can be tested independently

You'll likely work on 1-2 engines at a time. You don't need to understand all 29.

### 2. LangGraph
We use LangGraph.js to orchestrate engines into a stateful processing pipeline. Think of it as a state machine where each node calls one or more engines.

The master graph is in `src/graph/master-graph.ts`. Read the `MasterState` in `src/graph/state.ts` to understand what data flows through.

### 3. Privacy-First Design
- We never process raw voice — devices handle STT/TTS
- User preferences are stored as opaque "persona tokens", never raw PII
- Consent records are immutable (append-only)
- Bedrock Guardrails mask PII before model calls

### 4. Dual Execution Model
- **Real-time** (EKS pod): WebSocket + REST for instant responses
- **Async** (Lambda workers): SQS + EventBridge for background processing

---

## Project Structure (What Goes Where)

```
src/
├── config/          → Environment configuration
├── shared/          → Shared across ALL engines and services
│   ├── types/       → TypeScript type definitions
│   ├── constants/   → Engine names, confidence thresholds
│   ├── clients/     → AWS SDK wrappers (Bedrock, DynamoDB, SQS, etc.)
│   └── utils/       → Logger, errors, retry, metrics
├── engines/         → The 29 AI engines (you work here mostly)
│   ├── _base/       → BaseEngine class + engine registry
│   ├── intent-understanding/
│   ├── trust-score/
│   └── ... (27 more)
├── graph/           → LangGraph state machine
├── routes/          → Express REST endpoints
├── websocket/       → WebSocket handler
├── workers/         → Lambda handler functions
└── middlewares/     → Auth, error handling
```

### Where to Start

1. **Read** `src/shared/types/state.types.ts` — understand the data model
2. **Read** `src/engines/_base/base.engine.ts` — understand the engine pattern
3. **Read** `src/graph/master-graph.ts` — understand how engines are wired together
4. **Pick an engine** to implement — check the ENGINES.md for status

---

## Your First Task

Pick an engine (ask the tech lead which one). Here's what implementing one looks like:

### Example: Implementing the Trust Score Engine

1. Open `src/engines/trust-score/trust-score.engine.ts`
2. Replace the placeholder `execute()` with real logic:
   - Read partner's order history from heibuddy-api
   - Calculate SLA adherence, feedback average, dispute rate
   - Return a trust score between 0 and 1
3. Write tests in `__tests__/trust-score.engine.test.ts`
4. Register in `src/engines/index.ts`
5. Create a PR

### Tips
- Use `src/shared/clients/bedrock.client.ts` for any LLM calls
- Use `src/shared/clients/api.client.ts` to call the core heibuddy-api
- Use `src/shared/clients/dynamo.client.ts` for DynamoDB reads/writes
- Use `src/shared/utils/retry.ts` for retryable operations
- Use `src/shared/utils/logger.ts` for structured logging

---

## Running and Testing

```bash
# Install dependencies
npm install

# Start local services (Redis + DynamoDB Local)
npm run docker:up

# Run development server
npm run dev

# Run tests
npm test

# Type check
npm run typecheck
```

See `docs/SETUP.md` for full setup instructions.

---

## Branch Strategy

```
main          → Production-ready code
├── dev       → Integration branch
├── feat/*    → Feature branches (one per engine or feature)
├── fix/*     → Bug fixes
└── chore/*   → Infra, tooling, docs
```

Create PRs against `dev`. After testing, `dev` merges into `main` for deployment.

---

## Communication Conventions

### Commit Messages
```
feat(trust-score): implement SLA adherence calculation
fix(intent-understanding): handle empty text input
chore(infra): add DynamoDB table for consent records
docs(engines): update trust score engine documentation
```

### PR Titles
Keep under 70 characters. Reference the engine name.

---

## Questions?

- **Architecture decisions**: Check `docs/ARCHITECTURE.md`
- **Engine details**: Check `docs/ENGINES.md`
- **Setup issues**: Check `docs/SETUP.md`
- **Team**: Reach out in the team channel
