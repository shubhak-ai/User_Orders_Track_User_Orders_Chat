/**
 * AWS Cognito Configuration
 *
 * No auth key/API key is needed for Cognito User Pool signUp/confirmSignUp —
 * only User Pool ID, Client ID, and Region (public values).
 *
 * Values from .env (EXPO_PUBLIC_*) or fallbacks below (same pool as heibuddy-web-main).
 */

const DEFAULT_USER_POOL_ID = 'ap-south-1_IhM6yAiXi';
const DEFAULT_CLIENT_ID = '8apbvs9i4me3bvmlrdt0uu9j7';
const DEFAULT_REGION = 'ap-south-1';

export const awsConfig = {
  userPoolId:
    (typeof process !== 'undefined' && process.env?.EXPO_PUBLIC_AWS_USER_POOL_ID) ||
    DEFAULT_USER_POOL_ID,
  clientId:
    (typeof process !== 'undefined' && process.env?.EXPO_PUBLIC_AWS_CLIENT_ID) ||
    DEFAULT_CLIENT_ID,
  region:
    (typeof process !== 'undefined' && process.env?.EXPO_PUBLIC_AWS_REGION) ||
    DEFAULT_REGION,
  identityPoolId:
    (typeof process !== 'undefined' && process.env?.EXPO_PUBLIC_AWS_IDENTITY_POOL_ID) || '',
};

// Validate configuration
export const validateConfig = () => {
  if (!awsConfig.userPoolId) {
    throw new Error('AWS_USER_POOL_ID is not configured');
  }
  if (!awsConfig.clientId) {
    throw new Error('AWS_CLIENT_ID is not configured');
  }
  if (!awsConfig.region) {
    throw new Error('AWS_REGION is not configured');
  }
};
