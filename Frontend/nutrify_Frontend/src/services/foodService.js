import { apiRequest } from './apiClient';

const CACHE_TTL_MS = 2 * 60 * 1000;
let cachedFoods = null;
let cacheTimestamp = 0;
let inFlightPromise = null;

export function getCachedFoods() {
  if (cachedFoods && Date.now() - cacheTimestamp < CACHE_TTL_MS) {
    return cachedFoods;
  }
  return null;
}

export function invalidateFoodsCache() {
  cachedFoods = null;
  cacheTimestamp = 0;
}

/**
 * GET /foods
 * Returns all food documents in the database, using a short-lived in-memory
 * cache and request deduplication so repeated navigation is instantaneous.
 */
export async function getAllFoods({ forceRefresh = false } = {}) {
  const now = Date.now();
  if (!forceRefresh && cachedFoods && now - cacheTimestamp < CACHE_TTL_MS) {
    return cachedFoods;
  }

  if (!forceRefresh && inFlightPromise) {
    return inFlightPromise;
  }

  inFlightPromise = apiRequest('/api/foods/foods', { method: 'GET' })
    .then((data) => {
      const list = Array.isArray(data) ? data : [];
      cachedFoods = list;
      cacheTimestamp = Date.now();
      return list;
    })
    .finally(() => {
      inFlightPromise = null;
    });

  return inFlightPromise;
}

/**
 * GET /foods/:name
 * Searches foods by name (case-insensitive regex on backend).
 */
export async function searchFoodsByName(name) {
  const trimmed = name.trim();
  if (!trimmed) {
    return getAllFoods();
  }
  const encoded = encodeURIComponent(trimmed);
  const data = await apiRequest(`/api/foods/foods/${encoded}`, { method: 'GET' });
  return Array.isArray(data) ? data : [];
}

/**
 * POST /add_food (Admin only)
 * Creates a new food document matching foodSchema.js.
 */
export async function addFood(foodPayload) {
  const data = await apiRequest('/api/foods/add_food', {
    method: 'POST',
    body: foodPayload,
  });

  invalidateFoodsCache();

  return {
    message:
      typeof data === 'string' ? data : data?.message || 'Food created',
  };
}
