import { BaseEngine } from '../_base/base.engine';
import { ENGINE_NAMES } from '../../shared/constants/engine-names';
import type { EngineInput } from '../../shared/types/engine.types';
import { redisGet, redisSet } from '../../shared/clients/redis.client';
import { dynamoQuery } from '../../shared/clients/dynamo.client';
import { config } from '../../config';
import { logger } from '../../shared/utils/logger';
import { getTimeOfDay, getDayType } from '../../shared/utils/time';

// ─── Types ─────────────────────────────────────────────────────

export interface ContextAwarenessInput {
  userId: string;
  sessionId: string;
  detectedLanguage: string;
  text: string;
}

export interface SessionData {
  recentIntents: string[];
  languagePreference: string;
  conversationSummary: string;
  turnCount: number;
  sessionStartedAt: string;
  city?: string;
}

export interface ContextAwarenessOutput {
  requestContext: {
    locale: string;
    timezone?: string;
    city?: string;
    timeOfDay: string;
    dayType: string;
  };
  recentIntents: string[];
  conversationSummary: string;
  isColdStart: boolean;
  turnCount: number;
}

// ─── Constants ─────────────────────────────────────────────────

const SESSION_TTL = 1800; // 30 minutes

const LOCALE_MAP: Record<string, string> = {
  en: 'en-IN',
  hi: 'hi-IN',
  bn: 'bn-IN',
  ta: 'ta-IN',
  te: 'te-IN',
  kn: 'kn-IN',
  ml: 'ml-IN',
  pa: 'pa-IN',
  mr: 'mr-IN',
  gu: 'gu-IN',
};

// ─── Engine ────────────────────────────────────────────────────

export class ContextAwarenessEngine extends BaseEngine<
  ContextAwarenessInput,
  ContextAwarenessOutput
> {
  readonly name = ENGINE_NAMES.CONTEXT_AWARENESS;
  readonly version = '1.0.0';

  protected async execute(
    input: EngineInput<ContextAwarenessInput>,
  ): Promise<ContextAwarenessOutput> {
    const { userId, sessionId, detectedLanguage } = input.data;

    const timeOfDay = getTimeOfDay();
    const dayType = getDayType();
    const locale = LOCALE_MAP[detectedLanguage] || 'en-IN';

    // 1. Try Redis for active session
    const sessionKey = `session:${sessionId}`;
    const cached = await redisGet(sessionKey);

    if (cached) {
      try {
        const session: SessionData = JSON.parse(cached);
        session.turnCount += 1;

        // Refresh TTL
        await redisSet(sessionKey, JSON.stringify(session), SESSION_TTL);

        return {
          requestContext: {
            locale,
            timezone: 'Asia/Kolkata',
            city: session.city,
            timeOfDay,
            dayType,
          },
          recentIntents: session.recentIntents,
          conversationSummary: session.conversationSummary,
          isColdStart: false,
          turnCount: session.turnCount,
        };
      } catch (err) {
        logger.warn('Failed to parse cached session', { sessionId, error: err });
      }
    }

    // 2. Cold start — check DynamoDB for recent conversations
    let recentIntents: string[] = [];
    let conversationSummary = '';

    try {
      const queryResult = await dynamoQuery({
        TableName: config.dynamodb.conversationsTable,
        KeyConditionExpression: 'pk = :pk',
        ExpressionAttributeValues: { ':pk': userId },
        ScanIndexForward: false,
        Limit: 5,
      });

      if (queryResult.Items?.length) {
        recentIntents = queryResult.Items
          .map((item) => item.intent as string)
          .filter(Boolean);
        conversationSummary = `${queryResult.Items.length} recent conversations found`;
      }
    } catch (err) {
      logger.warn('DynamoDB query failed for context', { userId, error: err });
    }

    // 3. Create new session in Redis
    const newSession: SessionData = {
      recentIntents,
      languagePreference: detectedLanguage,
      conversationSummary,
      turnCount: 1,
      sessionStartedAt: new Date().toISOString(),
    };

    await redisSet(sessionKey, JSON.stringify(newSession), SESSION_TTL);

    return {
      requestContext: {
        locale,
        timezone: 'Asia/Kolkata',
        timeOfDay,
        dayType,
      },
      recentIntents,
      conversationSummary,
      isColdStart: true,
      turnCount: 1,
    };
  }
}

export default ContextAwarenessEngine;
