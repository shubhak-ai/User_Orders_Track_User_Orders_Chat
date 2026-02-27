/**
 * Voice AI WebSocket Service (React Native / Expo)
 *
 * Manages a persistent WebSocket connection to the heibuddy-ai voice server.
 * The server handles intent classification, confirmation, and action routing.
 * The client streams transcripts from native STT and reacts to server messages.
 */

const WS_URL = process.env.EXPO_PUBLIC_VOICE_AI_WS_URL;

// ── Server → Client message types ──────────────────────────────────

export interface SessionStartedMessage {
  action: 'session_started';
  sessionId: string;
}

export interface WakewordDetectedMessage {
  action: 'wakeword_detected';
  command?: string;
  language: string;
}

export interface AwaitingCommandMessage {
  action: 'awaiting_command';
}

export interface CommandResultMessage {
  action: 'command_result';
  requestId: string;
  intent: {
    action: string;
    category: string;
    subcategory: string;
    confidence: number;
    entities?: Record<string, string>;
  };
  confirmation: {
    text: string;
    language: string;
    ttsSupported: boolean;
  };
  englishSummary: string;
}

export interface ConfirmedMessage {
  action: 'confirmed';
  requestId: string;
  confirmed: boolean;
  actionData?: {
    type: 'navigate' | 'navigate_and_prefill' | 'search' | 'display_info' | 'clarify' | 'error';
    target: string | null;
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
  };
}

export interface CancelledMessage {
  action: 'cancelled';
  speechResponse: string;
  language: string;
}

export interface TimeoutMessage {
  action: 'timeout';
  message: string;
}

export interface WsErrorMessage {
  action: 'error';
  code: string;
  message: string;
  recoverable: boolean;
}

export type ServerMessage =
  | SessionStartedMessage
  | WakewordDetectedMessage
  | AwaitingCommandMessage
  | CommandResultMessage
  | ConfirmedMessage
  | CancelledMessage
  | TimeoutMessage
  | WsErrorMessage;

// ── Client → Server message types ──────────────────────────────────

interface StartSessionPayload {
  action: 'start_session';
  token?: string;
}

interface TranscriptPayload {
  action: 'transcript';
  text: string;
  language: string;
}

interface EndSessionPayload {
  action: 'end_session';
}

type ClientMessage = StartSessionPayload | TranscriptPayload | EndSessionPayload;

// ── Callbacks & connection state ───────────────────────────────────

export interface VoiceAIWSCallbacks {
  onSessionStarted?: (msg: SessionStartedMessage) => void;
  onWakewordDetected?: (msg: WakewordDetectedMessage) => void;
  onAwaitingCommand?: (msg: AwaitingCommandMessage) => void;
  onCommandResult?: (msg: CommandResultMessage) => void;
  onConfirmed?: (msg: ConfirmedMessage) => void;
  onCancelled?: (msg: CancelledMessage) => void;
  onTimeout?: (msg: TimeoutMessage) => void;
  onError?: (msg: WsErrorMessage) => void;
  onConnectionStateChange?: (state: ConnectionState) => void;
}

export type ConnectionState = 'disconnected' | 'connecting' | 'connected' | 'reconnecting';

// ── WebSocket service class ────────────────────────────────────────

const MAX_RECONNECT_ATTEMPTS = 5;
const BASE_RECONNECT_DELAY_MS = 1000;

export class VoiceAIWebSocket {
  private ws: WebSocket | null = null;
  private callbacks: VoiceAIWSCallbacks = {};
  private connectionState: ConnectionState = 'disconnected';
  private reconnectAttempts = 0;
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null;
  private authToken: string | null = null;
  private sessionId: string | null = null;
  private messageQueue: ClientMessage[] = [];

  setCallbacks(callbacks: VoiceAIWSCallbacks): void {
    this.callbacks = callbacks;
  }

  get isConnected(): boolean {
    return this.connectionState === 'connected';
  }

  get currentSessionId(): string | null {
    return this.sessionId;
  }

