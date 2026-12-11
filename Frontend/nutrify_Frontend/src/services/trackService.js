import { apiRequest } from './apiClient';

/**
 * Formats an ISO date string (YYYY-MM-DD) or Date object into the exact
 * `D/M/YYYY` string format expected by backend `GET /mytracks/:id/:date`
 * (`user_date.getDate() + "/" + (user_date.getMonth() + 1) + "/" + user_date.getFullYear()`).
 */
export function formatDateForTrackRecord(inputDate) {
  const dateObj = inputDate ? new Date(inputDate) : new Date();
  return `${dateObj.getDate()}/${dateObj.getMonth() + 1}/${dateObj.getFullYear()}`;
}

/**
 * Returns today's date in `YYYY-MM-DD` format for `<input type="date">`.
 */
export function getTodayIsoDate() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * POST /addfoodtrack
 * Body: { userId, foodId, date, quantity }
 */
export async function addFoodTrack({ userId, foodId, date, quantity }) {
  const formattedDate = formatDateForTrackRecord(date);
  const payload = await apiRequest('/api/tracks/addfoodtrack', {
    method: 'POST',
    body: {
      userId,
      foodId,
      date: formattedDate,
      quantity: Number(quantity),
    },
  });

  return {
    message: payload?.Message || payload?.message || 'Food item added to your Track',
  };
}

const tracksInFlight = new Map();

/**
 * GET /mytracks/:id
 * Returns all tracking records for a user.
 */
export async function getMyTracks(userId) {
  const key = `all:${userId}`;
  if (tracksInFlight.has(key)) return tracksInFlight.get(key);

  const req = apiRequest(`/api/tracks/mytracks/${encodeURIComponent(userId)}`, {
    method: 'GET',
  })
    .then((data) => (Array.isArray(data) ? data : []))
    .finally(() => {
      tracksInFlight.delete(key);
    });
  tracksInFlight.set(key, req);
  return req;
}

/**
 * GET /mytracks/:id/:date
 * `:date` is passed as YYYY-MM-DD so backend `new Date(req.params.date)` parses reliably.
 */
export async function getMyTracksByDate(userId, isoDate) {
  const key = `date:${userId}:${isoDate}`;
  if (tracksInFlight.has(key)) return tracksInFlight.get(key);

  const req = apiRequest(
    `/api/tracks/mytracks/${encodeURIComponent(userId)}/${encodeURIComponent(isoDate)}`,
    { method: 'GET' }
  )
    .then((data) => (Array.isArray(data) ? data : []))
    .finally(() => {
      tracksInFlight.delete(key);
    });
  tracksInFlight.set(key, req);
  return req;
}

/**
 * Computes real nutritional totals by joining track records (`foodId`, `quantity`)
 * with the food catalog (`foodMap` keyed by `_id`).
 */
export function summarizeTracks(tracks, foodMap) {
  const totals = {
    calories: 0,
    protein: 0,
    carbs: 0,
    fats: 0,
    fiber: 0,
    sugar: 0,
    itemsCount: tracks.length,
    totalServings: 0,
  };

  for (const track of tracks) {
    const qty = Number(track.quantity) || 0;
    totals.totalServings += qty;
    const food = foodMap.get(track.foodId);
    if (!food) continue;

    totals.calories += (Number(food.calories) || 0) * qty;
    totals.protein += (Number(food.protein) || 0) * qty;
    totals.carbs += (Number(food.carbs) || 0) * qty;
    totals.fats += (Number(food.fats) || 0) * qty;
    totals.fiber += (Number(food.fiber) || 0) * qty;
    totals.sugar += (Number(food.sugar) || 0) * qty;
  }

  return {
    calories: Math.round(totals.calories),
    protein: Number(totals.protein.toFixed(1)),
    carbs: Number(totals.carbs.toFixed(1)),
    fats: Number(totals.fats.toFixed(1)),
    fiber: Number(totals.fiber.toFixed(1)),
    sugar: Number(totals.sugar.toFixed(1)),
    itemsCount: totals.itemsCount,
    totalServings: Number(totals.totalServings.toFixed(1)),
  };
}
