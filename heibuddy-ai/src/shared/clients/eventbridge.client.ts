import {
  EventBridgeClient,
  PutEventsCommand,
} from '@aws-sdk/client-eventbridge';
import { config } from '../../config';
import { logger } from '../utils/logger';
import type { AIEvent } from '../types/event.types';

/** Singleton EventBridge client */
let ebClient: EventBridgeClient | null = null;

function getClient(): EventBridgeClient {
  if (!ebClient) {
    ebClient = new EventBridgeClient({ region: config.aws.region });
  }
  return ebClient;
}

/**
 * Publish an event to the HeiBuddy AI event bus.
 *
 * Events are consumed by EventBridge rules that route to Lambda workers.
 * This is the primary mechanism for cross-engine async communication.
 */
export async function publishEvent(event: AIEvent): Promise<void> {
  if (!config.eventbridge.busName) {
    logger.warn('EventBridge bus name not configured, skipping event', {
      detailType: event.detailType,
    });
    return;
  }

  try {
    await getClient().send(
      new PutEventsCommand({
        Entries: [
          {
            EventBusName: config.eventbridge.busName,
            Source: event.source,
            DetailType: event.detailType,
            Detail: JSON.stringify(event.detail),
          },
        ],
      })
    );

    logger.debug('EventBridge event published', {
      source: event.source,
      detailType: event.detailType,
    });
  } catch (error) {
    logger.error('Failed to publish EventBridge event', {
      detailType: event.detailType,
      error: error instanceof Error ? error.message : String(error),
    });
    // Don't throw — event publishing should not break the main flow
  }
}
