import { generateText, parseJsonResponse } from '../../shared/clients/bedrock.client';
import { config } from '../../config';
import { getCategoriesForPrompt } from '../../services/category.service';
import { logger } from '../../shared/utils/logger';
import type { VoiceStateType } from '../state';
import { generateRequestId } from './utils';

export async function understandNode(
  state: VoiceStateType
): Promise<Partial<VoiceStateType>> {
  const requestId = generateRequestId();
  const text = state.text;
  const sttLanguage = state.sttLanguage || 'en';

  // Fetch dynamic categories (Redis cache → API → hardcoded fallback)
  const categoriesJson = await getCategoriesForPrompt();

  // Build conversation history context if this is a followup
  const historyContext = state.conversationHistory?.length
    ? `\nPrevious conversation:\n${state.conversationHistory.map((t) => `${t.role}: ${t.text}`).join('\n')}\n`
    : '';

  const narrowedContext = state.narrowedCategory
    ? `\nThe user has already been narrowed to category: "${state.narrowedCategory}". Focus classification within this category.\n`
    : '';

  const prompt = `You are a voice assistant for HeiBuddy app. Analyze the user's voice command.

The speech-to-text system detected the spoken language as: "${sttLanguage}"
The transcribed text is: "${text}"
${historyContext}${narrowedContext}
IMPORTANT: Speech-to-text often transcribes in the WRONG script.
- If STT detected "en" (English) but text is in Devanagari/Bengali/other script, the user SPOKE ENGLISH
- If STT detected "hi" (Hindi) and text is in Devanagari, user spoke Hindi
- Trust the STT language detection as a STRONG signal for the actual spoken language
- The script of the text may NOT match the spoken language

Your tasks:
1. Determine the TRUE spoken language (weight the STT hint "${sttLanguage}" heavily)
2. Understand the SEMANTIC MEANING of what the user wants (ignore script errors)
3. Map to the closest category and subcategory from the list below
4. Determine if the request is specific enough or needs clarification

Available service categories:
${categoriesJson}

Language decision rules:
- If sttLanguage is "en" → user spoke English, respond with detectedLanguage "en" (even if text is in Devanagari)
- If sttLanguage is "hi" and text has Hindi/Hinglish patterns → detectedLanguage "hi"
- If text is clearly in a regional script AND sttLanguage matches → use that language
- When in doubt, trust sttLanguage over the script of the text

Clarification rules:
- If the user clearly names a SPECIFIC subcategory (e.g., "book a cab", "order food") → needsClarification: false
- If the user names only a broad category (e.g., "health services", "I need travel help") → needsClarification: true, list matching subcategories
- If the command is very vague (e.g., "help me", "I need something") → needsClarification: true, list top-level categories
- If confidence < 0.7 and multiple subcategories could match → needsClarification: true

Respond with ONLY a JSON object (no markdown, no explanation):
{
    "detectedLanguage": "language code",
    "intent": {
        "action": "descriptive action name (e.g., book_cab, order_food, find_doctor)",
        "category": "category slug from the list",
        "subcategory": "subcategory slug from the list (empty string if unclear)",
        "confidence": 0.0 to 1.0,
        "entities": {}
    },
    "englishSummary": "Brief English summary of what user wants",
    "needsClarification": true or false,
    "narrowedCategory": "category slug if identified (even when subcategory is unclear)",
    "narrowedSubcategories": ["list", "of", "matching", "subcategory", "slugs"]
}

If you cannot understand at all, set confidence to 0 and needsClarification to true.`;

  try {
    const response = await generateText({
      prompt,
      modelId: config.bedrock.modelId,
    });
    const result = parseJsonResponse<{
      detectedLanguage: string;
      intent: {
        action: string;
        category: string;
        subcategory: string;
        confidence: number;
        entities: Record<string, unknown>;
      };
      englishSummary: string;
      needsClarification: boolean;
      narrowedCategory: string;
      narrowedSubcategories: string[];
    }>(response);

    if (!result) {
      return { requestId, error: 'Failed to parse intent response' };
    }

    logger.info('Understand node result', {
      text,
      sttLanguage,
      detectedLanguage: result.detectedLanguage,
      intent: result.intent?.action,
      needsClarification: result.needsClarification,
      narrowedCategory: result.narrowedCategory,
      narrowedSubcategories: result.narrowedSubcategories,
    });

    return {
      requestId,
      detectedLanguage: result.detectedLanguage || sttLanguage,
      intent: {
        action: result.intent?.action || 'unknown',
        category: result.intent?.category || '',
        subcategory: result.intent?.subcategory || '',
        confidence: result.intent?.confidence || 0.5,
        entities: result.intent?.entities || {},
      },
      englishSummary: result.englishSummary || '',
      needsClarification: result.needsClarification ?? false,
      narrowedCategory: result.narrowedCategory || result.intent?.category || '',
      narrowedSubcategories: result.narrowedSubcategories || [],
    };
  } catch (error) {
    logger.error('Understand node failed', { error, text });
    return {
      requestId,
      error: 'Failed to understand command',
    };
  }
}
