import { generateText, parseJsonResponse } from '../../shared/clients/bedrock.client';
import { config } from '../../config';
import { logger } from '../../shared/utils/logger';
import type { VoiceStateType } from '../state';
import { generateRequestId } from './utils';

export async function confirmYesNoNode(
  state: VoiceStateType
): Promise<Partial<VoiceStateType>> {
  const requestId = generateRequestId();
  const text = state.text;
  const sttLanguage = state.sttLanguage || 'en';
  const pendingIntent = state.pendingIntent;
  const intentJson = JSON.stringify(pendingIntent, null, 2);

  const prompt = `You are a voice assistant. The user was asked to confirm an action and responded.

Previous intent that needs confirmation:
${intentJson}

The speech-to-text system detected the spoken language as: "${sttLanguage}"
User's response: "${text}"

IMPORTANT: The text may be in a DIFFERENT script than what the user spoke.
- If STT detected "en" but text is in Devanagari, user said English yes/no
- Trust the STT language hint as the primary signal

Determine if the user confirmed (yes) or denied (no) the action.

Common confirmations: yes, yeah, ok, sure, correct, haan, हां, जी, ठीक है, சரி, ശരി, అవును, ہاں, etc.
Common denials: no, nope, cancel, wrong, nahi, नहीं, ना, இல்லை, വേണ്ട, కాదు, نہیں, etc.

Respond with ONLY a JSON object:
{
    "confirmed": true or false,
    "confidence": 0.0 to 1.0,
    "detectedLanguage": "use '${sttLanguage}' unless you have strong reason to override"
}

If unclear: confidence < 0.5, confirmed: false.`;

  try {
    const response = await generateText({
      prompt,
      modelId: config.bedrock.modelId,
    });
    const result = parseJsonResponse<{
      confirmed: boolean;
      confidence: number;
      detectedLanguage: string;
    }>(response);

    if (!result) {
      return { requestId, confirmed: false, detectedLanguage: sttLanguage };
    }

    logger.info('ConfirmYesNo node result', {
      text,
      sttLanguage,
      confirmed: result.confirmed,
      confidence: result.confidence,
    });

    const confirmed = result.confidence >= 0.5 ? (result.confirmed || false) : false;

    return {
      requestId,
      confirmed,
      detectedLanguage: result.detectedLanguage || sttLanguage,
    };
  } catch (error) {
    logger.error('ConfirmYesNo node failed', { error, text });
    return {
      requestId,
      confirmed: false,
      detectedLanguage: sttLanguage,
    };
  }
}
