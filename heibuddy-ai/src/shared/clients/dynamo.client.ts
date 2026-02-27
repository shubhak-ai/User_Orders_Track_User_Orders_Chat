import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import {
  DynamoDBDocumentClient,
  GetCommand,
  PutCommand,
  QueryCommand,
  UpdateCommand,
  type GetCommandInput,
  type PutCommandInput,
  type QueryCommandInput,
  type UpdateCommandInput,
} from '@aws-sdk/lib-dynamodb';
import { config } from '../../config';

/** Singleton DynamoDB document client */
let docClient: DynamoDBDocumentClient | null = null;

export function getDynamoClient(): DynamoDBDocumentClient {
  if (!docClient) {
    const baseClient = new DynamoDBClient({
      region: config.aws.region,
      ...(config.server.nodeEnv === 'development' &&
      process.env.DYNAMODB_ENDPOINT
        ? { endpoint: process.env.DYNAMODB_ENDPOINT }
        : {}),
    });
    docClient = DynamoDBDocumentClient.from(baseClient, {
      marshallOptions: { removeUndefinedValues: true },
    });
  }
  return docClient;
}

/** Typed wrappers for common DynamoDB operations */

export async function dynamoGet(params: GetCommandInput) {
  return getDynamoClient().send(new GetCommand(params));
}

export async function dynamoPut(params: PutCommandInput) {
  return getDynamoClient().send(new PutCommand(params));
}

export async function dynamoQuery(params: QueryCommandInput) {
  return getDynamoClient().send(new QueryCommand(params));
}

export async function dynamoUpdate(params: UpdateCommandInput) {
  return getDynamoClient().send(new UpdateCommand(params));
}
