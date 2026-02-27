import { generateText, parseJsonResponse } from '../../shared/clients/bedrock.client';
import { config } from '../../config';
import { logger } from '../../shared/utils/logger';
import type { VoiceStateType } from '../state';
import { generateRequestId, localWakeWordCheck } from './utils';

export async function wakewordNode(
  state: VoiceStateType
): Promise<Partial<VoiceStateType>> {
  const requestId = generateRequestId();
  const text = state.text;

  // 1. Fast local check first
  const local = localWakeWordCheck(text);
  if (local.matched) {
    logger.info('Wake word detected locally', { text, command: local.command });
    return {
      requestId,
      isWakeword: true,
      wakewordCommand: local.command,
      detectedLanguage: 'en',
    };
  }

  // 2. No local match — call Bedrock Nova for phonetic/multi-script detection
  const prompt = `You are detecting wake words for a voice assistant called "HeiBuddy".

The wake word is "Hey Buddy" but it may be transcribed differently depending on the language/script:
- English: "hey buddy", "hi buddy", "hay buddy", "he buddy", "hei buddy"
- Hindi (Devanagari): "हे बडी", "हे बड्डी", "हाय बडी", "हे बारी"
- Bengali: "হে বাড়ি", "হেই বাডি", "সেই বাড়ি", "কেই বাড়ি", "হাই বাডি"
- Punjabi (Gurmukhi): "ਹੇ ਬੱਡੀ", "ਤੇ ਬੜੀ", "ਕਿ ਬੜੀ", "ਹੇ ਬੜੀ", "ਹਾਏ ਬੱਡੀ"
- Tamil: "ஹேய் பட்டி", "ஹாய் பட்டி", "சேரி buddy"
- Santali (Ol Chiki): "ᱦᱮᱸ ᱵᱟᱹᱲᱤᱡ", "ᱦᱮᱭ ᱵᱟᱹᱲᱤᱡ", "ᱦᱟᱭ ᱵᱟᱹᱲᱤ"
- Other phonetic variants in any Indic script

IMPORTANT: Speech-to-text often picks the WRONG script. The sound "hey buddy" may be transcribed as:
- Bengali "সেই বাড়ি" (sei bari) - sounds like "hey buddy"
- Punjabi "ਤੇ ਬੜੀ" (te bari) - sounds like "hey buddy"
- Punjabi "ਕਿ ਬੜੀ" (ki bari) - sounds like "hey buddy"
- Santali "ᱦᱮᱭ ᱵᱟᱹᱲᱤᱡ" - phonetically "hey barij"

User said: "${text}"

Determine if this SOUNDS LIKE "Hey Buddy" phonetically (ignore the script - focus on sound).

Respond with ONLY a JSON object:
{
    "isWakeword": true or false,
    "confidence": 0.0 to 1.0,
    "detectedLanguage": "language code (en, hi, bn, ta, pa, sat, etc.)",
    "command": "any text AFTER the wake word, or empty string if none"
}

Be VERY generous in matching - if phonetically similar to "Hey Buddy", "He Bari", "Hei Baddi", etc., it's a match.`;

  try {
    const response = await generateText({
      prompt,
      modelId: config.bedrock.fastModelId,
    });
    const result = parseJsonResponse<{
      isWakeword: boolean;
      confidence: number;
      detectedLanguage: string;
      command: string;
    }>(response);

    if (!result) {
      return { requestId, isWakeword: false, wakewordCommand: '', detectedLanguage: 'en' };
    }

    logger.info('Wake word Bedrock result', {
      text,
      isWakeword: result.isWakeword,
      confidence: result.confidence,
    });

    return {
      requestId,
      isWakeword: result.isWakeword || false,
      wakewordCommand: result.command || '',
      detectedLanguage: result.detectedLanguage || 'en',
    };
  } catch (error) {
    logger.error('Bedrock wakeword detection failed', { error, text });
    return {
      requestId,
      isWakeword: false,
      wakewordCommand: '',
      detectedLanguage: 'en',
    };
  }
}
