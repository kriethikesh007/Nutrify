import { Minus, Plus } from 'lucide-react';
import { normalizeQuantity } from '../utils/quantity';
import './QuantityStepper.css';

function QuantityStepper({
  id,
  value,
  onChange,
  onBlur,
  min = 1,
  step = 1,
  disabled = false,
  compact = false,
  ariaLabel = 'Servings quantity',
}) {
  const numeric = Number(value);
  const canDecrement = !disabled && Number.isFinite(numeric) && numeric > min;

  const handleStep = (delta) => {
    if (disabled) return;
    const base = Number.isFinite(numeric) && numeric >= min ? numeric : min;
    const next = Math.max(min, Number((base + delta).toFixed(2)));
    onChange(String(next));
  };

  const handleInputBlur = () => {
    const normalized = normalizeQuantity(value, min);
    if (String(normalized) !== String(value)) {
      onChange(String(normalized));
    }
    if (onBlur) onBlur(normalized);
  };

  return (
    <div className={`qty-stepper${compact ? ' qty-stepper--compact' : ''}`}>
      <button
        type="button"
        className="qty-stepper__btn"
        onClick={() => handleStep(-step)}
        disabled={!canDecrement}
        aria-label="Decrease quantity"
      >
        <Minus size={14} aria-hidden="true" />
      </button>

      <input
        id={id}
        type="number"
        inputMode="decimal"
        min={min}
        step="any"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onBlur={handleInputBlur}
        disabled={disabled}
        aria-label={ariaLabel}
        className="qty-stepper__input"
      />

      <button
        type="button"
        className="qty-stepper__btn"
        onClick={() => handleStep(step)}
        disabled={disabled}
        aria-label="Increase quantity"
      >
        <Plus size={14} aria-hidden="true" />
      </button>
    </div>
  );
}

export default QuantityStepper;
