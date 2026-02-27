import { config } from '../../config';
import { logger } from '../utils/logger';

/**
 * HTTP client for calling the HeiBuddy core API (heibuddy-api).
 *
 * Used by engine tools to fetch user profiles, orders, vendors, etc.
 * In EKS, the API is reachable via internal ClusterIP service name.
 */

interface ApiOptions {
  timeout?: number;
  token?: string;
  internalKey?: string;
}

function buildUrl(
  path: string,
  params?: Record<string, string>
): string {
  const base = config.api.heibuddyApiUrl;
  const url = new URL(path, base);
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      url.searchParams.append(key, value);
    });
  }
  return url.toString();
}

export async function apiGet<T>(
  path: string,
  params?: Record<string, string>,
  options?: ApiOptions
): Promise<T | null> {
  const url = buildUrl(path, params);
  const timeout = options?.timeout || config.api.apiTimeout;

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeout);

    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        ...(options?.token && { Authorization: `Bearer ${options.token}` }),
        ...(options?.internalKey && { 'x-internal-key': options.internalKey }),
      },
      signal: controller.signal,
    });

    clearTimeout(timer);

    if (!response.ok) {
      logger.warn('API GET failed', {
        path,
        status: response.status,
      });
      return null;
    }

    return (await response.json()) as T;
  } catch (error) {
    logger.warn('API GET error', {
      path,
      error: error instanceof Error ? error.message : String(error),
    });
    return null;
  }
}

export async function apiPost<T>(
  path: string,
  body: unknown,
  options?: ApiOptions
): Promise<T | null> {
  const url = buildUrl(path);
  const timeout = options?.timeout || config.api.apiTimeout;

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeout);

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(options?.token && { Authorization: `Bearer ${options.token}` }),
        ...(options?.internalKey && { 'x-internal-key': options.internalKey }),
      },
      body: JSON.stringify(body),
      signal: controller.signal,
    });

    clearTimeout(timer);

    if (!response.ok) {
      logger.warn('API POST failed', {
        path,
        status: response.status,
      });
      return null;
    }

    return (await response.json()) as T;
  } catch (error) {
    logger.warn('API POST error', {
      path,
      error: error instanceof Error ? error.message : String(error),
    });
    return null;
  }
}
