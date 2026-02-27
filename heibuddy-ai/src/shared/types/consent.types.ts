/**
 * Types for immutable consent records.
 *
 * Consent records are append-only. Revocations create new records
 * rather than deleting old ones, ensuring full auditability.
 */

export type ConsentAction = 'granted' | 'revoked';

/** Consent scopes that a user can grant or revoke */
export type ConsentScope =
  | 'persona_preferences'
  | 'interaction_history'
  | 'location_context'
  | 'voice_data_retention'
  | 'recommendation_personalisation'
  | 'feedback_learning';

/** Input when recording a consent change */
export interface ConsentChangeInput {
  userId: string;
  scope: ConsentScope;
  action: ConsentAction;
  /** Why this consent was requested (shown to user) */
  reason: string;
  /** Channel through which consent was given */
  channel: 'app' | 'web' | 'voice' | 'admin';
}

/** Immutable DynamoDB record for ai-consent-records table */
export interface ConsentRecord {
  /** Partition key: userId */
  pk: string;
  /** Sort key: 'CONSENT#<timestamp>#<scope>' */
  sk: string;
  userId: string;
  scope: ConsentScope;
  action: ConsentAction;
  reason: string;
  channel: string;
  timestamp: string;
  /** No TTL — consent records are permanent for audit */
}
