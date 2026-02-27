import { voicePipeline } from '../voice-pipeline/graph';
import { logger } from '../shared/utils/logger';
import type {
  SessionState,
  PendingIntent,
  WsOutgoingMessage,
  ConversationTurn,
  ClarifyOption,
  NavigableService,
} from '../shared/types/voice.types';
import { getSubcategoriesForCategory } from '../services/category.service';

const SESSION_TIMEOUT_MS = 20_000; // 20 seconds
const CONVERSING_TIMEOUT_MS = 30_000; // 30 seconds (more time for multi-turn)
const MAX_CLARIFICATION_ROUNDS = 3;
const MIN_INTENT_CONFIDENCE = 0.4; // Reject vague/hallucinated intents

// Words that are confirmation responses, not commands — filter these in listening state
const CONFIRMATION_WORDS = new Set([
  'yes', 'yeah', 'yep', 'no', 'nope', 'ok', 'okay', 'sure',
  'haan', 'han', 'ha', 'ji', 'nahi', 'nahin', 'naa',
]);

// Default state for new pipeline fields
const DEFAULT_PIPELINE_STATE = {
  requestId: '',
  isWakeword: false,
  wakewordCommand: '',
  intent: undefined,
  confirmation: undefined,
  englishSummary: '',
  confirmed: false,
  action: undefined,
  cancellation: undefined,
  error: undefined,
  needsClarification: false,
  clarifyQuestion: '',
  clarifyOptions: [] as ClarifyOption[],
} as const;

export class VoiceSession {
  public readonly sessionId: string;
  private userId: string | undefined;
  private state: SessionState = 'idle';
  private pendingIntent: PendingIntent | undefined;
  private detectedLanguage = 'en';
  private sttLanguage = 'en';
  private timeout: ReturnType<typeof setTimeout> | null = null;
  private sendFn: (msg: WsOutgoingMessage) => void;

  // Multi-turn conversation tracking
  private conversationHistory: ConversationTurn[] = [];
  private clarificationRound = 0;
  private narrowedCategory = '';
  private narrowedSubcategories: string[] = [];

