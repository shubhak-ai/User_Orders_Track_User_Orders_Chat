import { generateText, parseJsonResponse } from '../../shared/clients/bedrock.client';
import { config } from '../../config';
import { getCategoriesForPrompt, getSubcategoriesForCategory } from '../../services/category.service';
import { logger } from '../../shared/utils/logger';
import type { VoiceStateType } from '../state';
import type { ConversationTurn } from '../../shared/types/voice.types';
import { generateRequestId } from './utils';

/**
 * Process a followup response from the user.
 * If the user tapped an option (selectedOption), resolve directly.
 * If the user spoke, use LLM with conversation context to classify.
 */
export async function followupUnderstandNode(
  state: VoiceStateType
): Promise<Partial<VoiceStateType>> {
  const requestId = generateRequestId();
  const text = state.text;
  const selectedOption = state.selectedOption;
  const narrowedCategory = state.narrowedCategory || '';
  const narrowedSubcategories = state.narrowedSubcategories || [];
  const conversationHistory = state.conversationHistory || [];
  const sttLanguage = state.sttLanguage || 'en';

  // Append user's response to conversation history
  const updatedHistory: ConversationTurn[] = [
    ...conversationHistory,
    { role: 'user', text: selectedOption || text },
  ];

  // ── Fast path: user tapped an option ─────────────────────────
  if (selectedOption) {
    // Check if it's a category slug (user picked a top-level category)
    const categories = await getCategoriesForPrompt();
    const categoriesObj = JSON.parse(categories) as Record<string, { name: string; subcategories: Record<string, string> }>;

    if (categoriesObj[selectedOption]) {
      // User selected a category — need to narrow further to subcategory
      const subSlugs = Object.keys(categoriesObj[selectedOption].subcategories);
      logger.info('Followup: user selected category, need subcategory', {
        selectedOption,
        subCount: subSlugs.length,
      });
      return {
        requestId,
        detectedLanguage: sttLanguage,
        needsClarification: true,
        narrowedCategory: selectedOption,
        narrowedSubcategories: subSlugs,
        conversationHistory: updatedHistory,
        englishSummary: `User selected ${categoriesObj[selectedOption].name}`,
      };
    }

    // It's a subcategory slug — resolve directly
    const category = narrowedCategory || findCategoryForSubcategory(categoriesObj, selectedOption);
    const subName = category
      ? categoriesObj[category]?.subcategories[selectedOption] || selectedOption
      : selectedOption;

    logger.info('Followup: user tapped subcategory option', {
      selectedOption,
      category,
      subName,
    });

    return {
      requestId,
      detectedLanguage: sttLanguage,
      intent: {
        action: `navigate_${selectedOption}`,
        category,
        subcategory: selectedOption,
        confidence: 1.0,
        entities: {},
      },
      englishSummary: `User wants ${subName}`,
      needsClarification: false,
      narrowedCategory: category,
      narrowedSubcategories: [],
      conversationHistory: updatedHistory,
    };
  }

  // ── Spoken response: use LLM with context ─────────────────────
  const categoriesJson = await getCategoriesForPrompt();

  const historyStr = updatedHistory
    .map((t) => `${t.role}: ${t.text}`)
    .join('\n');

  const narrowedContext = narrowedCategory
    ? `The conversation has already narrowed to category: "${narrowedCategory}". Available subcategories: ${narrowedSubcategories.join(', ')}.`
    : '';

  const prompt = `You are a voice assistant for HeiBuddy app. The user is responding to a follow-up question.

Conversation so far:
${historyStr}

${narrowedContext}

Available service categories:
${categoriesJson}

Analyze the user's latest response: "${text}"

Tasks:
1. Determine if the user's response identifies a specific subcategory
2. If yes, set needsClarification to false with the matched subcategory
3. If still vague, set needsClarification to true with narrowed options

Respond with ONLY a JSON object:
{
    "detectedLanguage": "language code",
    "intent": {
        "action": "descriptive action name",
        "category": "category slug",
        "subcategory": "subcategory slug (empty if unclear)",
        "confidence": 0.0 to 1.0,
        "entities": {}
    },
    "englishSummary": "Updated summary",
    "needsClarification": true or false,
    "narrowedCategory": "category slug",
    "narrowedSubcategories": ["remaining", "subcategory", "slugs"]
}`;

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
      return { requestId, error: 'Failed to parse followup response' };
    }

    logger.info('FollowupUnderstand node result', {
      text,
      needsClarification: result.needsClarification,
      intent: result.intent?.action,
      narrowedCategory: result.narrowedCategory,
    });

    return {
      requestId,
      detectedLanguage: result.detectedLanguage || sttLanguage,
      intent: {
        action: result.intent?.action || 'unknown',
        category: result.intent?.category || narrowedCategory,
        subcategory: result.intent?.subcategory || '',
        confidence: result.intent?.confidence || 0.5,
        entities: result.intent?.entities || {},
      },
      englishSummary: result.englishSummary || '',
      needsClarification: result.needsClarification ?? false,
      narrowedCategory: result.narrowedCategory || narrowedCategory,
      narrowedSubcategories: result.narrowedSubcategories || [],
      conversationHistory: updatedHistory,
    };
  } catch (error) {
    logger.error('FollowupUnderstand node failed', { error, text });
    return {
      requestId,
      error: 'Failed to understand followup',
      conversationHistory: updatedHistory,
    };
  }
}

/** Find which category a subcategory slug belongs to */
function findCategoryForSubcategory(
  categories: Record<string, { name: string; subcategories: Record<string, string> }>,
  subSlug: string
): string {
  for (const [catSlug, cat] of Object.entries(categories)) {
    if (subSlug in cat.subcategories) {
      return catSlug;
    }
  }
  return '';
}
