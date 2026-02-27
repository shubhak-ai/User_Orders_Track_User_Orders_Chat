import {
  WAKE_WORD_VARIANTS,
  STOP_COMMAND_VARIANTS,
  CONFIRM_KEYWORDS,
  DENY_KEYWORDS,
  ParsedIntent,
} from "./voice-assistant-types";
import { categories } from "./categories";

// Generate unique IDs
export function generateRequestId(): string {
  return `req_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
}

export function generateSessionId(): string {
  if (typeof window === "undefined") return "";

  // Use AsyncStorage for React Native
  let sessionId = `session_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
  return sessionId;
}

// Check if transcript contains wake word
export function containsWakeWord(transcript: string): boolean {
  if (!transcript) return false;
  const lower = transcript.toLowerCase().trim();
  
  // Check for exact matches and partial matches
  const matches = WAKE_WORD_VARIANTS.some((variant) => {
    // Exact match
    if (lower === variant) return true;
    // Contains the variant
    if (lower.includes(variant)) return true;
    // Check if words match (handles "hey, buddy" or "hey buddy!" etc)
    const words = lower.split(/\s+/);
    const variantWords = variant.split(/\s+/);
    if (words.length >= variantWords.length) {
      // Check if all variant words appear in order
      let variantIndex = 0;
      for (const word of words) {
        if (word.includes(variantWords[variantIndex]) || variantWords[variantIndex].includes(word)) {
          variantIndex++;
          if (variantIndex >= variantWords.length) return true;
        }
      }
    }
    return false;
  });
  
  if (matches) {
    console.log(`✅ Wake word detected! Text: "${transcript}", Lower: "${lower}", Variants:`, WAKE_WORD_VARIANTS);
  } else if (__DEV__) {
    // Log when wake word is NOT detected for debugging
    console.log(`🔍 Wake word check: "${transcript}" (lower: "${lower}") - No match with variants:`, WAKE_WORD_VARIANTS);
  }
  return matches;
}

// Check if transcript contains stop command
export function containsStopCommand(transcript: string): boolean {
  const lower = transcript.toLowerCase().trim();
  return STOP_COMMAND_VARIANTS.some((variant) => lower.includes(variant));
}

// Check if user confirmed
export function isConfirmation(transcript: string): boolean {
  const lower = transcript.toLowerCase().trim();
  return CONFIRM_KEYWORDS.some((keyword) => lower.includes(keyword));
}

// Check if user denied
export function isDenial(transcript: string): boolean {
  const lower = transcript.toLowerCase().trim();
  return DENY_KEYWORDS.some((keyword) => lower.includes(keyword));
}

// Extract command after wake word
export function extractCommandAfterWakeWord(transcript: string): string {
  const lower = transcript.toLowerCase();

  for (const variant of WAKE_WORD_VARIANTS) {
    const index = lower.indexOf(variant);
    if (index !== -1) {
      return transcript.substring(index + variant.length).trim();
    }
  }

  return transcript.trim();
}

// Parse the transcript to extract intent
export function parseIntent(transcript: string): ParsedIntent {
  const cleanedTranscript = extractCommandAfterWakeWord(transcript);
  const lower = cleanedTranscript.toLowerCase();

  // Extract keywords
  const keywords: string[] = [];

  // Check for category matches
  let possibleCategory: string | undefined;
  let possibleSubcategory: string | undefined;

  // Special keyword to subcategory mapping for short words
  const keywordToSubcategory: Record<string, { category: string; subcategory: string }> = {
    'cab': { category: 'mobility-travel', subcategory: 'cab-booking' },
    'taxi': { category: 'mobility-travel', subcategory: 'cab-booking' },
    'auto': { category: 'mobility-travel', subcategory: 'auto-booking' },
    'flight': { category: 'mobility-travel', subcategory: 'flight-booking' },
    'train': { category: 'mobility-travel', subcategory: 'train-booking' },
    'food': { category: 'food-groceries-daily-needs', subcategory: 'food-delivery' },
    'grocery': { category: 'food-groceries-daily-needs', subcategory: 'grocery-delivery' },
    'catering': { category: 'food-groceries-daily-needs', subcategory: 'catering-service' },
    'medicine': { category: 'health-medical-wellness', subcategory: 'medicine-delivery' },
    'doctor': { category: 'health-medical-wellness', subcategory: 'doctor-consultation' },
    'ambulance': { category: 'health-medical-wellness', subcategory: 'ambulance' },
  };

  // Check keyword mapping first (handles short words like "cab")
  for (const [keyword, mapping] of Object.entries(keywordToSubcategory)) {
    if (lower.includes(keyword)) {
      possibleCategory = mapping.category;
      possibleSubcategory = mapping.subcategory;
      keywords.push(keyword);
      break; // Use first match
    }
  }

  // Also check category and subcategory names (for longer phrases)
  for (const category of categories) {
    // Check category name
    const categoryWords = category.name.toLowerCase().split(/[\s,&]+/);
    if (categoryWords.some((word) => word.length > 3 && lower.includes(word))) {
      possibleCategory = category.slug;
    }

    // Check subcategories
    for (const sub of category.subcategories) {
      const subWords = sub.name.toLowerCase().split(/[\s,&]+/);
      if (subWords.some((word) => word.length > 3 && lower.includes(word))) {
        possibleCategory = category.slug;
        possibleSubcategory = sub.slug;
        keywords.push(sub.name.toLowerCase());
      }
    }
  }

  // Common action keywords
  const actionKeywords = [
    "order", "book", "find", "show", "get", "want", "need",
    "delivery", "hospital", "doctor", "cab", "taxi", "food",
    "grocery", "medicine", "ambulance", "flight", "auto", "train"
  ];

  for (const keyword of actionKeywords) {
    if (lower.includes(keyword)) {
      keywords.push(keyword);
    }
  }

  return {
    rawTranscript: transcript,
    cleanedTranscript,
    possibleCategory,
    possibleSubcategory,
    keywords: [...new Set(keywords)], // Remove duplicates
  };
}