  connect(authToken?: string): void {
    if (!WS_URL) {
      console.error('[VoiceAI WS] EXPO_PUBLIC_VOICE_AI_WS_URL not configured');
      return;
    }

    if (this.ws) {
      this.ws.onclose = null;
      this.ws.close();
      this.ws = null;
    }

    if (authToken) {
      this.authToken = authToken;
    }

    this.setConnectionState('connecting');

    try {
      this.ws = new WebSocket(WS_URL);
    } catch (err) {
      console.error('[VoiceAI WS] Failed to create WebSocket:', err);
      this.setConnectionState('disconnected');
      return;
    }

    this.ws.onopen = () => {
      console.log('[VoiceAI WS] Connected');
      this.reconnectAttempts = 0;
      this.setConnectionState('connected');
      this.send({ action: 'start_session', token: this.authToken || undefined });
      this.flushMessageQueue();
    };

    this.ws.onmessage = (event: WebSocketMessageEvent) => {
      this.handleMessage(event);
    };

    this.ws.onclose = (event: WebSocketCloseEvent) => {
      console.log('[VoiceAI WS] Disconnected', { code: event.code, reason: event.reason });
      this.ws = null;
      if (this.connectionState !== 'disconnected') {
        this.attemptReconnect();
      }
    };

    this.ws.onerror = (error: Event) => {
      console.error('[VoiceAI WS] Error:', error);
    };
  }

  disconnect(): void {
    this.clearReconnectTimer();
    this.setConnectionState('disconnected');

    if (this.ws) {
      if (this.ws.readyState === WebSocket.OPEN) {
        try {
          this.ws.send(JSON.stringify({ action: 'end_session' }));
        } catch {
          // Ignore send errors during disconnect
        }
      }
      this.ws.onclose = null;
      this.ws.close();
      this.ws = null;
    }

    this.sessionId = null;
    this.messageQueue = [];
  }

  sendTranscript(text: string, language: string): void {
    const msg: TranscriptPayload = { action: 'transcript', text, language };
    if (this.connectionState === 'connected' && this.ws?.readyState === WebSocket.OPEN) {
      this.send(msg);
    } else {
      this.messageQueue.push(msg);
    }
  }

  private send(msg: ClientMessage): void {
    if (this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(msg));
    }
  }

  private handleMessage(event: WebSocketMessageEvent): void {
    let msg: ServerMessage;
    try {
      msg = JSON.parse(event.data as string);
    } catch {
      console.error('[VoiceAI WS] Failed to parse message:', event.data);
      return;
    }

    switch (msg.action) {
      case 'session_started':
        this.sessionId = msg.sessionId;
        this.callbacks.onSessionStarted?.(msg);
        break;
      case 'wakeword_detected':
        this.callbacks.onWakewordDetected?.(msg);
        break;
      case 'awaiting_command':
        this.callbacks.onAwaitingCommand?.(msg);
        break;
      case 'command_result':
        this.callbacks.onCommandResult?.(msg);
        break;
      case 'confirmed':
        this.callbacks.onConfirmed?.(msg);
        break;
      case 'cancelled':
        this.callbacks.onCancelled?.(msg);
        break;
      case 'timeout':
        this.callbacks.onTimeout?.(msg);
        break;
      case 'error':
        this.callbacks.onError?.(msg);
        break;
      default:
        console.warn('[VoiceAI WS] Unknown action:', (msg as Record<string, unknown>).action);
    }
  }

  private attemptReconnect(): void {
    if (this.reconnectAttempts >= MAX_RECONNECT_ATTEMPTS) {
      console.error('[VoiceAI WS] Max reconnect attempts reached');
      this.setConnectionState('disconnected');
      this.callbacks.onError?.({
        action: 'error',
        code: 'WS_RECONNECT_FAILED',
        message: 'Lost connection to voice server.',
        recoverable: false,
      });
      return;
    }

    this.setConnectionState('reconnecting');
    const delay = BASE_RECONNECT_DELAY_MS * Math.pow(2, this.reconnectAttempts);
    this.reconnectAttempts++;

    console.log(`[VoiceAI WS] Reconnecting in ${delay}ms (attempt ${this.reconnectAttempts}/${MAX_RECONNECT_ATTEMPTS})`);

    this.reconnectTimer = setTimeout(() => {
      this.connect();
    }, delay);
  }

  private flushMessageQueue(): void {
    while (this.messageQueue.length > 0) {
      const msg = this.messageQueue.shift()!;
      this.send(msg);
    }
  }

  private clearReconnectTimer(): void {
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
  }

  private setConnectionState(state: ConnectionState): void {
    this.connectionState = state;
    this.callbacks.onConnectionStateChange?.(state);
  }
}
