/**
 * Types for the Persona & Preference Engine.
 *
 * Persona tokens are privacy-safe representations of user behaviour.
 * They never contain raw PII — only behavioural signals and preferences
 * that have been tokenized and consented to.
 */

/** Input for building or refreshing a persona token */
export interface PersonaBuildInput {
  userId: string;
  /** Recent interaction categories (e.g., ['food', 'transport']) */
  recentCategories: string[];
  /** Time-weighted preference signals */
  preferenceSignals: Record<string, number>;
  /** Active consent scopes from the consent record */
  activeConsentScopes: string[];
}

/** Output of persona token generation */
export interface PersonaBuildOutput {
  tokenId: string;
  preferences: string[];
  decayTimestamp: number;
  consentScope: string[];
}

/** DynamoDB record shape for ai-persona-tokens table */
export interface PersonaTokenRecord {
  /** Partition key: userId */
  pk: string;
  /** Sort key: 'PERSONA#<tokenId>' */
  sk: string;
  tokenId: string;
  preferences: string[];
  decayTimestamp: number;
  consentScope: string[];
  createdAt: string;
  updatedAt: string;
  /** DynamoDB TTL (same as decayTimestamp) */
  ttl: number;
}
