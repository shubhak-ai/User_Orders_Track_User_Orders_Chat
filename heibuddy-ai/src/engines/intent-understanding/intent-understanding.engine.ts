import { BaseEngine } from '../_base/base.engine';
import { ENGINE_NAMES } from '../../shared/constants/engine-names';
import type { EngineInput } from '../../shared/types/engine.types';
import { invokeConverse, parseJsonResponse } from '../../shared/clients/bedrock.client';
import { config } from '../../config';
import { logger } from '../../shared/utils/logger';

// ─── Types ─────────────────────────────────────────────────────

export interface IntentUnderstandingInput {
  text: string;
  detectedLanguage: string;
  recentIntents?: string[];
  contextHints?: {
    timeOfDay?: string;
    dayType?: string;
    city?: string;
    locale?: string;
  };
}

export interface IntentUnderstandingOutput {
  primaryIntent: {
    intentId: string;
    category: string;
    confidence: number;
    requiresToolUse: boolean;
    isEmergency: boolean;
    entities: Record<string, unknown>;
  };
  secondaryIntents: Array<{
    intentId: string;
    category: string;
    confidence: number;
    requiresToolUse: boolean;
    isEmergency: boolean;
    entities: Record<string, unknown>;
  }>;
  rawResponse?: string;
}

// ─── Constants ─────────────────────────────────────────────────

const SYSTEM_PROMPT = `You are an intent classification system for HeiBuddy, an Indian super-app.

Classify the user's message into ONE primary intent and optionally secondary intents.

Available categories:
- cab_booking: Booking cabs, autos, bike taxis
- food_delivery: Ordering food, restaurants
- recharge: Mobile recharge, DTH recharge
- bill_payment: Electricity, water, gas, broadband bills
- ekyc: Identity verification, KYC process
- document_upload: Uploading documents, certificates
- account_management: Profile settings, address, preferences
- payment_query: Transaction history, refunds, wallet balance
- support: Help, complaints, customer service
- greeting: Hello, hi, good morning
- farewell: Bye, goodbye, see you
- general_query: General questions, chit-chat
- emergency: Medical emergency, SOS, ambulance, police

For each intent, determine:
- intentId: descriptive snake_case (e.g., "cab_booking_request", "food_order_query")
- category: one of the categories above
- confidence: 0.0-1.0
- requiresToolUse: true if the intent needs to call an external API/service to fulfill
- isEmergency: true only for medical/safety emergencies
- entities: extracted entities like location, item, amount, etc.

Respond with ONLY a JSON object:
{
  "primaryIntent": { "intentId": "", "category": "", "confidence": 0.0, "requiresToolUse": false, "isEmergency": false, "entities": {} },
  "secondaryIntents": []
}`;

const FALLBACK_OUTPUT: IntentUnderstandingOutput = {
  primaryIntent: {
    intentId: 'unknown',
    category: 'general_query',
    confidence: 0.3,
    requiresToolUse: false,
    isEmergency: false,
    entities: {},
  },
  secondaryIntents: [],
};

// ─── Engine ────────────────────────────────────────────────────

export class IntentUnderstandingEngine extends BaseEngine<
  IntentUnderstandingInput,
  IntentUnderstandingOutput
> {
  readonly name = ENGINE_NAMES.INTENT_UNDERSTANDING;
  readonly version = '1.0.0';

  protected async execute(
    input: EngineInput<IntentUnderstandingInput>,
  ): Promise<IntentUnderstandingOutput> {
    const { text, detectedLanguage, recentIntents, contextHints } = input.data;

    let userMessage = `[Language: ${detectedLanguage}] ${text}`;
    if (recentIntents?.length) {
      userMessage += `\n[Recent intents: ${recentIntents.join(', ')}]`;
    }
    if (contextHints) {
      const hints = Object.entries(contextHints)
        .filter(([, v]) => v)
        .map(([k, v]) => `${k}=${v}`)
        .join(', ');
      if (hints) userMessage += `\n[Context: ${hints}]`;
    }

    const result = await invokeConverse({
      modelId: config.bedrock.modelId,
      system: SYSTEM_PROMPT,
      messages: [{ role: 'user', content: [{ text: userMessage }] }],
      temperature: 0.1,
      maxTokens: 512,
    });

    const rawText =
      result.content.find((b): b is { text: string } => 'text' in b)?.text || '';

    const parsed = parseJsonResponse<IntentUnderstandingOutput>(rawText);

    if (!parsed?.primaryIntent) {
      logger.warn('Intent classification parse failed, using fallback', {
        requestId: input.requestId,
        rawText: rawText.substring(0, 200),
      });
      return { ...FALLBACK_OUTPUT, rawResponse: rawText };
    }

    return {
      primaryIntent: {
        intentId: parsed.primaryIntent.intentId || 'unknown',
        category: parsed.primaryIntent.category || 'general_query',
        confidence: parsed.primaryIntent.confidence ?? 0.5,
        requiresToolUse: parsed.primaryIntent.requiresToolUse || false,
        isEmergency: parsed.primaryIntent.isEmergency || false,
        entities: parsed.primaryIntent.entities || {},
      },
      secondaryIntents: (parsed.secondaryIntents || []).map((si) => ({
        intentId: si.intentId || 'unknown',
        category: si.category || 'general_query',
        confidence: si.confidence ?? 0.3,
        requiresToolUse: si.requiresToolUse || false,
        isEmergency: si.isEmergency || false,
        entities: si.entities || {},
      })),
      rawResponse: rawText,
    };
  }
}

export default IntentUnderstandingEngine;
