import { apiGet } from '../shared/clients/api.client';
import { getCategories, type CategoryMap } from './category.service';
import { config } from '../config';
import { logger } from '../shared/utils/logger';

// ── Types ────────────────────────────────────────────────────────

export interface CheckServicesRequest {
  category?: string;   // Category slug (e.g., "mobility-travel")
  subcategory?: string; // Subcategory slug (e.g., "cab-booking")
  product?: string;     // Product name to search
}

export interface AvailableService {
  name: string;
  subcategory: string;
  vendorCount: number;
  avgRating: number;
}

export interface CheckServicesResponse {
  available: boolean;
  services: AvailableService[];
  message: string;
}

// Voice-search API response shape
interface VoiceSearchResult {
  EntityId: string;
  EntityName: string;
  VendorId: string;
  ProductName: string;
  CategoryName: string;
  SubCategoryName: string;
  VendorRating: number;
  ProductRating: number;
}

interface VoiceSearchApiResponse {
  success: boolean;
  data: VoiceSearchResult[];
}

// ── Helpers ──────────────────────────────────────────────────────

function getCurrentDayAndHour(): { day: string; hourTime: string } {
  const now = new Date();
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  return {
    day: days[now.getDay()],
    hourTime: String(now.getHours()),
  };
}

function toSlug(name: string): string {
  return name
    .toLowerCase()
    .replace(/[&]/g, 'and')
    .replace(/[,]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/**
 * Check if a category or subcategory is blocked.
 * Uses the cached category data from category.service.
 */
async function isBlocked(
  categories: CategoryMap,
  categorySlug?: string,
  subcategorySlug?: string
): Promise<boolean> {
  if (!categorySlug) return false;

  const cat = categories.find((c) => c.slug === categorySlug);
  if (!cat) return true; // Category not found = treat as blocked

  if (subcategorySlug) {
    const sub = cat.subcategories.find((s) => s.slug === subcategorySlug);
    if (!sub) return true; // Subcategory not found = treat as blocked
  }

  return false;
}

// ── Public API ────────────────────────────────────────────────────

/**
 * Check service availability for ElevenLabs webhook.
 *
 * 1. Validates category/subcategory aren't blocked (via cached category data)
 * 2. Calls heibuddy-api voice-search endpoint (filters by IsAvailable,
 *    IsProductServiceable, IsBlacklisted, etc.)
 * 3. Aggregates results by subcategory
 */
export async function checkServiceAvailability(
  req: CheckServicesRequest
): Promise<CheckServicesResponse> {
  const { category, subcategory, product } = req;

  // 1. Check blocked status via cached categories
  const categories = await getCategories();
  if (await isBlocked(categories, category, subcategory)) {
    const name = subcategory || category || 'service';
    return {
      available: false,
      services: [],
      message: `${name} is currently not available.`,
    };
  }

  // 2. Build query params for voice-search API
  const { day, hourTime } = getCurrentDayAndHour();
  const params: Record<string, string> = { day, hourTime };
  if (category) params.categories = category;
  if (subcategory) params.subCategories = subcategory;
  if (product) params.productNames = product;

  // 3. Call heibuddy-api internal voice-search (service-to-service, no Cognito needed)
  const result = await apiGet<VoiceSearchApiResponse>(
    '/api/v1/internal/vendors/products/voice-search',
    params,
    { internalKey: config.api.internalServiceKey }
  );

  if (!result || !result.success || !Array.isArray(result.data)) {
    logger.warn('Voice-search API returned no data', { category, subcategory, product });
    return {
      available: false,
      services: [],
      message: 'Unable to check service availability right now.',
    };
  }

  if (result.data.length === 0) {
    const name = subcategory || category || 'requested service';
    return {
      available: false,
      services: [],
      message: `No ${name.replace(/-/g, ' ')} services are available in your area right now.`,
    };
  }

  // 4. Aggregate by subcategory
  const bySubcategory = new Map<string, { name: string; vendors: Set<string>; ratings: number[] }>();

  for (const item of result.data) {
    const subSlug = toSlug(item.SubCategoryName);
    const existing = bySubcategory.get(subSlug);
    if (existing) {
      existing.vendors.add(item.VendorId);
      if (item.VendorRating) existing.ratings.push(item.VendorRating);
    } else {
      bySubcategory.set(subSlug, {
        name: item.SubCategoryName,
        vendors: new Set([item.VendorId]),
        ratings: item.VendorRating ? [item.VendorRating] : [],
      });
    }
  }

  const services: AvailableService[] = [];
  for (const [slug, data] of bySubcategory) {
    const avgRating = data.ratings.length > 0
      ? Math.round((data.ratings.reduce((a, b) => a + b, 0) / data.ratings.length) * 10) / 10
      : 0;
    services.push({
      name: data.name,
      subcategory: slug,
      vendorCount: data.vendors.size,
      avgRating,
    });
  }

  const serviceNames = services.map((s) => s.name).join(', ');
  return {
    available: true,
    services,
    message: `${services.length} service${services.length > 1 ? 's' : ''} available: ${serviceNames}`,
  };
}
