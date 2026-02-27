import { logger } from '../shared/utils/logger';

/** Minimal SQS record shape for Lambda handler typing. */
interface SQSRecord {
  messageId: string;
  receiptHandle: string;
  body: string;
  attributes: Record<string, string>;
  messageAttributes: Record<string, unknown>;
  md5OfBody: string;
  eventSource: string;
  eventSourceARN: string;
  awsRegion: string;
}

interface SQSEvent {
  Records: SQSRecord[];
}

/**
 * Lambda handler: processes user feedback from SQS.
 *
 * Triggered by: SQS queue (ai-feedback)
 * Calls: Feedback Integration Engine → Learning & Feedback Engine
 *
 * This handler ingests ratings and reviews, updates the learning model,
 * and adjusts partner trust scores based on new feedback data.
 */
export const handler = async (event: SQSEvent): Promise<void> => {
  for (const record of event.Records) {
    try {
      const body = JSON.parse(record.body);

      logger.info('Processing feedback', {
        feedbackId: body.payload?.feedbackId,
        userId: body.payload?.userId,
      });

      // TODO: Instantiate and call Feedback Integration Engine
      // TODO: Chain to Learning & Feedback Engine
      // TODO: Optionally update Trust Score Engine

      logger.info('Feedback processed', {
        feedbackId: body.payload?.feedbackId,
      });
    } catch (error) {
      logger.error('Failed to process feedback record', {
        messageId: record.messageId,
        error: error instanceof Error ? error.message : String(error),
      });
      // Let the message go to DLQ by rethrowing
      throw error;
    }
  }
};
