import { generateText, parseJsonResponse } from '../../shared/clients/bedrock.client';
import { config } from '../../config';
import { getSubcategoriesForCategory, getCategories } from '../../services/category.service';
import { logger } from '../../shared/utils/logger';
import type { VoiceStateType } from '../state';
import type { ClarifyOption, ConversationTurn } from '../../shared/types/voice.types';
import { LANGUAGE_NAMES } from './utils';

export async function clarifyNode(
  state: VoiceStateType
): Promise<Partial<VoiceStateType>> {
  const detectedLanguage = state.detectedLanguage || 'en';
  const narrowedCategory = state.narrowedCategory || '';
  const narrowedSubcategories = state.narrowedSubcategories || [];
  const conversationHistory = state.conversationHistory || [];
  const englishSummary = state.englishSummary || '';

  // Build options from narrowed subcategories or top-level categories
  let options: ClarifyOption[] = [];

  if (narrowedCategory && narrowedSubcategories.length > 0) {
    // We have a category — show its subcategories as options
    const subs = await getSubcategoriesForCategory(narrowedCategory);
    const subSet = new Set(narrowedSubcategories);
    options = subs
      .filter((s) => subSet.has(s.slug))
      .map((s) => ({ label: s.subCategoryName, value: s.slug }));

    // If filtering produced no results, show all subcategories for the category
    if (options.length === 0) {
      options = subs.map((s) => ({ label: s.subCategoryName, value: s.slug }));
    }
  } else {
    // No category identified — show top-level categories
    const categories = await getCategories();
    options = categories.map((c) => ({ label: c.categoryName, value: c.slug }));
  }

  // Generate a natural follow-up question via LLM
  const langName = LANGUAGE_NAMES[detectedLanguage] || 'English';
  const optionLabels = options.map((o) => o.label).join(', ');

  const prompt = `Generate a short, natural follow-up question for a voice assistant.

The user said something vague. We need to narrow down what they want.
${englishSummary ? `What we understood so far: ${englishSummary}` : 'We could not determine what the user wants.'}
${narrowedCategory ? `Category identified: ${narrowedCategory}` : 'No category identified yet.'}
Available options: ${optionLabels}

Language: ${langName} (code: ${detectedLanguage})

Rules:
- Keep it short (one sentence)
- Ask which specific service they need
- Mention the available options naturally (don't just list them)
- If a category is identified, ask about services within it
- If no category, ask what kind of service they need
- ONLY reference the options above — do NOT invent services

Respond with ONLY a JSON object:
{ "question": "the follow-up question in ${langName}" }`;

  let question = '';
  try {
    const response = await generateText({
      prompt,
      modelId: config.bedrock.fastModelId,
    });
    const result = parseJsonResponse<{ question: string }>(response);
    question = result?.question || '';
  } catch (error) {
    logger.error('Clarify node LLM failed', { error });
  }

  // Fallback question if LLM fails
  if (!question) {
    question = narrowedCategory
      ? detectedLanguage === 'hi'
        ? 'आपको कौन सी सेवा चाहिए?'
        : 'Which service would you like?'
      : detectedLanguage === 'hi'
        ? 'आप क्या करना चाहते हैं?'
        : 'What would you like to do?';
  }

  // Append to conversation history
  const updatedHistory: ConversationTurn[] = [
    ...conversationHistory,
    { role: 'assistant', text: question },
  ];

  logger.info('Clarify node result', {
    question: question.substring(0, 100),
    optionCount: options.length,
    narrowedCategory,
  });

  return {
    clarifyQuestion: question,
    clarifyOptions: options,
    conversationHistory: updatedHistory,
  };
}
