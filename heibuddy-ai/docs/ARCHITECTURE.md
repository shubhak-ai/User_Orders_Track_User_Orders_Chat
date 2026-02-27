# HeiBuddy AI — Architecture Guide

## Overview

HeiBuddy AI is the intelligence layer of the HeiBuddy platform. It processes user intents (via text transcripts from on-device STT), orchestrates multi-service actions, and powers 29 AI engines that handle everything from personalization to fraud detection.

**Key principle**: The AI service receives **text in, text out**. Speech-to-text (STT) and text-to-speech (TTS) happen on the user's device — the AI service never processes audio.

---

## System Context

```
┌─────────────┐     ┌──────────────┐     ┌─────────────┐
│ Mobile Apps  │     │  heibuddy-   │     │  heibuddy-  │
│ (Consumer +  │────▶│  web         │     │  api        │
│  Partner)    │     │ (Next.js)    │     │ (Express)   │
└──────┬───────┘     └──────┬───────┘     └──────┬──────┘
       │                    │                     │
       │   Device STT       │   Device STT        │  REST
       │   converts to      │   converts to       │  (orders,
       │   text             │   text               │   ratings)
       │                    │                     │
       ▼                    ▼                     ▼
  ┌─────────────────────────────────────────────────────┐
  │               heibuddy-ai (this repo)               │
  │                                                     │
  │  ┌─────────────────────────────────────────────┐   │
  │  │  EKS Pod: Real-time Orchestrator            │   │
  │  │  ├── WebSocket (/ws) — voice conversations  │   │
  │  │  ├── REST (/api/v1/ai/*) — sync AI queries  │   │
  │  │  └── LangGraph master graph                 │   │
  │  └─────────────────────────────────────────────┘   │
  │                                                     │
  │  ┌─────────────────────────────────────────────┐   │
  │  │  Lambda Workers: Async Processing           │   │
  │  │  ├── process-feedback (SQS trigger)         │   │
  │  │  ├── recalc-trust-score (EventBridge)       │   │
  │  │  ├── consent-revoked (EventBridge)          │   │
  │  │  └── detect-anomaly (scheduled)             │   │
  │  └─────────────────────────────────────────────┘   │
  └─────────────────────────────────────────────────────┘
       │                    │                     │
       ▼                    ▼                     ▼
  ┌──────────┐    ┌──────────────┐    ┌────────────────┐
  │ Bedrock  │    │  DynamoDB    │    │  SQS +         │
  │ (Claude/ │    │  (state,     │    │  EventBridge   │
  │  Nova)   │    │   consent)   │    │  (async)       │
  └──────────┘    └──────────────┘    └────────────────┘
```

---

## Communication Patterns

### 1. WebSocket (Real-time Voice)
- **Path**: App → ALB → EKS Pod `/ws`
- **Use case**: Multi-turn voice conversations
- **Data**: Text transcripts in, text responses out
- **State**: Maintained in Redis for session duration

### 2. REST (Synchronous AI)
- **Path**: App → heibuddy-api → EKS Pod `/api/v1/ai/*`
- **Use case**: Recommendations, explanations, trust scores
- **Timeout**: < 5 seconds

### 3. SQS + EventBridge (Asynchronous)
- **Path**: heibuddy-api → SQS/EventBridge → Lambda Worker
- **Use case**: Post-order trust recalc, feedback learning, consent revocation
- **Pattern**: Fire-and-forget; results written to DynamoDB for later reads

---

## Engine Architecture

Each of the 29 engines follows a standard pattern:

```
┌──────────────────────────────────────────┐
│              BaseEngine                   │
│  ├── name: string                        │
│  ├── version: string                     │
│  ├── process(input) → output   (public)  │
│  ├── execute(input) → result  (abstract) │
│  └── healthCheck() → status              │
└──────────────────────────────────────────┘
         ▲
         │ extends
┌──────────────────────────────────────────┐
│         YourEngine                        │
│  └── execute(input) → result  (override) │
└──────────────────────────────────────────┘
```

The `BaseEngine.process()` wraps `execute()` with:
- Duration tracking and CloudWatch metrics
- Structured error handling
- Request/response logging

Engines are registered at startup via `engineRegistry` and resolved by name from LangGraph nodes.

---

## LangGraph Master Graph

```
START
  → enrich_context        (Context Awareness + Persona)
  → classify_intent       (Intent Understanding + Emotion)
    ├─ isEmergency → format_response → END
    ├─ highConf + noTools → decide_action → format_response → END
    └─ needsReasoning → agent_reason → decide_action → format_response → END
```

### Node-to-Engine Mapping

| Graph Node       | Engines Called                                    |
|------------------|--------------------------------------------------|
| enrich_context   | Context Awareness, Persona Preference             |
| classify_intent  | Intent Understanding, Emotion & Tone              |
| agent_reason     | Agent Orchestration (sub-graph with tool loop)    |
| decide_action    | Automation & Decision                             |
| format_response  | Voice Feedback (tone adaptation)                  |

---

## Data Flow — Privacy First

```
User speaks → Device STT → text transcript
                            │
                            ▼
                   ┌─────────────────┐
                   │ Bedrock         │
                   │ Guardrails      │◀── PII masking before any
                   │ (PII masking)   │    model invocation
                   └────────┬────────┘
                            │
                            ▼
                   ┌─────────────────┐
                   │ Persona Token   │◀── Opaque token, not raw PII
                   │ (tokenized      │    Has TTL (decayTimestamp)
                   │  preferences)   │    Scoped by consent
                   └─────────────────┘
```

Consent records are immutable (append-only in DynamoDB). Revocation creates a new record and triggers immediate token invalidation via EventBridge.

---

## Infrastructure

| Component           | Service                         | Purpose                          |
|---------------------|----------------------------------|----------------------------------|
| Compute (real-time) | EKS Fargate (heibuddy-eks)      | LangGraph orchestrator           |
| Compute (async)     | Lambda                           | SQS/EventBridge workers          |
| LLM inference       | Bedrock (Claude + Nova)          | Intent, reasoning, generation    |
| State               | DynamoDB (5 tables)              | Conversations, persona, consent  |
| Cache               | Redis (ElastiCache in prod)      | Session state, rate limiting     |
| Messaging           | SQS (2 queues + 2 DLQs)         | Async task dispatch              |
| Events              | EventBridge (1 custom bus)       | Cross-engine events              |
| Auth                | Cognito (2 pools)                | User + Partner JWT               |
| Secrets             | Secrets Manager                  | API keys, credentials            |
| CI/CD               | GitHub Actions                   | Build → ECR → Deploy EKS         |
| IaC                 | Terraform                        | DynamoDB, SQS, EventBridge, IAM  |