  constructor(sendFn: (msg: WsOutgoingMessage) => void) {
    this.sessionId = `sess_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
    this.sendFn = sendFn;
  }

  setUserId(id: string): void {
    this.userId = id;
  }

  getUserId(): string | undefined {
    return this.userId;
  }

  getState(): SessionState {
    return this.state;
  }

  async processTranscript(text: string, language?: string): Promise<void> {
    if (language) {
      this.sttLanguage = language;
    }

    logger.info('Processing transcript', {
      sessionId: this.sessionId,
      state: this.state,
      text: text.substring(0, 100),
      sttLanguage: this.sttLanguage,
    });

    switch (this.state) {
      case 'idle':
        await this.handleIdle(text);
        break;
      case 'listening':
        await this.handleListening(text);
        break;
      case 'confirming':
        await this.handleConfirming(text);
        break;
      case 'conversing':
        await this.handleConversing(text);
        break;
    }
  }

  /** Handle a followup_response from the client (tapped option or spoken text) */
  async processFollowup(text: string, selectedOption?: string): Promise<void> {
    if (this.state !== 'conversing') {
      logger.warn('processFollowup called outside conversing state', {
        sessionId: this.sessionId,
        state: this.state,
      });
      return;
    }
    await this.handleConversing(text, selectedOption);
  }

  private async handleIdle(text: string): Promise<void> {
    logger.info('handleIdle: invoking wakeword pipeline', { sessionId: this.sessionId, text: text.substring(0, 100) });
    const result = await voicePipeline.invoke({
      requestType: 'wakeword' as const,
      text,
      sttLanguage: this.sttLanguage,
      context: undefined,
      pendingIntent: undefined,
      conversationHistory: [],
      clarificationRound: 0,
      narrowedCategory: '',
      narrowedSubcategories: [],
      selectedOption: undefined,
      detectedLanguage: this.sttLanguage,
      ...DEFAULT_PIPELINE_STATE,
    });

    logger.info('handleIdle: wakeword result', {
      sessionId: this.sessionId,
      isWakeword: result.isWakeword,
      wakewordCommand: result.wakewordCommand,
      detectedLanguage: result.detectedLanguage,
      error: result.error,
    });

    if (!result.isWakeword) {
      this.sendFn({ action: 'not_wakeword' });
      return;
    }

    this.detectedLanguage = result.detectedLanguage || 'en';
    const command = result.wakewordCommand;

    if (command && command.length > 3) {
      this.sendFn({
        action: 'wakeword_detected',
        command,
        language: this.detectedLanguage,
      });
      await this.processCommand(command);
    } else {
      this.state = 'listening';
      this.sendFn({ action: 'awaiting_command' });
      this.startTimeout('listening');
    }
  }

  private async handleListening(text: string): Promise<void> {
    this.clearTimeout();

    if (!text || text.length <= 2) {
      return;
    }

    // Filter out confirmation words — these are TTS feedback ("Yes?") or
    // stray yes/no responses, not actual commands
    const trimmed = text.trim().toLowerCase();
    if (CONFIRMATION_WORDS.has(trimmed)) {
      logger.info('handleListening: ignoring confirmation word as command', {
        sessionId: this.sessionId,
        text: trimmed,
      });
      // Stay in listening state, restart timeout
      this.startTimeout('listening');
      return;
    }

    await this.processCommand(text);
  }

  private async processCommand(command: string): Promise<void> {
    logger.info('processCommand: invoking command pipeline', { sessionId: this.sessionId, command: command.substring(0, 200) });

    // Reset conversation tracking for new command
    this.conversationHistory = [{ role: 'user', text: command }];
    this.clarificationRound = 0;
    this.narrowedCategory = '';
    this.narrowedSubcategories = [];

    const result = await voicePipeline.invoke({
      requestType: 'command' as const,
      text: command,
      sttLanguage: this.sttLanguage,
      context: undefined,
      pendingIntent: undefined,
      conversationHistory: this.conversationHistory,
      clarificationRound: 0,
      narrowedCategory: '',
      narrowedSubcategories: [],
      selectedOption: undefined,
      detectedLanguage: this.detectedLanguage,
      ...DEFAULT_PIPELINE_STATE,
    });

    logger.info('processCommand: pipeline result', {
      sessionId: this.sessionId,
      hasIntent: !!result.intent,
      hasConfirmation: !!result.confirmation,
      needsClarification: result.needsClarification,
      englishSummary: result.englishSummary?.substring(0, 200),
      error: result.error,
      intent: result.intent ? { category: result.intent.category, subcategory: result.intent.subcategory, action: result.intent.action } : undefined,
    });

    if (result.error) {
      this.sendFn({
        action: 'error',
        code: 'BEDROCK_ERROR',
        message: result.error,
        recoverable: true,
      });
      this.resetToIdle();
      return;
    }

    // ── Route: needs clarification → conversing state ──────────
    if (result.needsClarification && result.clarifyQuestion) {
      this.detectedLanguage = result.detectedLanguage || this.detectedLanguage;
      this.narrowedCategory = result.narrowedCategory || '';
      this.narrowedSubcategories = result.narrowedSubcategories || [];
      this.conversationHistory = result.conversationHistory || this.conversationHistory;
      this.clarificationRound = 1;
      this.state = 'conversing';

      this.sendFn({
        action: 'clarify',
        requestId: result.requestId,
        question: result.clarifyQuestion,
        language: this.detectedLanguage,
        options: result.clarifyOptions || [],
        round: this.clarificationRound,
        context: {
          category: this.narrowedCategory,
          narrowedTo: this.narrowedSubcategories,
        },
      });
      this.startTimeout('conversing');
      return;
    }

    // ── Route: clear intent → confirmation flow ──────────────
    if (result.intent && result.confirmation) {
      // Reject low-confidence intents — prevents hallucinated responses
      if ((result.intent.confidence || 0) < MIN_INTENT_CONFIDENCE) {
        logger.info('processCommand: intent confidence too low, rejecting', {
          sessionId: this.sessionId,
          confidence: result.intent.confidence,
          action: result.intent.action,
        });
        this.sendFn({
          action: 'error',
          code: 'LOW_CONFIDENCE',
          message: 'Could not clearly understand your request. Please try again.',
          recoverable: true,
        });
        this.resetToIdle();
        return;
      }

      this.pendingIntent = {
        action: result.intent.action,
        category: result.intent.category,
        subcategory: result.intent.subcategory,
        entities: result.intent.entities,
      };
      this.detectedLanguage = result.detectedLanguage || this.detectedLanguage;
      this.state = 'confirming';

      this.sendFn({
        action: 'command_result',
        requestId: result.requestId,
        intent: result.intent,
        confirmation: result.confirmation,
        englishSummary: result.englishSummary,
      });
      this.startTimeout('confirming');
    } else {
      this.sendFn({
        action: 'error',
        code: 'NO_INTENT',
        message: 'Could not understand command',
        recoverable: true,
      });
      this.resetToIdle();
    }
  }

  private async handleConversing(text: string, selectedOption?: string): Promise<void> {
    this.clearTimeout();

    if (!text && !selectedOption) {
      this.startTimeout('conversing');
      return;
    }

    logger.info('handleConversing: processing followup', {
      sessionId: this.sessionId,
      text: text?.substring(0, 100),
      selectedOption,
      round: this.clarificationRound,
    });

    const result = await voicePipeline.invoke({
      requestType: 'followup' as const,
      text: text || selectedOption || '',
      sttLanguage: this.sttLanguage,
      context: undefined,
      pendingIntent: undefined,
      conversationHistory: this.conversationHistory,
      clarificationRound: this.clarificationRound,
      narrowedCategory: this.narrowedCategory,
      narrowedSubcategories: this.narrowedSubcategories,
      selectedOption,
      detectedLanguage: this.detectedLanguage,
      ...DEFAULT_PIPELINE_STATE,
    });

    logger.info('handleConversing: pipeline result', {
      sessionId: this.sessionId,
      needsClarification: result.needsClarification,
      hasIntent: !!result.intent,
      hasConfirmation: !!result.confirmation,
      error: result.error,
    });

    if (result.error) {
      this.sendFn({
        action: 'error',
        code: 'BEDROCK_ERROR',
        message: result.error,
        recoverable: true,
      });
      this.resetToIdle();
      return;
    }

    // Update conversation tracking
    this.conversationHistory = result.conversationHistory || this.conversationHistory;
    this.narrowedCategory = result.narrowedCategory || this.narrowedCategory;
    this.narrowedSubcategories = result.narrowedSubcategories || this.narrowedSubcategories;
    this.detectedLanguage = result.detectedLanguage || this.detectedLanguage;

    // ── Still needs clarification ─────────────────────────────
    if (result.needsClarification) {
      this.clarificationRound++;

      // Max rounds exceeded → send a service list
      if (this.clarificationRound > MAX_CLARIFICATION_ROUNDS) {
        await this.sendServiceList(result.requestId);
        return;
      }

      // Ask another follow-up
      if (result.clarifyQuestion) {
        this.sendFn({
          action: 'clarify',
          requestId: result.requestId,
          question: result.clarifyQuestion,
          language: this.detectedLanguage,
          options: result.clarifyOptions || [],
          round: this.clarificationRound,
          context: {
            category: this.narrowedCategory,
            narrowedTo: this.narrowedSubcategories,
          },
        });
        this.startTimeout('conversing');
        return;
      }
    }

    // ── Clear intent → move to confirmation ────────────────────
    if (result.intent && result.confirmation) {
      if ((result.intent.confidence || 0) < MIN_INTENT_CONFIDENCE) {
        // Still low confidence after followup — send service list
        await this.sendServiceList(result.requestId);
        return;
      }

      this.pendingIntent = {
        action: result.intent.action,
        category: result.intent.category,
        subcategory: result.intent.subcategory,
        entities: result.intent.entities,
      };
      this.state = 'confirming';

      this.sendFn({
        action: 'command_result',
        requestId: result.requestId,
        intent: result.intent,
        confirmation: result.confirmation,
        englishSummary: result.englishSummary,
      });
      this.startTimeout('confirming');
    } else if (result.intent && !result.needsClarification) {
      // Intent identified without confirmation text — generate one via confirm flow
      this.pendingIntent = {
        action: result.intent.action,
        category: result.intent.category,
        subcategory: result.intent.subcategory,
        entities: result.intent.entities,
      };
      this.state = 'confirming';

      // Use a simple confirmation
      const confirmText = this.detectedLanguage === 'hi'
        ? 'क्या आप यह करना चाहते हैं?'
        : `Would you like to go to ${result.intent.subcategory || result.intent.category}?`;

      this.sendFn({
        action: 'command_result',
        requestId: result.requestId,
        intent: result.intent,
        confirmation: {
          text: confirmText,
          language: this.detectedLanguage,
          ttsSupported: true,
        },
        englishSummary: result.englishSummary || '',
      });
      this.startTimeout('confirming');
    } else {
      // Fallback — send service list
      await this.sendServiceList(result.requestId);
    }
  }

  /** Send a navigate_list action with remaining narrowed services */
  private async sendServiceList(requestId: string): Promise<void> {
    const services: NavigableService[] = [];

    if (this.narrowedCategory && this.narrowedSubcategories.length > 0) {
      const subs = await getSubcategoriesForCategory(this.narrowedCategory);
      const subSet = new Set(this.narrowedSubcategories);
      for (const sub of subs) {
        if (subSet.has(sub.slug)) {
          services.push({
            target: `/${sub.slug}`,
            label: sub.subCategoryName,
            category: this.narrowedCategory,
            subcategory: sub.slug,
          });
        }
      }
    } else if (this.narrowedCategory) {
      // Show all subcategories in the category
      const subs = await getSubcategoriesForCategory(this.narrowedCategory);
      for (const sub of subs) {
        services.push({
          target: `/${sub.slug}`,
          label: sub.subCategoryName,
          category: this.narrowedCategory,
          subcategory: sub.slug,
        });
      }
    }

    const speechResponse = this.detectedLanguage === 'hi'
      ? 'यहाँ कुछ सेवाएं हैं जो आपकी मदद कर सकती हैं'
      : 'Here are some services that might help';

    this.sendFn({
      action: 'confirmed',
      requestId,
      confirmed: true,
      actionData: {
        type: 'navigate_list',
        target: this.narrowedCategory ? `/categories/${this.narrowedCategory}` : '/',
        services,
        parameters: {},
        speechResponse,
        language: this.detectedLanguage,
        priority: 'normal',
        uiInstructions: { navigate: true },
      },
    });

    this.resetToIdle();
  }

  private async handleConfirming(text: string): Promise<void> {
    this.clearTimeout();
    logger.info('handleConfirming: invoking confirmation pipeline', { sessionId: this.sessionId, text: text.substring(0, 100), pendingIntent: this.pendingIntent });

    const result = await voicePipeline.invoke({
      requestType: 'confirmation' as const,
      text,
      sttLanguage: this.sttLanguage,
      context: undefined,
      pendingIntent: this.pendingIntent,
      conversationHistory: [],
      clarificationRound: 0,
      narrowedCategory: '',
      narrowedSubcategories: [],
      selectedOption: undefined,
      detectedLanguage: this.detectedLanguage,
      ...DEFAULT_PIPELINE_STATE,
    });

    logger.info('handleConfirming: pipeline result', {
      sessionId: this.sessionId,
      confirmed: result.confirmed,
      hasAction: !!result.action,
      hasCancellation: !!result.cancellation,
      error: result.error,
    });

    if (result.error) {
      this.sendFn({
        action: 'error',
        code: 'BEDROCK_ERROR',
        message: result.error,
        recoverable: true,
      });
      this.resetToIdle();
      return;
    }

    if (result.confirmed && result.action) {
      this.sendFn({
        action: 'confirmed',
        requestId: result.requestId,
        confirmed: true,
        actionData: result.action,
      });
    } else if (result.cancellation) {
      this.sendFn({
        action: 'cancelled',
        speechResponse: result.cancellation.speechResponse,
        language: result.cancellation.language,
      });
    } else {
      this.sendFn({
        action: 'cancelled',
        speechResponse: 'Okay, cancelled.',
        language: 'en',
      });
    }

    this.resetToIdle();
  }

  private startTimeout(fromState: SessionState): void {
    this.clearTimeout();
    const timeoutMs = fromState === 'conversing' ? CONVERSING_TIMEOUT_MS : SESSION_TIMEOUT_MS;
    this.timeout = setTimeout(() => {
      if (this.state === fromState) {
        logger.info('Session timeout', {
          sessionId: this.sessionId,
          state: this.state,
        });
        this.sendFn({
          action: 'timeout',
          message: `No response received in ${fromState} state`,
        });
        this.resetToIdle();
      }
    }, timeoutMs);
  }

  private clearTimeout(): void {
    if (this.timeout) {
      clearTimeout(this.timeout);
      this.timeout = null;
    }
  }

  private resetToIdle(): void {
    this.state = 'idle';
    this.pendingIntent = undefined;
    this.conversationHistory = [];
    this.clarificationRound = 0;
    this.narrowedCategory = '';
    this.narrowedSubcategories = [];
    this.clearTimeout();
  }

  destroy(): void {
    this.clearTimeout();
  }
}
