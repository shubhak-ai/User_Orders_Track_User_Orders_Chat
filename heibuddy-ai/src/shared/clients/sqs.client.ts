import {
  SQSClient,
  SendMessageCommand,
  type SendMessageCommandInput,
} from '@aws-sdk/client-sqs';
import { config } from '../../config';
import { logger } from '../utils/logger';

/** Singleton SQS client */
let sqsClient: SQSClient | null = null;

function getClient(): SQSClient {
  if (!sqsClient) {
    sqsClient = new SQSClient({ region: config.aws.region });
  }
  return sqsClient;
}

/**
 * Send a message to an SQS queue.
 *
 * Used by the API layer to dispatch async AI tasks (trust recalculation,
 * feedback processing, etc.) to Lambda workers.
 */
export async function sendMessage(params: {
  queueUrl: string;
  body: Record<string, unknown>;
  messageGroupId?: string;
  deduplicationId?: string;
}): Promise<void> {
  const input: SendMessageCommandInput = {
    QueueUrl: params.queueUrl,
    MessageBody: JSON.stringify(params.body),
    ...(params.messageGroupId && {
      MessageGroupId: params.messageGroupId,
    }),
    ...(params.deduplicationId && {
      MessageDeduplicationId: params.deduplicationId,
    }),
  };

  try {
    await getClient().send(new SendMessageCommand(input));
    logger.debug('SQS message sent', {
      queueUrl: params.queueUrl,
      bodyKeys: Object.keys(params.body),
    });
  } catch (error) {
    logger.error('Failed to send SQS message', {
      queueUrl: params.queueUrl,
      error: error instanceof Error ? error.message : String(error),
    });
    throw error;
  }
}

/** Convenience: send to the AI tasks queue */
export async function sendAITask(
  taskType: string,
  payload: Record<string, unknown>
): Promise<void> {
  if (!config.sqs.aiTasksQueueUrl) {
    logger.warn('SQS AI tasks queue URL not configured, skipping');
    return;
  }
  await sendMessage({
    queueUrl: config.sqs.aiTasksQueueUrl,
    body: { taskType, payload, timestamp: new Date().toISOString() },
  });
}

/** Convenience: send to the feedback queue */
export async function sendFeedback(
  payload: Record<string, unknown>
): Promise<void> {
  if (!config.sqs.aiFeedbackQueueUrl) {
    logger.warn('SQS feedback queue URL not configured, skipping');
    return;
  }
  await sendMessage({
    queueUrl: config.sqs.aiFeedbackQueueUrl,
    body: { ...payload, timestamp: new Date().toISOString() },
  });
}
