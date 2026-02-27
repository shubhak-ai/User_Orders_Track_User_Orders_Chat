# HeiBuddy AI — Engine Reference

## Engine Categories

All 29 engines are listed below, grouped by domain. Each engine:
- Extends `BaseEngine` from `src/engines/_base/base.engine.ts`
- Has a unique name constant from `src/shared/constants/engine-names.ts`
- Lives in `src/engines/<engine-dir>/`
- Has its own `__tests__/` directory

### Status Legend
- `scaffold` — Directory and placeholder files created, not yet implemented
- `in-progress` — Actively being developed
- `ready` — Implemented, tested, and integrated into the graph

---

## Core Orchestration

| Engine | Directory | Status | Description |
|--------|-----------|--------|-------------|
| Agent Orchestration | `agent-orchestration/` | scaffold | LangGraph sub-graph for multi-turn reasoning with tool use. Central coordination of vendor interactions. |
| Global Control Plane | `global-control-plane/` | scaffold | Coordinates all engines at runtime. Manages fault isolation and engine health. |
| Automation & Decision | `automation-decision/` | scaffold | Decides whether to auto-execute, confirm, or clarify based on confidence thresholds. |
| Failure & Self-Healing | `failure-self-healing/` | scaffold | Circuit breakers, retry logic, and graceful degradation when services fail. |

## Voice & Intent

| Engine | Directory | Status | Description |
|--------|-----------|--------|-------------|
| Intent Understanding | `intent-understanding/` | scaffold | Classifies user text into single or multi-service intents. Detects ambiguity. |
| Voice Command | `voice-command/` | scaffold | Maps text transcripts to structured commands. |
| Voice Feedback | `voice-feedback/` | scaffold | Generates spoken confirmations and adapts response pacing. |
| Audio Error Detection | `audio-error-detection/` | scaffold | Detects misinterpretations and triggers correction prompts. |
| Customizable Commands | `customizable-commands/` | scaffold | Learns user-preferred phrases for common actions. |

## User Intelligence

| Engine | Directory | Status | Description |
|--------|-----------|--------|-------------|
| Persona & Preference | `persona-preference/` | scaffold | Builds privacy-safe persona tokens. Manages token decay and consent scope. |
| Context Awareness | `context-awareness/` | scaffold | Enriches requests with time, location, history context. |
| Emotion & Tone | `emotion-tone/` | scaffold | Detects emotional state from text signals. Adapts response tone. |
| Learning & Feedback | `learning-feedback/` | scaffold | Improves recommendations from outcomes. Reinforcement signals with aging. |

## Service & Discovery

| Engine | Directory | Status | Description |
|--------|-----------|--------|-------------|
| Partner Discovery | `partner-discovery/` | scaffold | Controls partner visibility. Fair exposure and relevance scoring. |
| Service Recommendation | `service-recommendation/` | scaffold | Suggests best services with explainable ranking. Uses buddy score. |
| Multi-Service Bundling | `multi-service-bundling/` | scaffold | Bundles complementary services across categories. |
| Dynamic Pricing | `dynamic-pricing/` | scaffold | Adjusts prices and suggests alternatives. Price caps and compliance. |

## Partner Intelligence

| Engine | Directory | Status | Description |
|--------|-----------|--------|-------------|
| Trust Score | `trust-score/` | scaffold | Computes partner trust scores from SLA adherence, disputes, feedback. |
| Partner Intelligence | `partner-intelligence/` | scaffold | Provides partners with privacy-safe aggregated insights. |
| Demand Allocation | `demand-allocation/` | scaffold | Fairly distributes demand across partners. Load balancing. |
| Capacity Prediction | `capacity-prediction/` | scaffold | Predicts partner and platform load. Peak modeling. |

## Feedback & Risk

| Engine | Directory | Status | Description |
|--------|-----------|--------|-------------|
| Feedback Integration | `feedback-integration/` | scaffold | Ingests ratings/reviews into learning loops. Fraud detection in reviews. |
| Risk & Anomaly | `risk-anomaly/` | scaffold | Detects fraud, abuse, SLA risks. Pattern learning and alert precision. |
| Dispute Prediction | `dispute-prediction/` | scaffold | Predicts disputes before escalation using sentiment and history. |

## Operations

| Engine | Directory | Status | Description |
|--------|-----------|--------|-------------|
| Route Optimization | `route-optimization/` | scaffold | Optimizes delivery routes. Traffic, ETA accuracy, cost minimization. |
| Real-Time Tracking | `realtime-tracking/` | scaffold | Live order/service tracking. Update frequency and latency. |
| Customer Support | `customer-support/` | scaffold | AI-assisted support with human escalation. Resolution time tracking. |

## Growth & Monetisation

| Engine | Directory | Status | Description |
|--------|-----------|--------|-------------|
| Advertising | `advertising/` | scaffold | AI-targeted, privacy-safe in-app ads. Frequency caps. |
| Growth & Referral | `growth-referral/` | scaffold | Optimizes referral rewards. Abuse detection and lifecycle triggers. |

---

## Creating a New Engine

1. Create directory: `src/engines/your-engine/`
2. Create engine file extending `BaseEngine`:

```typescript
import { BaseEngine } from '../_base';
import { ENGINE_NAMES } from '../../shared/constants';
import type { EngineInput } from '../../shared/types';

interface YourInput { /* ... */ }
interface YourOutput { /* ... */ }

export class YourEngine extends BaseEngine<YourInput, YourOutput> {
  readonly name = ENGINE_NAMES.YOUR_ENGINE;
  readonly version = '1.0.0';

  protected async execute(input: EngineInput<YourInput>): Promise<YourOutput> {
    // Your logic here
  }
}
```

3. Add tests in `__tests__/your-engine.engine.test.ts`
4. Register in `src/engines/index.ts`
5. Wire into the appropriate LangGraph node in `src/graph/master-graph.ts`
