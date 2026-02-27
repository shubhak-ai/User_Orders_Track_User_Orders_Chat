import { Annotation } from '@langchain/langgraph';
import type {
  PersonaToken,
  EmotionalState,
  ClassifiedIntent,
  IntentStatus,
  RequestContext,
  ToolCall,
  ToolResult,
  AgentResponse,
} from '../shared/types/state.types';

/**
 * Master LangGraph state for the HeiBuddy AI orchestration graph.
 *
 * This state flows through all graph nodes. Each engine reads/writes
 * only the fields it owns. The state is designed so that:
 *
 * 1. Privacy is maintained — PersonaToken is opaque, never raw PII.
 * 2. Multi-intent requests are decomposed — `intents` is an array.
 * 3. Emotional state adapts responses — engines check `emotionalState`.
 * 4. Confidence gates automation — `confidenceLevel` drives decision engine.
 *
 * ┌─────────────────────────────────────────────────────────────┐
 * │ Field Ownership:                                            │
 * │ ─────────────────                                           │
 * │ personaToken     → Persona & Preference Engine              │
 * │ emotionalState   → Emotion & Tone Engine                    │
 * │ classifiedIntent → Intent Understanding Engine              │
 * │ intents          → Agent Orchestration Engine                │
 * │ context          → Context Awareness Engine                  │
 * │ confidenceLevel  → Automation & Decision Engine              │
 * │ messages/tools   → Agent Orchestration (LangGraph reducer)   │
 * │ agentResponse    → Agent Orchestration (final output)        │
 * └─────────────────────────────────────────────────────────────┘
 */
export const MasterState = Annotation.Root({
  // ─── Input ─────────────────────────────────────────────────
  /** Unique request identifier for tracing */
  requestId: Annotation<string>,
  /** User's text input (already transcribed by device STT) */
  text: Annotation<string>,
  /** Language detected by device STT */
  detectedLanguage: Annotation<string>,

  // ─── Auth ──────────────────────────────────────────────────
  userId: Annotation<string | undefined>,
  sessionId: Annotation<string | undefined>,
  userToken: Annotation<string | undefined>,

  // ─── Privacy-Safe User Profile ─────────────────────────────
  personaToken: Annotation<PersonaToken | undefined>,

  // ─── Emotional Intelligence ────────────────────────────────
  emotionalState: Annotation<EmotionalState | undefined>,

  // ─── Intent Classification ─────────────────────────────────
  classifiedIntent: Annotation<ClassifiedIntent | undefined>,

  // ─── Multi-Intent Orchestration ────────────────────────────
  intents: Annotation<IntentStatus[]>({
    default: () => [],
    reducer: (prev, next) => [...(prev || []), ...(next || [])],
  }),

  // ─── Context ───────────────────────────────────────────────
  context: Annotation<RequestContext | undefined>,

  // ─── Confidence & Decision ─────────────────────────────────
  /** Overall confidence level — drives auto-execute vs confirm */
  confidenceLevel: Annotation<number>,

  // ─── Agent Reasoning ───────────────────────────────────────
  messages: Annotation<Array<{ role: string; content: string }>>({
    default: () => [],
    reducer: (prev, next) => [...(prev || []), ...(next || [])],
  }),
  toolCalls: Annotation<ToolCall[]>({
    default: () => [],
    reducer: (prev, next) => [...(prev || []), ...(next || [])],
  }),
  toolResults: Annotation<ToolResult[]>({
    default: () => [],
    reducer: (prev, next) => [...(prev || []), ...(next || [])],
  }),
  iterationCount: Annotation<number>,
  conversationHistory: Annotation<string>,

  // ─── Agent Output ──────────────────────────────────────────
  agentResponse: Annotation<AgentResponse | undefined>,

  // ─── Streaming Callback ────────────────────────────────────
  onIterationUpdate: Annotation<
    | ((update: {
        step: string;
        toolName?: string;
        iterationCount: number;
      }) => void)
    | undefined
  >,

  // ─── Error ─────────────────────────────────────────────────
  error: Annotation<{
    code: string;
    message: string;
    recoverable: boolean;
  } | undefined>,
});

export type MasterStateType = typeof MasterState.State;
