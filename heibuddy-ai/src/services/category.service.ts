import { config } from '../config';
import { redisGet, redisSet } from '../shared/clients/redis.client';
import { CATEGORIES } from '../config/categories';
import { logger } from '../shared/utils/logger';

// ── Types ────────────────────────────────────────────────────────

export interface SubCategoryInfo {
  subCategoryId: string;
  subCategoryName: string;
  slug: string;
  riskLevel: string;
}

export interface CategoryInfo {
  categoryId: string;
  categoryName: string;
  slug: string;
  riskLevel: string;
  subcategories: SubCategoryInfo[];
}

export type CategoryMap = CategoryInfo[];

// ── Constants ────────────────────────────────────────────────────

const REDIS_KEY = 'categories:all';
const CACHE_TTL_SECONDS = 3600; // 1 hour

// ── Slug helper ──────────────────────────────────────────────────

function toSlug(name: string): string {
  return name
    .toLowerCase()
    .replace(/[&]/g, 'and')
    .replace(/[,]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

// ── Fetch from heibuddy-api ──────────────────────────────────────

async function fetchFromApi(): Promise<CategoryMap | null> {
  const baseUrl = config.api.heibuddyApiUrl;
  const url = `${baseUrl}/api/v1/internal/categories`;

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), config.api.apiTimeout);

    const res = await fetch(url, {
      headers: {
        'X-Internal-Key': config.api.internalServiceKey,
        'Content-Type': 'application/json',
      },
      signal: controller.signal,
    });
    clearTimeout(timeout);

    if (!res.ok) {
      logger.warn('Category API returned non-OK', { status: res.status, url });
      return null;
    }

    const body = await res.json() as {
      success: boolean;
      data: Array<{
        categoryId: string;
        categoryName: string;
        riskLevel: string;
        subcategories: Array<{
          subCategoryId: string;
          subCategoryName: string;
          riskLevel: string;
        }>;
      }>;
    };

    if (!body.success || !Array.isArray(body.data)) {
      logger.warn('Category API unexpected response shape', { body });
      return null;
    }

    const categories: CategoryMap = body.data.map((cat) => ({
      categoryId: cat.categoryId,
      categoryName: cat.categoryName,
      slug: toSlug(cat.categoryName),
      riskLevel: cat.riskLevel,
      subcategories: cat.subcategories.map((sub) => ({
        subCategoryId: sub.subCategoryId,
        subCategoryName: sub.subCategoryName,
        slug: toSlug(sub.subCategoryName),
        riskLevel: sub.riskLevel,
      })),
    }));

    logger.info('Fetched categories from API', {
      count: categories.length,
      totalSubs: categories.reduce((n, c) => n + c.subcategories.length, 0),
    });

    return categories;
  } catch (error) {
    logger.error('Failed to fetch categories from API', { error, url });
    return null;
  }
}

// ── Hardcoded fallback ───────────────────────────────────────────

function getHardcodedCategories(): CategoryMap {
  return Object.entries(CATEGORIES).map(([slug, cat]) => ({
    categoryId: slug,
    categoryName: cat.name,
    slug,
    riskLevel: 'low',
    subcategories: Object.entries(cat.subcategories).map(([subSlug, subName]) => ({
      subCategoryId: subSlug,
      subCategoryName: subName,
      slug: subSlug,
      riskLevel: 'low',
    })),
  }));
}

// ── Public API ────────────────────────────────────────────────────

/** Get all categories — Redis cache → API → hardcoded fallback */
export async function getCategories(): Promise<CategoryMap> {
  // 1. Try Redis cache
  const cached = await redisGet(REDIS_KEY);
  if (cached) {
    try {
      return JSON.parse(cached) as CategoryMap;
    } catch {
      logger.warn('Failed to parse cached categories');
    }
  }

  // 2. Try API
  const fromApi = await fetchFromApi();
  if (fromApi && fromApi.length > 0) {
    // Cache for next time
    await redisSet(REDIS_KEY, JSON.stringify(fromApi), CACHE_TTL_SECONDS);
    return fromApi;
  }

  // 3. Fallback to hardcoded
  logger.warn('Using hardcoded categories as fallback');
  const hardcoded = getHardcodedCategories();
  return hardcoded;
}

/**
 * Format categories for injection into LLM prompts.
 * Returns a structured JSON string the LLM can reference.
 */
export async function getCategoriesForPrompt(): Promise<string> {
  const categories = await getCategories();

  const forPrompt: Record<string, { name: string; subcategories: Record<string, string> }> = {};
  for (const cat of categories) {
    forPrompt[cat.slug] = {
      name: cat.categoryName,
      subcategories: Object.fromEntries(
        cat.subcategories.map((sub) => [sub.slug, sub.subCategoryName])
      ),
    };
  }

  return JSON.stringify(forPrompt, null, 2);
}

/**
 * Get subcategory details for a given category slug.
 * Used by the clarify node to build option chips.
 */
export async function getSubcategoriesForCategory(
  categorySlug: string
): Promise<SubCategoryInfo[]> {
  const categories = await getCategories();
  const cat = categories.find((c) => c.slug === categorySlug);
  return cat?.subcategories || [];
}

/** Pre-warm the category cache on startup */
export async function warmCategoryCache(): Promise<void> {
  try {
    const categories = await getCategories();
    logger.info('Category cache warmed', {
      categories: categories.length,
      subcategories: categories.reduce((n, c) => n + c.subcategories.length, 0),
    });
  } catch (error) {
    logger.warn('Category cache warm-up failed, will use fallback', { error });
  }
}
