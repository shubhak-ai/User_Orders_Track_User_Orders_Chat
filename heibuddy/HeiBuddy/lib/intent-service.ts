// Intent service for React Native - matches web version's fallback intent logic
import { ParsedIntent } from './voice-assistant-types';

export interface ActionResponse {
  type: "navigate" | "navigate_and_prefill" | "search" | "display_info" | "clarify" | "error";
  target: string | null;
  parameters: Record<string, unknown>;
  speechResponse: string;
  priority: "normal" | "urgent";
}

/**
 * Fallback keyword-based intent classification (matches web version)
 * This is used when LLM API is not available or as fallback
 */
export function getLocalFallbackIntent(transcript: string): ActionResponse | null {
  const lowerTranscript = transcript.toLowerCase();

  // Emergency detection
  const emergencyKeywords = ["ambulance", "emergency", "accident", "chest pain", "heart attack"];
  if (emergencyKeywords.some((kw) => lowerTranscript.includes(kw))) {
    return {
      type: "navigate",
      target: "/ambulance",
      parameters: { emergency: true },
      speechResponse: "Opening emergency ambulance services.",
      priority: "urgent",
    };
  }

  // Simple keyword matching (matches web version exactly)
  // Check for "book" + keyword pattern first (e.g., "book cab", "book flight")
  const bookPatterns: Record<string, ActionResponse> = {
    "book cab": {
      type: "navigate",
      target: "/cab-booking",
      parameters: {},
      speechResponse: "Opening cab booking.",
      priority: "normal",
    },
    "book taxi": {
      type: "navigate",
      target: "/cab-booking",
      parameters: {},
      speechResponse: "Opening cab booking.",
      priority: "normal",
    },
    "book auto": {
      type: "navigate",
      target: "/auto-booking",
      parameters: {},
      speechResponse: "Opening auto booking.",
      priority: "normal",
    },
    "book flight": {
      type: "navigate",
      target: "/flight-booking",
      parameters: {},
      speechResponse: "Opening flight booking.",
      priority: "normal",
    },
    "book train": {
      type: "navigate",
      target: "/train-booking",
      parameters: {},
      speechResponse: "Opening train booking.",
      priority: "normal",
    },
  };

  // Check for "book" + keyword patterns first
  for (const [pattern, action] of Object.entries(bookPatterns)) {
    if (lowerTranscript.includes(pattern)) {
      return action;
    }
  }

  // Check for orders page navigation
  const orderKeywords = ["order", "orders", "my order", "my orders", "order page"];
  if (orderKeywords.some((kw) => lowerTranscript.includes(kw))) {
    return {
      type: "navigate",
      target: "/(tabs)/orders",
      parameters: {},
      speechResponse: "Opening your orders page.",
      priority: "normal",
    };
  }

  // Then check individual keywords
  const keywordMap: Record<string, ActionResponse> = {
    food: {
      type: "navigate",
      target: "/food-delivery",
      parameters: {},
      speechResponse: "Opening food delivery.",
      priority: "normal",
    },
    cab: {
      type: "navigate",
      target: "/cab-booking",
      parameters: {},
      speechResponse: "Opening cab booking.",
      priority: "normal",
    },
    taxi: {
      type: "navigate",
      target: "/cab-booking",
      parameters: {},
      speechResponse: "Opening cab booking.",
      priority: "normal",
    },
    auto: {
      type: "navigate",
      target: "/auto-booking",
      parameters: {},
      speechResponse: "Opening auto booking.",
      priority: "normal",
    },
    flight: {
      type: "navigate",
      target: "/flight-booking",
      parameters: {},
      speechResponse: "Opening flight booking.",
      priority: "normal",
    },
    train: {
      type: "navigate",
      target: "/train-booking",
      parameters: {},
      speechResponse: "Opening train booking.",
      priority: "normal",
    },
    doctor: {
      type: "navigate",
      target: "/doctor-consultation",
      parameters: {},
      speechResponse: "Opening doctor consultation.",
      priority: "normal",
    },
    medicine: {
      type: "navigate",
      target: "/medicine-delivery",
      parameters: {},
      speechResponse: "Opening medicine delivery.",
      priority: "normal",
    },
    grocery: {
      type: "navigate",
      target: "/grocery-delivery",
      parameters: {},
      speechResponse: "Opening grocery delivery.",
      priority: "normal",
    },
    catering: {
      type: "navigate",
      target: "/catering-service",
      parameters: {},
      speechResponse: "Opening catering service.",
      priority: "normal",
    },
  };

  for (const [keyword, action] of Object.entries(keywordMap)) {
    if (lowerTranscript.includes(keyword)) {
      return action;
    }
  }

  return null;
}
