import { generateText, parseJsonResponse } from '../../shared/clients/bedrock.client';
import { config } from '../../config';
import { logger } from '../../shared/utils/logger';
import type { VoiceStateType } from '../state';
import { LANGUAGE_NAMES } from './utils';

export async function confirmRespondNode(
  state: VoiceStateType
): Promise<Partial<VoiceStateType>> {
  const confirmed = state.confirmed || false;
  const detectedLanguage = state.detectedLanguage || 'en';
  const pendingIntent = state.pendingIntent;

  if (!pendingIntent) {
    return {
      cancellation: {
        speechResponse: 'Okay, cancelled.',
        language: 'en',
      },
    };
  }

  if (confirmed) {
    const category = pendingIntent.category || '';
    const subcategory = pendingIntent.subcategory || '';
    const target =
      category && subcategory
        ? `/categories/${category}/${subcategory}`
        : category
          ? `/categories/${category}`
          : '/';

    const langName = LANGUAGE_NAMES[detectedLanguage] || 'English';

    const prompt = `Generate a short speech response confirming an action for a voice assistant.

Action: ${pendingIntent.action}
Category: ${category} / ${subcategory}
Language: ${langName} (code: ${detectedLanguage})

Rules:
- Keep it very short (one sentence)
- Express that you're opening/starting the SPECIFIC action above
- ONLY reference the action/category above — do NOT invent or assume actions
- Examples of format (adapt to the ACTUAL action above):
  - English: "Opening [category] for you"
  - Hindi: "[category] खोल रहा हूं"

Respond with ONLY a JSON object:
{ "speechResponse": "the response in ${langName}" }`;

    try {
      const response = await generateText({
        prompt,
        modelId: config.bedrock.fastModelId,
      });
      const result = parseJsonResponse<{ speechResponse: string }>(response);

      return {
        action: {
          type: 'navigate',
          target,
          parameters: pendingIntent.entities || {},
          speechResponse: result?.speechResponse || '',
          language: detectedLanguage,
          priority: pendingIntent.action === 'ambulance' ? 'urgent' : 'normal',
          uiInstructions: { navigate: true },
        },
      };
    } catch (error) {
      logger.error('ConfirmRespond node failed (confirmed)', { error });
      return {
        action: {
          type: 'navigate',
          target,
          parameters: pendingIntent.entities || {},
          speechResponse: detectedLanguage === 'hi' ? 'खोल रहा हूं' : 'Opening for you',
          language: detectedLanguage,
          priority: pendingIntent.action === 'ambulance' ? 'urgent' : 'normal',
          uiInstructions: { navigate: true },
        },
      };
    }
  }

  // Denied
  const prompt = `Generate a short cancellation response for a voice assistant.

Language: ${detectedLanguage === 'hi' ? 'Hindi (Devanagari)' : detectedLanguage === 'en' ? 'English' : 'English'}

Rules:
- Keep it very short
- If English: "Okay, cancelled"
- If Hindi: "ठीक है, रद्द कर दिया"

Respond with ONLY a JSON object:
{ "speechResponse": "the cancellation response" }`;

  try {
    const response = await generateText({
      prompt,
      modelId: config.bedrock.fastModelId,
    });
    const result = parseJsonResponse<{ speechResponse: string }>(response);

    return {
      cancellation: {
        speechResponse: result?.speechResponse || 'Okay, cancelled.',
        language: detectedLanguage,
      },
    };
  } catch (error) {
    logger.error('ConfirmRespond node failed (denied)', { error });
    return {
      cancellation: {
        speechResponse: detectedLanguage === 'hi' ? 'ठीक है, रद्द कर दिया' : 'Okay, cancelled.',
        language: detectedLanguage,
      },
    };
  }
}
