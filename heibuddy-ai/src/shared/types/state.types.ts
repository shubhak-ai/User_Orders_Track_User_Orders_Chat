/**
 * LangGraph state type definitions for the HeiBuddy AI orchestration graph.
 *
 * The master state flows through all graph nodes. Each engine reads/writes
 * only the fields it owns, keeping coupling low.
 */

/** Privacy-safe persona token — never contains raw PII */
export interface PersonaToken {
  /** Opaque token ID (stored in DynamoDB) */
  tokenId: string;
  /** Behavioural preferences inferred from usage */
  preferences: string[];
  /** Unix timestamp after which token must be refreshed */
  decayTimestamp: number;
  /** Which engines this token may inform */
  consentScope: string[];
}

/** Emotional state detected from text/interaction signals */
export interface EmotionalState {
  /** Detected emotional category */
  detected: 'calm' | 'stressed' | 'urgent' | 'frustrated' | 'neutral';
  /** Confidence of detection (0-1) */
  confidence: number;
  /** Text-based signals that informed detection */
  signals: string[];
}

/** Single classified intent from user input */
export interface ClassifiedIntent {
  /** Intent identifier (e.g., 'order_food', 'book_cab') */
  intentId: string;
  /** Service category */
  category: string;
  /** Classification confidence (0-1) */
  confidence: number;
  /** Whether this intent requires tool/API calls */
  requiresToolUse: boolean;
  /** Whether this is an emergency request */
  isEmergency: boolean;
  /** Extracted entities (e.g., { location: 'home', item: 'pizza' }) */
  entities: Record<string, unknown>;
}

/** Status of a single intent within a multi-intent request */
export interface IntentStatus {
  intentId: string;
  category: string;
  status: 'pending' | 'in-progress' | 'fulfilled' | 'failed' | 'cancelled';
  vendorId?: string;
  result?: unknown;
  error?: string;
}

/** Context awareness data enriched at request time */
export interface RequestContext {
  /** Detected or configured locale (e.g., 'en-IN', 'hi-IN') */
  locale: string;
  /** User timezone */
  timezone?: string;
  /** Approximate location (city-level, from user profile) */
  city?: string;
  /** Time of day category */
  timeOfDay: 'morning' | 'afternoon' | 'evening' | 'night';
  /** Day type */
  dayType: 'weekday' | 'weekend' | 'holiday';
}

/** Tool call made during agent reasoning */
export interface ToolCall {
  toolUseId: string;
  name: string;
  input: Record<string, unknown>;
}

/** Result from a tool execution */
export interface ToolResult {
  toolUseId: string;
  name: string;
  success: boolean;
  data: unknown;
  error?: string;
}

/** Agent reasoning response */
export interface AgentResponse {
  text: string;
  toolsUsed: string[];
  iterationCount: number;
  searchResults?: unknown;
  truncated?: boolean;
  truncationReason?: string;
}
