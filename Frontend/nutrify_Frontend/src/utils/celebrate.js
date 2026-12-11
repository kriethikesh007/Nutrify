import confetti from 'canvas-confetti';

const CELEBRATED_DATE_KEY = 'nutrify:celebrated-date';

export function fireFirstMealConfetti(todayIso) {
  if (typeof window === 'undefined') return;
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;

  try {
    if (todayIso && localStorage.getItem(CELEBRATED_DATE_KEY) === todayIso) {
      return;
    }
    if (todayIso) {
      localStorage.setItem(CELEBRATED_DATE_KEY, todayIso);
    }
  } catch {
    // Ignore storage errors
  }

  confetti({
    particleCount: 55,
    spread: 68,
    origin: { y: 0.65 },
    colors: ['#3038E8', '#FF4A2E', '#FFB703', '#0F9D62', '#FFE1EA'],
  });
}

export function getDominantMacro(food) {
  if (!food) return 'carbs';
  const p = Number(food.protein) || 0;
  const c = Number(food.carbs) || 0;
  const f = Number(food.fats) || 0;
  if (p >= c && p >= f) return 'protein';
  if (f >= p && f >= c) return 'fats';
  return 'carbs';
}
