/**
 * Canonical engine names used across the codebase.
 * Every engine must register itself using one of these constants.
 */
export const ENGINE_NAMES = {
  // ─── Core Orchestration ────────────────────────────────────
  AGENT_ORCHESTRATION: 'agent-orchestration',
  GLOBAL_CONTROL_PLANE: 'global-control-plane',
  AUTOMATION_DECISION: 'automation-decision',
  FAILURE_SELF_HEALING: 'failure-self-healing',

  // ─── Voice & Intent ────────────────────────────────────────
  INTENT_UNDERSTANDING: 'intent-understanding',
  VOICE_COMMAND: 'voice-command',
  VOICE_FEEDBACK: 'voice-feedback',
  AUDIO_ERROR_DETECTION: 'audio-error-detection',
  CUSTOMIZABLE_COMMANDS: 'customizable-commands',

  // ─── User Intelligence ─────────────────────────────────────
  PERSONA_PREFERENCE: 'persona-preference',
  CONTEXT_AWARENESS: 'context-awareness',
  EMOTION_TONE: 'emotion-tone',
  LEARNING_FEEDBACK: 'learning-feedback',

  // ─── Service & Discovery ───────────────────────────────────
  PARTNER_DISCOVERY: 'partner-discovery',
  SERVICE_RECOMMENDATION: 'service-recommendation',
  MULTI_SERVICE_BUNDLING: 'multi-service-bundling',
  DYNAMIC_PRICING: 'dynamic-pricing',

  // ─── Partner Intelligence ──────────────────────────────────
  TRUST_SCORE: 'trust-score',
  PARTNER_INTELLIGENCE: 'partner-intelligence',
  DEMAND_ALLOCATION: 'demand-allocation',
  CAPACITY_PREDICTION: 'capacity-prediction',

  // ─── Feedback & Risk ───────────────────────────────────────
  FEEDBACK_INTEGRATION: 'feedback-integration',
  RISK_ANOMALY: 'risk-anomaly',
  DISPUTE_PREDICTION: 'dispute-prediction',

  // ─── Operations ────────────────────────────────────────────
  ROUTE_OPTIMIZATION: 'route-optimization',
  REALTIME_TRACKING: 'realtime-tracking',
  CUSTOMER_SUPPORT: 'customer-support',

  // ─── Growth & Monetisation ─────────────────────────────────
  ADVERTISING: 'advertising',
  GROWTH_REFERRAL: 'growth-referral',
} as const;

export type EngineName = (typeof ENGINE_NAMES)[keyof typeof ENGINE_NAMES];
