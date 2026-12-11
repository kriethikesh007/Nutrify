import { useEffect, useState } from 'react';
import { animate, useReducedMotion } from 'motion/react';

function CountUpNumber({ value = 0, decimals = 0, duration = 0.55, suffix = '' }) {
  const numericTarget = Number(value) || 0;
  const shouldReduceMotion = useReducedMotion();
  const [display, setDisplay] = useState(numericTarget);

  useEffect(() => {
    if (shouldReduceMotion) return undefined;

    const controls = animate(0, numericTarget, {
      duration,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (latest) => setDisplay(latest),
    });

    return () => controls.stop();
  }, [numericTarget, duration, shouldReduceMotion]);

  const activeValue = shouldReduceMotion ? numericTarget : display;
  const formatted =
    decimals > 0 ? activeValue.toFixed(decimals) : Math.round(activeValue).toString();

  return (
    <span className="tp-num">
      {formatted}
      {suffix}
    </span>
  );
}

export default CountUpNumber;
