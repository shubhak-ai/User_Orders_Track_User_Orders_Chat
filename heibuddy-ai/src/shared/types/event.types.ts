/**
 * EventBridge event schemas for inter-engine and cross-service communication.
 *
 * Events follow the CloudEvents-inspired naming convention:
 *   source: 'heibuddy.ai.<engine-name>'
 *   detail-type: '<domain>.<action>'
 */

/** Base event envelope */
export interface AIEvent<T = unknown> {
  source: string;
  detailType: string;
  detail: T;
}

// ─── Event Detail Types ───────────────────────────────────────

export interface OrderCompletedDetail {
  orderId: string;
  userId: string;
  partnerId: string;
  category: string;
  totalAmount: number;
  completedAt: string;
}

export interface FeedbackSubmittedDetail {
  feedbackId: string;
  userId: string;
  partnerId: string;
  orderId: string;
  rating: number;
  comment?: string;
  submittedAt: string;
}

export interface ConsentRevokedDetail {
  userId: string;
  scope: string;
  revokedAt: string;
}

export interface PartnerUpdatedDetail {
  partnerId: string;
  updateType: 'registered' | 'deactivated' | 'capacity_changed';
  metadata?: Record<string, unknown>;
}

export interface AnomalyDetectedDetail {
  anomalyType: 'fraud' | 'abuse' | 'sla_breach' | 'unusual_activity';
  entityType: 'user' | 'partner' | 'order';
  entityId: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  description: string;
  detectedAt: string;
}

// ─── Event Type Constants ─────────────────────────────────────

export const EVENT_TYPES = {
  ORDER_COMPLETED: 'order.completed',
  FEEDBACK_SUBMITTED: 'feedback.submitted',
  CONSENT_REVOKED: 'consent.revoked',
  PARTNER_UPDATED: 'partner.updated',
  ANOMALY_DETECTED: 'anomaly.detected',
  TRUST_SCORE_UPDATED: 'trust-score.updated',
  PERSONA_REFRESHED: 'persona.refreshed',
  DEMAND_REBALANCED: 'demand.rebalanced',
} as const;

export type EventType = (typeof EVENT_TYPES)[keyof typeof EVENT_TYPES];
