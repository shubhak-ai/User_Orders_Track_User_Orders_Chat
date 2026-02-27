/**
 * Engine barrel file.
 *
 * Re-exports every engine class and provides `registerAllEngines()`
 * to instantiate and register all engines with the singleton registry.
 */

import { engineRegistry } from './_base/engine-registry';

// ─── Core Orchestration ────────────────────────────────────
export { IntentUnderstandingEngine } from './intent-understanding/intent-understanding.engine';
export { AgentOrchestrationEngine } from './agent-orchestration/agent-orchestration.engine';
export { AutomationDecisionEngine } from './automation-decision/automation-decision.engine';
export { FailureSelfHealingEngine } from './failure-self-healing/failure-self-healing.engine';
export { GlobalControlPlaneEngine } from './global-control-plane/global-control-plane.engine';

// ─── Voice & Intent ────────────────────────────────────────
export { VoiceCommandEngine } from './voice-command/voice-command.engine';
export { VoiceFeedbackEngine } from './voice-feedback/voice-feedback.engine';
export { AudioErrorDetectionEngine } from './audio-error-detection/audio-error-detection.engine';
export { CustomizableCommandsEngine } from './customizable-commands/customizable-commands.engine';

// ─── User Intelligence ─────────────────────────────────────
export { PersonaPreferenceEngine } from './persona-preference/persona-preference.engine';
export { ContextAwarenessEngine } from './context-awareness/context-awareness.engine';
export { EmotionToneEngine } from './emotion-tone/emotion-tone.engine';
export { LearningFeedbackEngine } from './learning-feedback/learning-feedback.engine';

// ─── Service & Discovery ───────────────────────────────────
export { PartnerDiscoveryEngine } from './partner-discovery/partner-discovery.engine';
export { ServiceRecommendationEngine } from './service-recommendation/service-recommendation.engine';
export { MultiServiceBundlingEngine } from './multi-service-bundling/multi-service-bundling.engine';
export { DynamicPricingEngine } from './dynamic-pricing/dynamic-pricing.engine';

// ─── Partner Intelligence ──────────────────────────────────
export { TrustScoreEngine } from './trust-score/trust-score.engine';
export { PartnerIntelligenceEngine } from './partner-intelligence/partner-intelligence.engine';
export { DemandAllocationEngine } from './demand-allocation/demand-allocation.engine';
export { CapacityPredictionEngine } from './capacity-prediction/capacity-prediction.engine';

// ─── Feedback & Risk ───────────────────────────────────────
export { FeedbackIntegrationEngine } from './feedback-integration/feedback-integration.engine';
export { RiskAnomalyEngine } from './risk-anomaly/risk-anomaly.engine';
export { DisputePredictionEngine } from './dispute-prediction/dispute-prediction.engine';

// ─── Operations ────────────────────────────────────────────
export { RouteOptimizationEngine } from './route-optimization/route-optimization.engine';
export { RealtimeTrackingEngine } from './realtime-tracking/realtime-tracking.engine';
export { CustomerSupportEngine } from './customer-support/customer-support.engine';

// ─── Growth & Monetisation ─────────────────────────────────
export { AdvertisingEngine } from './advertising/advertising.engine';
export { GrowthReferralEngine } from './growth-referral/growth-referral.engine';

/**
 * Instantiate every engine and register it with the global engine registry.
 *
 * Call this once at application startup (e.g., in the Lambda cold-start path
 * or the server bootstrap function).
 */
export function registerAllEngines(): void {
  // Lazy-import to avoid circular dependencies and allow tree-shaking
  // when individual engines are imported directly.
  const engines = [
    // Core Orchestration
    new (require('./intent-understanding/intent-understanding.engine').IntentUnderstandingEngine)(),
    new (require('./agent-orchestration/agent-orchestration.engine').AgentOrchestrationEngine)(),
    new (require('./automation-decision/automation-decision.engine').AutomationDecisionEngine)(),
    new (require('./failure-self-healing/failure-self-healing.engine').FailureSelfHealingEngine)(),
    new (require('./global-control-plane/global-control-plane.engine').GlobalControlPlaneEngine)(),

    // Voice & Intent
    new (require('./voice-command/voice-command.engine').VoiceCommandEngine)(),
    new (require('./voice-feedback/voice-feedback.engine').VoiceFeedbackEngine)(),
    new (require('./audio-error-detection/audio-error-detection.engine').AudioErrorDetectionEngine)(),
    new (require('./customizable-commands/customizable-commands.engine').CustomizableCommandsEngine)(),

    // User Intelligence
    new (require('./persona-preference/persona-preference.engine').PersonaPreferenceEngine)(),
    new (require('./context-awareness/context-awareness.engine').ContextAwarenessEngine)(),
    new (require('./emotion-tone/emotion-tone.engine').EmotionToneEngine)(),
    new (require('./learning-feedback/learning-feedback.engine').LearningFeedbackEngine)(),

    // Service & Discovery
    new (require('./partner-discovery/partner-discovery.engine').PartnerDiscoveryEngine)(),
    new (require('./service-recommendation/service-recommendation.engine').ServiceRecommendationEngine)(),
    new (require('./multi-service-bundling/multi-service-bundling.engine').MultiServiceBundlingEngine)(),
    new (require('./dynamic-pricing/dynamic-pricing.engine').DynamicPricingEngine)(),

    // Partner Intelligence
    new (require('./trust-score/trust-score.engine').TrustScoreEngine)(),
    new (require('./partner-intelligence/partner-intelligence.engine').PartnerIntelligenceEngine)(),
    new (require('./demand-allocation/demand-allocation.engine').DemandAllocationEngine)(),
    new (require('./capacity-prediction/capacity-prediction.engine').CapacityPredictionEngine)(),

    // Feedback & Risk
    new (require('./feedback-integration/feedback-integration.engine').FeedbackIntegrationEngine)(),
    new (require('./risk-anomaly/risk-anomaly.engine').RiskAnomalyEngine)(),
    new (require('./dispute-prediction/dispute-prediction.engine').DisputePredictionEngine)(),

    // Operations
    new (require('./route-optimization/route-optimization.engine').RouteOptimizationEngine)(),
    new (require('./realtime-tracking/realtime-tracking.engine').RealtimeTrackingEngine)(),
    new (require('./customer-support/customer-support.engine').CustomerSupportEngine)(),

    // Growth & Monetisation
    new (require('./advertising/advertising.engine').AdvertisingEngine)(),
    new (require('./growth-referral/growth-referral.engine').GrowthReferralEngine)(),
  ];

  for (const engine of engines) {
    engineRegistry.register(engine);
  }
}
