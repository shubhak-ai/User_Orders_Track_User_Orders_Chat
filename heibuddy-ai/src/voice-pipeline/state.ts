import { Annotation } from '@langchain/langgraph';
import type {
  VoiceContext,
  PendingIntent,
  Intent,
  ConfirmationText,
  ConfirmedAction,
  Cancellation,
  ClarifyOption,
  ConversationTurn,
} from '../shared/types/voice.types';

export const VoiceState = Annotation.Root({
  // Input
  requestType: Annotation<'wakeword' | 'command' | 'confirmation' | 'followup'>,
  text: Annotation<string>,
  sttLanguage: Annotation<string>,
  context: Annotation<VoiceContext | undefined>,
  pendingIntent: Annotation<PendingIntent | undefined>,

  // Multi-turn context (carried across followup rounds)
  conversationHistory: Annotation<ConversationTurn[]>,
  clarificationRound: Annotation<number>,
  narrowedCategory: Annotation<string>,
  narrowedSubcategories: Annotation<string[]>,
  selectedOption: Annotation<string | undefined>,

  // Output — set by pipeline nodes
  requestId: Annotation<string>,
  isWakeword: Annotation<boolean>,
  wakewordCommand: Annotation<string>,
  detectedLanguage: Annotation<string>,
  intent: Annotation<Intent | undefined>,
  confirmation: Annotation<ConfirmationText | undefined>,
  englishSummary: Annotation<string>,
  confirmed: Annotation<boolean>,
  action: Annotation<ConfirmedAction | undefined>,
  cancellation: Annotation<Cancellation | undefined>,
  error: Annotation<string | undefined>,

  // Clarification output
  needsClarification: Annotation<boolean>,
  clarifyQuestion: Annotation<string>,
  clarifyOptions: Annotation<ClarifyOption[]>,
});

export type VoiceStateType = typeof VoiceState.State;
