import { logger } from '../shared/utils/logger';

/**
 * Lambda handler: responds to consent revocation events.
 *
 * Triggered by: EventBridge rule on 'consent.revoked' events
 * Calls: Persona & Preference Engine (to invalidate tokens)
 *
 * When a user revokes consent for a specific scope, this handler
 * immediately invalidates affected persona tokens and stops
 * using revoked data (user story #67, #68).
 */
export const handler = async (event: {
  detail: {
    userId: string;
    scope: string;
    revokedAt: string;
  };
}) => {
  const { userId, scope } = event.detail;

  logger.info('Processing consent revocation', { userId, scope });

  try {
    // TODO: Call Persona Preference Engine to invalidate affected tokens
    // TODO: Clear any cached data for this user/scope in Redis
    // TODO: Record the revocation in ai-consent-records table

    logger.info('Consent revocation processed', { userId, scope });
  } catch (error) {
    logger.error('Consent revocation processing failed', {
      userId,
      scope,
      error: error instanceof Error ? error.message : String(error),
    });
    throw error;
  }
};
