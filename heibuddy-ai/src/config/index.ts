import dotenv from 'dotenv';

dotenv.config();

export const config = {
  server: {
    port: parseInt(process.env.PORT || '3002', 10),
    nodeEnv: process.env.NODE_ENV || 'development',
  },
  aws: {
    region: process.env.AWS_REGION || 'ap-south-1',
  },
  bedrock: {
    modelId:
      process.env.BEDROCK_MODEL_ID ||
      'anthropic.claude-3-5-haiku-20241022-v1:0',
    fastModelId:
      process.env.BEDROCK_FAST_MODEL_ID || 'apac.amazon.nova-micro-v1:0',
    agentModelId:
      process.env.BEDROCK_AGENT_MODEL_ID ||
      'anthropic.claude-3-5-sonnet-20241022-v2:0',
  },
  dynamodb: {
    conversationsTable:
      process.env.DYNAMODB_CONVERSATIONS_TABLE ||
      'heibuddy-voice-conversations',
    personaTable:
      process.env.DYNAMODB_PERSONA_TABLE || 'ai-persona-tokens',
    consentTable:
      process.env.DYNAMODB_CONSENT_TABLE || 'ai-consent-records',
    trustTable:
      process.env.DYNAMODB_TRUST_TABLE || 'ai-trust-scores',
    engineStateTable:
      process.env.DYNAMODB_ENGINE_STATE_TABLE || 'ai-engine-state',
  },
  redis: {
    host: process.env.REDIS_HOST || 'localhost',
    port: parseInt(process.env.REDIS_PORT || '6379', 10),
    password: process.env.REDIS_PASSWORD || undefined,
    keyPrefix: process.env.REDIS_KEY_PREFIX || 'ai:',
  },
  cognito: {
    userPoolId:
      process.env.COGNITO_USER_POOL_ID || 'ap-south-1_1P95AOq4e',
    clientId:
      process.env.COGNITO_CLIENT_ID || '5n6h098nqefsunj9iep9bq4t7o',
    region: process.env.COGNITO_REGION || 'ap-south-1',
  },
  cognitoPartner: {
    userPoolId:
      process.env.COGNITO_PARTNER_USER_POOL_ID || 'ap-south-1_ikCGK99ot',
    clientId:
      process.env.COGNITO_PARTNER_CLIENT_ID || '713bnq5gab3g3s8k87gadkfrdr',
    region: process.env.COGNITO_PARTNER_REGION || 'ap-south-1',
  },
  api: {
    heibuddyApiUrl:
      process.env.HEIBUDDY_API_URL || 'http://heibuddy-api:3001',
    apiTimeout: parseInt(process.env.API_TIMEOUT || '5000', 10),
    internalServiceKey:
      process.env.INTERNAL_SERVICE_KEY || 'heibuddy-internal-dev',
  },
  sqs: {
    aiTasksQueueUrl: process.env.SQS_AI_TASKS_QUEUE_URL || '',
    aiFeedbackQueueUrl: process.env.SQS_AI_FEEDBACK_QUEUE_URL || '',
  },
  eventbridge: {
    busName: process.env.EVENTBRIDGE_BUS_NAME || 'heibuddy-ai-events',
  },
  elevenlabs: {
    secretName: process.env.ELEVENLABS_SECRET_NAME || 'ElevenLabAPIKey',
    apiKey: process.env.ELEVENLABS_API_KEY || '',
  },
};

export type Config = typeof config;
