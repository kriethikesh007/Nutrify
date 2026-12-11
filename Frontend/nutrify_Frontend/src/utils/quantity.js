export function normalizeQuantity(rawValue, min = 1) {
  const parsed = Number(rawValue);
  if (!rawValue || !Number.isFinite(parsed) || parsed < min) {
    return min;
  }
  return parsed;
}
