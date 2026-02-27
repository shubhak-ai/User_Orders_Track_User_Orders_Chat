import {
  BedrockRuntimeClient,
  ConverseCommand,
  type Message,
  type ToolConfiguration,
  type ContentBlock,
} from '@aws-sdk/client-bedrock-runtime';
import { config } from '../../config';
import { logger } from '../utils/logger';
import { withRetry } from '../utils/retry';

/** Singleton Bedrock client */
let client: BedrockRuntimeClient | null = null;

function getClient(): BedrockRuntimeClient {
  if (!client) {
    client = new BedrockRuntimeClient({ region: config.aws.region });
  }
  return client;
}

/**
 * Invoke a Bedrock model using the Converse API.
 *
 * This is the primary LLM call used by engines for:
 * - Intent classification (Haiku / Nova Micro)
 * - Agent reasoning with tools (Sonnet)
 * - Response generation (Haiku)
 */
export async function invokeConverse(params: {
  modelId?: string;
  system?: string;
  messages: Message[];
  tools?: ToolConfiguration;
  maxTokens?: number;
  temperature?: number;
}): Promise<{
  content: ContentBlock[];
  stopReason: string;
  usage: { inputTokens: number; outputTokens: number };
}> {
  const modelId = params.modelId || config.bedrock.modelId;

  return withRetry(
    async () => {
      const command = new ConverseCommand({
        modelId,
        system: params.system
          ? [{ text: params.system }]
          : undefined,
        messages: params.messages,
        toolConfig: params.tools,
        inferenceConfig: {
          maxTokens: params.maxTokens || 2048,
          temperature: params.temperature ?? 0.3,
        },
      });

      const response = await getClient().send(command);

      return {
        content: response.output?.message?.content || [],
        stopReason: response.stopReason || 'end_turn',
        usage: {
          inputTokens: response.usage?.inputTokens || 0,
          outputTokens: response.usage?.outputTokens || 0,
        },
      };
    },
    `bedrock:${modelId}`,
    { maxRetries: 2 }
  );
}

/**
 * Quick text generation (no tools). Used by classification engines.
 */
export async function generateText(params: {
  prompt: string;
  system?: string;
  modelId?: string;
  maxTokens?: number;
}): Promise<string> {
  const result = await invokeConverse({
    modelId: params.modelId || config.bedrock.fastModelId,
    system: params.system,
    messages: [{ role: 'user', content: [{ text: params.prompt }] }],
    maxTokens: params.maxTokens || 512,
  });

  const textBlock = result.content.find(
    (block): block is { text: string } => 'text' in block
  );

  return textBlock?.text || '';
}

/**
 * Parse JSON from a model response, stripping markdown fences.
 */
export function parseJsonResponse<T>(text: string): T | null {
  try {
    // Strip markdown code fences if present
    const cleaned = text
      .replace(/```json\s*/gi, '')
      .replace(/```\s*/g, '')
      .trim();
    return JSON.parse(cleaned) as T;
  } catch (error) {
    logger.warn('Failed to parse JSON from model response', {
      error: error instanceof Error ? error.message : String(error),
      textPreview: text.substring(0, 200),
    });
    return null;
  }
}
