import type { Request, Response, NextFunction } from 'express';
import { CognitoJwtVerifier } from 'aws-jwt-verify';
import { config } from '../config';
import { logger } from '../shared/utils/logger';

/** Verified token payload attached to the request */
export interface AuthPayload {
  sub: string;
  email?: string;
  'cognito:groups'?: string[];
  token_use: string;
}

// Lazy-initialised verifiers (one per Cognito pool)
let userVerifier: ReturnType<typeof CognitoJwtVerifier.create> | null = null;
let partnerVerifier: ReturnType<typeof CognitoJwtVerifier.create> | null = null;

function getUserVerifier() {
  if (!userVerifier) {
    userVerifier = CognitoJwtVerifier.create({
      userPoolId: config.cognito.userPoolId,
      tokenUse: 'access',
      clientId: config.cognito.clientId,
    });
  }
  return userVerifier;
}

function getPartnerVerifier() {
  if (!partnerVerifier) {
    partnerVerifier = CognitoJwtVerifier.create({
      userPoolId: config.cognitoPartner.userPoolId,
      tokenUse: 'access',
      clientId: config.cognitoPartner.clientId,
    });
  }
  return partnerVerifier;
}

/**
 * Standalone token verification — used by WebSocket auth and middleware.
 * Tries the user pool first, then the partner pool.
 */
export async function verifyToken(token: string): Promise<AuthPayload> {
  try {
    const payload = await getUserVerifier().verify(token);
    return payload as unknown as AuthPayload;
  } catch {
    try {
      const payload = await getPartnerVerifier().verify(token);
      return payload as unknown as AuthPayload;
    } catch (err) {
      throw new Error('Invalid or expired token');
    }
  }
}

/**
 * Express middleware that verifies Cognito JWT tokens.
 * Tries the user pool first, then the partner pool.
 * Attaches the verified payload to `req.auth`.
 */
export async function authMiddleware(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  const authHeader = req.headers.authorization;

  if (!authHeader?.startsWith('Bearer ')) {
    res.status(401).json({ error: { code: 'UNAUTHORIZED', message: 'Missing token' } });
    return;
  }

  const token = authHeader.slice(7);

  try {
    const payload = await verifyToken(token);
    (req as Request & { auth: AuthPayload }).auth = payload;
    next();
  } catch (err) {
    logger.warn('JWT verification failed for both pools', {
      error: err instanceof Error ? err.message : String(err),
    });
    res.status(401).json({ error: { code: 'UNAUTHORIZED', message: 'Invalid token' } });
  }
}

/** Optional auth — attaches payload if present, continues if not */
export async function optionalAuthMiddleware(
  req: Request,
  _res: Response,
  next: NextFunction
): Promise<void> {
  const authHeader = req.headers.authorization;

  if (!authHeader?.startsWith('Bearer ')) {
    next();
    return;
  }

  const token = authHeader.slice(7);

  try {
    const payload = await verifyToken(token);
    (req as Request & { auth: AuthPayload }).auth = payload;
  } catch {
    // Token present but invalid — continue without auth
  }

  next();
}