// Format transcript for confirmation
export function formatConfirmationText(intent: ParsedIntent): string {
  const command = intent.cleanedTranscript;

  if (!command || command.length < 3) {
    return "I didn't catch that. Could you please repeat?";
  }

  return `I heard: "${command}". Is that correct?`;
}

// Clean transcript - remove noise and filter gibberish
export function cleanTranscript(text: string): string {
  if (!text) return "";
  
  // Remove extra whitespace
  let cleaned = text.trim().replace(/\s+/g, " ");
  
  // IMPORTANT: Always allow wake word variants through, even if short
  const lower = cleaned.toLowerCase();
  const hasWakeWord = WAKE_WORD_VARIANTS.some(variant => lower.includes(variant));
  
  // Filter out very short transcripts (likely noise)
  // But allow if it contains wake word
  if (cleaned.length < 2) {
    return "";
  }
  
  // Allow wake word even if very short (e.g., just "hey buddy")
  if (hasWakeWord && cleaned.length >= 5) {
    return cleaned; // Return early for wake word
  }
  
  // Filter out transcripts that are mostly non-alphabetic
  const alphabeticRatio = cleaned.replace(/[^a-zA-Z\s]/g, "").length / cleaned.length;
  if (alphabeticRatio < 0.5 && cleaned.length < 10) {
    return "";
  }
  
  // Filter out TTS feedback phrases (AI's own speech being picked up)
  // Match web app's approach: filter transcripts that are mostly TTS phrases
  const ttsPhrases = [
    'i heard',
    'is that correct',
    'got it',
    'processing',
    'processing your request',
    'okay cancelled',
    'what would you like to do',
    'listening for',
    'opening',
    'opening cab',
    'opening auto',
    'opening flight',
    'opening train',
    'opening booking',
  ];
  
  // Check if transcript contains TTS phrases (reuse lower variable declared above)
  const ttsPhraseCount = ttsPhrases.filter(phrase => lower.includes(phrase)).length;
  
  // If transcript is mostly TTS phrases (2+ phrases), filter it out
  // But allow if it also contains user commands (like "book cab" mixed with TTS)
  if (ttsPhraseCount >= 2) {
    // Check if it has meaningful user commands
    const hasUserCommand = /(book|order|get|want|need|find|show|delivery|doctor|medicine|ambulance|flight|grocery|cab|auto|taxi|train)/i.test(cleaned);
    
    if (!hasUserCommand) {
      // Likely TTS feedback - return empty to ignore
      if (__DEV__) {
        console.log('[Filter] Ignored TTS feedback:', cleaned, '(matched', ttsPhraseCount, 'phrases, no user command)');
      }
      return "";
    }
  }
  
  return cleaned;
}

// Get navigation route from parsed intent (similar to web version's fallback intent)
export function getNavigationRoute(intent: ParsedIntent): string | null {
  const lower = intent.cleanedTranscript.toLowerCase();

  // Check if we have category and subcategory from parsing
  if (intent.possibleCategory && intent.possibleSubcategory) {
    // Map subcategory slugs to routes
    const routeMap: Record<string, string> = {
      'cab-booking': '/cab-booking',
      'auto-booking': '/auto-booking',
      'flight-booking': '/flight-booking',
      'food-delivery': '/food-delivery',
      'grocery-delivery': '/grocery-delivery',
      'catering-service': '/catering-service',
      'medicine-delivery': '/medicine-delivery',
      'doctor-consultation': '/doctor-consultation',
      'ambulance': '/ambulance',
    };

    if (routeMap[intent.possibleSubcategory]) {
      return routeMap[intent.possibleSubcategory];
    }
  }

  // Fallback keyword matching (similar to web version)
  const keywordMap: Record<string, string> = {
    order: '/(tabs)/orders',
    orders: '/(tabs)/orders',
    cab: '/cab-booking',
    taxi: '/cab-booking',
    auto: '/auto-booking',
    flight: '/flight-booking',
    train: '/train-booking',
    food: '/food-delivery',
    grocery: '/grocery-delivery',
    catering: '/catering-service',
    medicine: '/medicine-delivery',
    doctor: '/doctor-consultation',
    ambulance: '/ambulance',
  };

  for (const [keyword, route] of Object.entries(keywordMap)) {
    if (lower.includes(keyword)) {
      return route;
    }
  }

  return null;
}
