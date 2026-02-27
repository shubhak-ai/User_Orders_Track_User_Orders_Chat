import { generateText, parseJsonResponse } from '../../shared/clients/bedrock.client';
import { config } from '../../config';
import { TTS_SUPPORTED_LANGUAGES } from '../../config/categories';
import { logger } from '../../shared/utils/logger';
import type { VoiceStateType } from '../state';
import { LANGUAGE_NAMES } from './utils';

export async function respondNode(
  state: VoiceStateType
): Promise<Partial<VoiceStateType>> {
  const detectedLanguage = state.detectedLanguage || 'en';
  const intent = state.intent;
  const englishSummary = state.englishSummary || '';

  if (!intent || state.error) {
    return {};
  }

  const langName = LANGUAGE_NAMES[detectedLanguage] || 'English';

  const prompt = `Generate a short, natural confirmation question for a voice assistant.

Action: ${intent.action}
Category: ${intent.category} / ${intent.subcategory}
English summary: ${englishSummary}
Respond in: ${langName} (language code: ${detectedLanguage})

Rules:
- Keep it short (one sentence)
- Make it a yes/no question that accurately describes what the user asked for
- ONLY reference the action/category above — do NOT invent actions the user didn't ask for
- Examples of format (adapt to the ACTUAL action above):
  - English: "Would you like to [action described in summary]?"
  - Hindi: "क्या आप [action] करना चाहते हैं?"
- If the summary is vague or empty, ask: "Could you please repeat your request?"

Respond with ONLY a JSON object:
{ "text": "the confirmation question in ${langName}" }`;

  try {
    const response = await generateText({
      prompt,
      modelId: config.bedrock.fastModelId,
    });
    const result = parseJsonResponse<{ text: string }>(response);

    const ttsSupported = TTS_SUPPORTED_LANGUAGES.includes(detectedLanguage);

    logger.info('Respond node result', {
      detectedLanguage,
      confirmationText: result?.text?.substring(0, 80),
    });

    return {
      confirmation: {
        text: result?.text || 'Could you please repeat that?',
        language: detectedLanguage,
        ttsSupported,
      },
    };
  } catch (error) {
    logger.error('Respond node failed', { error });
    const ttsSupported = TTS_SUPPORTED_LANGUAGES.includes(detectedLanguage);
    return {
      confirmation: {
        text: detectedLanguage === 'hi'
          ? 'क्या आप यह करना चाहते हैं?'
          : 'Would you like to proceed?',
        language: detectedLanguage,
        ttsSupported,
      },
    };
  }
}
