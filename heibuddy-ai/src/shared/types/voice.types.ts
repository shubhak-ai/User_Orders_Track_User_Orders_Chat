// ─── Session State ───────────────────────────────────────────

export type SessionState = 'idle' | 'listening' | 'confirming' | 'conversing';

// ─── Shared Types ────────────────────────────────────────────

export interface VoiceContext {
  userId?: string;
  sessionId: string;
  currentPage: string;
}

export interface PendingIntent {
  action: string;
  category: string;
  subcategory: string;
  entities?: Record<string, unknown>;
}

export interface Intent {
  action: string;
  category: string;
  subcategory: string;
  confidence: number;
  entities: Record<string, unknown>;
}

export interface ConfirmationText {
  text: string;
  language: string;
  ttsSupported: boolean;
}

export interface NavigableService {
  target: string;
  label: string;
  category: string;
  subcategory: string;
}

export interface ConfirmedAction {
  type: 'navigate' | 'navigate_list';
  target: string;
  services?: NavigableService[];
  parameters: Record<string, unknown>;
  speechResponse: string;
  language: string;
  priority: 'normal' | 'urgent';
  uiInstructions?: {
    navigate: boolean;
    highlightFields?: string[];
    prefillData?: Record<string, unknown>;
    showModal?: string;
  };
}

export interface Cancellation {
  speechResponse: string;
  language: string;
}

// ─── Clarification (multi-turn) ─────────────────────────────

export interface ClarifyOption {
  label: string;
  value: string;
  icon?: string;
}

export interface ConversationTurn {
  role: 'user' | 'assistant';
  text: string;
}

// ─── WebSocket Messages (Client → Server) ────────────────────

export interface WsStartSession {
  action: 'start_session';
  token?: string;
}

export interface WsTranscript {
  action: 'transcript';
  text: string;
  language?: string;
}

export interface WsFollowupResponse {
  action: 'followup_response';
  text: string;
  selectedOption?: string;
}

export interface WsEndSession {
  action: 'end_session';
}

export type WsIncomingMessage =
  | WsStartSession
  | WsTranscript
  | WsFollowupResponse
  | WsEndSession;

// ─── WebSocket Messages (Server → Client) ────────────────────

export interface WsSessionStarted {
  action: 'session_started';
  sessionId: string;
}

export interface WsWakewordDetected {
  action: 'wakeword_detected';
  command: string;
  language: string;
}

export interface WsAwaitingCommand {
  action: 'awaiting_command';
}

export interface WsNotWakeword {
  action: 'not_wakeword';
}

export interface WsCommandResult {
  action: 'command_result';
  requestId: string;
  intent: Intent;
  confirmation: ConfirmationText;
  englishSummary: string;
}

export interface WsClarify {
  action: 'clarify';
  requestId: string;
  question: string;
  language: string;
  options: ClarifyOption[];
  round: number;
  context: {
    category?: string;
    narrowedTo?: string[];
  };
}

export interface WsConfirmed {
  action: 'confirmed';
  requestId: string;
  confirmed: true;
  actionData: ConfirmedAction;
}

export interface WsCancelled {
  action: 'cancelled';
  speechResponse: string;
  language: string;
}

export interface WsTimeout {
  action: 'timeout';
  message: string;
}

export interface WsError {
  action: 'error';
  code: string;
  message: string;
  recoverable: boolean;
}

export type WsOutgoingMessage =
  | WsSessionStarted
  | WsWakewordDetected
  | WsAwaitingCommand
  | WsNotWakeword
  | WsCommandResult
  | WsClarify
  | WsConfirmed
  | WsCancelled
  | WsTimeout
  | WsError;
