/**
 * Lambda worker handler exports.
 *
 * Each handler is deployed as a separate Lambda function.
 * They are triggered by SQS queues or EventBridge rules.
 *
 * Build: The CI pipeline bundles each handler into its own zip.
 * Deploy: Terraform creates the Lambda functions referencing these handlers.
 */

export { handler as processFeedbackHandler } from './process-feedback.handler';
export { handler as recalcTrustScoreHandler } from './recalc-trust-score.handler';
export { handler as consentRevokedHandler } from './consent-revoked.handler';
export { handler as detectAnomalyHandler } from './detect-anomaly.handler';
