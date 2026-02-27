import { BaseEngine } from '../_base/base.engine';
import { ENGINE_NAMES } from '../../shared/constants/engine-names';
import type { EngineInput } from '../../shared/types/engine.types';
import { generateText, parseJsonResponse } from '../../shared/clients/bedrock.client';
import { logger } from '../../shared/utils/logger';

// ─── Types ─────────────────────────────────────────────────────

export type DetectedEmotion = 'calm' | 'stressed' | 'urgent' | 'frustrated' | 'neutral';
export type ResponseTone = 'empathetic' | 'professional' | 'casual' | 'urgent' | 'reassuring';

export interface EmotionToneInput {
  text: string;
  detectedLanguage: string;
  previousEmotionalState?: { detected: string; confidence: number };
}

export interface EmotionToneOutput {
  emotionalState: {
    detected: DetectedEmotion;
    confidence: number;
    signals: string[];
  };
  suggestedResponseTone: ResponseTone;
  rawResponse?: string;
}

// ─── Constants ─────────────────────────────────────────────────

const SYSTEM_PROMPT = `You are an emotion detection system for a voice assistant.

Analyze the user's message and detect their emotional state.

Possible emotions: calm, stressed, urgent, frustrated, neutral
Possible response tones: empathetic, professional, casual, urgent, reassuring

Tone mapping guide:
- calm → casual
- stressed → reassuring
- urgent → urgent
- frustrated → empathetic
- neutral → professional

Respond with ONLY a JSON object:
{
  "emotionalState": {
    "detected": "one of: calm, stressed, urgent, frustrated, neutral",
    "confidence": 0.0 to 1.0,
    "signals": ["list of text signals that indicate this emotion"]
  },
  "suggestedResponseTone": "one of: empathetic, professional, casual, urgent, reassuring"
}`;

const FALLBACK_OUTPUT: EmotionToneOutput = {
  emotionalState: {
    detected: 'neutral',
    confidence: 0.3,
    signals: [],
  },
  suggestedResponseTone: 'professional',
};

// ─── Engine ────────────────────────────────────────────────────

export class EmotionToneEngine extends BaseEngine<
  EmotionToneInput,
  EmotionToneOutput
> {
  readonly name = ENGINE_NAMES.EMOTION_TONE;
  readonly version = '1.0.0';

  protected async execute(
    input: EngineInput<EmotionToneInput>,
  ): Promise<EmotionToneOutput> {
    const { text, detectedLanguage, previousEmotionalState } = input.data;

    let prompt = `[Language: ${detectedLanguage}] "${text}"`;
    if (previousEmotionalState) {
      prompt += `\n[Previous emotional state: ${previousEmotionalState.detected} (confidence: ${previousEmotionalState.confidence})]`;
    }

    const rawText = await generateText({
      prompt,
      system: SYSTEM_PROMPT,
      maxTokens: 256,
    });

    const parsed = parseJsonResponse<EmotionToneOutput>(rawText);

    if (!parsed?.emotionalState) {
      logger.warn('Emotion detection parse failed, using fallback', {
        requestId: input.requestId,
        rawText: rawText.substring(0, 200),
      });
      return { ...FALLBACK_OUTPUT, rawResponse: rawText };
    }

    // Override to neutral if confidence is too low
    const confidence = parsed.emotionalState.confidence ?? 0.5;
    if (confidence < 0.5) {
      return {
        emotionalState: {
          detected: 'neutral',
          confidence,
          signals: parsed.emotionalState.signals || [],
        },
        suggestedResponseTone: 'professional',
        rawResponse: rawText,
      };
    }

    return {
      emotionalState: {
        detected: parsed.emotionalState.detected || 'neutral',
        confidence,
        signals: parsed.emotionalState.signals || [],
      },
      suggestedResponseTone: parsed.suggestedResponseTone || 'professional',
      rawResponse: rawText,
    };
  }
}

export default EmotionToneEngine;
