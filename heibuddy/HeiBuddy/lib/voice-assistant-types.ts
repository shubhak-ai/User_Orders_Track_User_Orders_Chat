// Wake word configuration
export const WAKE_WORD = "hey buddy";
export const WAKE_WORD_VARIANTS = ["hey buddy", "hei buddy", "he buddy", "hay buddy"];
export const STOP_COMMAND = "stop listening";
export const STOP_COMMAND_VARIANTS = ["stop listening", "stop", "pause listening"];

// Confirmation keywords - supports both voice and button confirmation
export const CONFIRM_KEYWORDS = ["yes", "yeah", "yep", "correct", "confirm", "that's right", "right", "ok", "okay", "sure"];
export const DENY_KEYWORDS = ["no", "nope", "wrong", "incorrect", "cancel", "not right", "that's wrong"];

// Voice assistant states
export type VoiceAssistantState =
  | "idle"              // Listening for wake word
  | "listening"         // Wake word detected, listening for command
  | "confirming"        // Repeating request back, waiting for confirmation
  | "processing"        // Sending to server
  | "stopped";          // User said stop listening

// Parsed intent from transcript
export interface ParsedIntent {
  rawTranscript: string;
  cleanedTranscript: string;
  possibleCategory?: string;
  possibleSubcategory?: string;
  keywords: string[];
}

// Voice assistant event callbacks
export interface VoiceAssistantCallbacks {
  onWakeWordDetected?: () => void;
  onCommandReceived?: (transcript: string) => void;
  onConfirmationNeeded?: (request: ParsedIntent) => void;
  onConfirmed?: (transcript: string) => void;
  onDenied?: () => void;
  onStopped?: () => void;
  onError?: (error: string) => void;
  onListeningChange?: (listening: boolean) => void;
  onTranscriptChange?: (text: string) => void;
}
