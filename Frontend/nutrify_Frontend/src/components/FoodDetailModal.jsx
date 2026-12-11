import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { addFoodTrack, getTodayIsoDate } from '../services/trackService';
import './FoodDetailModal.css';

function FoodDetailModal({ food, onClose, onTracked }) {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [quantity, setQuantity] = useState('1');
  const [date, setDate] = useState(getTodayIsoDate());
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  if (!food) return null;

  const qtyNumber = Number(quantity);
  const validQty = Number.isFinite(qtyNumber) && qtyNumber > 0 ? qtyNumber : 1;

  const handleTrackSubmit = async (event) => {
    event.preventDefault();

    if (!Number.isFinite(qtyNumber) || qtyNumber <= 0) {
      setFeedback({ type: 'error', message: 'Quantity must be greater than 0.' });
      return;
    }

    if (!date) {
      setFeedback({ type: 'error', message: 'Please select a date.' });
      return;
    }

    setIsSubmitting(true);
    setFeedback(null);

    try {
      const res = await addFoodTrack({
        userId: user.id,
        foodId: food._id,
        date,
        quantity: qtyNumber,
      });
      setFeedback({ type: 'success', message: res.message });
      showToast(`Added ${food.name} to your daily track`);
      if (onTracked) {
        onTracked();
      }
    } catch (error) {
      setFeedback({
        type: 'error',
        message: error.message || 'Failed to add food to your track.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="food-modal-title"
      onClick={onClose}
    >
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className="modal-close"
          onClick={onClose}
          aria-label="Close food details"
        >
          &times;
        </button>

        <div className="food-detail__header">
          {!imgError && food.image ? (
            <img
              src={food.image}
              alt={food.name}
              className="food-detail__img"
              onError={() => setImgError(true)}
            />
          ) : (
            <div className="food-detail__img-fallback" aria-hidden="true">
              {food.name?.slice(0, 2).toUpperCase()}
            </div>
          )}

          <div className="food-detail__title-wrap">
            <div className="food-detail__badges">
              <span className="food-badge food-badge--category">{food.category}</span>
              <span
                className={`food-badge ${
                  food.foodType === 'Vegetarian'
                    ? 'food-badge--veg'
                    : 'food-badge--nonveg'
                }`}
              >
                {food.foodType}
              </span>
            </div>
            <h2 id="food-modal-title" className="food-detail__title">
              {food.name}
            </h2>
            <p className="food-detail__serving">
              Serving size: {food.servingSize} {food.servingUnit}
            </p>
          </div>
        </div>

        <div className="food-detail__macros">
          <div className="macro-stat macro-stat--primary">
            <span className="macro-stat__label">Calories</span>
            <strong className="macro-stat__val">
              {Math.round((food.calories || 0) * validQty)} kcal
            </strong>
          </div>
          <div className="macro-stat">
            <span className="macro-stat__label">Protein</span>
            <strong className="macro-stat__val">
              {((food.protein || 0) * validQty).toFixed(1)} g
            </strong>
          </div>
          <div className="macro-stat">
            <span className="macro-stat__label">Carbs</span>
            <strong className="macro-stat__val">
              {((food.carbs || 0) * validQty).toFixed(1)} g
            </strong>
          </div>
          <div className="macro-stat">
            <span className="macro-stat__label">Fats</span>
            <strong className="macro-stat__val">
              {((food.fats || 0) * validQty).toFixed(1)} g
            </strong>
          </div>
        </div>

        <div className="food-detail__micros">
          <h3 className="food-detail__section-title">Detailed Nutrition (per 1 serving)</h3>
          <div className="micros-grid">
            <div className="micro-item">
              <span>Fiber</span>
              <strong>{food.fiber} g</strong>
            </div>
            <div className="micro-item">
              <span>Sugar</span>
              <strong>{food.sugar} g</strong>
            </div>
            <div className="micro-item">
              <span>Saturated Fat</span>
              <strong>{food.saturatedFat} g</strong>
            </div>
            <div className="micro-item">
              <span>Cholesterol</span>
              <strong>{food.cholesterol} mg</strong>
            </div>
            <div className="micro-item">
              <span>Sodium</span>
              <strong>{food.sodium} mg</strong>
            </div>
            <div className="micro-item">
              <span>Potassium</span>
              <strong>{food.potassium} mg</strong>
            </div>
            <div className="micro-item">
              <span>Vitamin C</span>
              <strong>{food.vitaminC} mg</strong>
            </div>
            <div className="micro-item">
              <span>Calcium</span>
              <strong>{food.calcium} mg</strong>
            </div>
            <div className="micro-item">
              <span>Iron</span>
              <strong>{food.iron} mg</strong>
            </div>
          </div>
        </div>

        <form className="food-track-form" onSubmit={handleTrackSubmit}>
          <h3 className="food-detail__section-title">Log to Daily Track</h3>
          <div className="food-track-form__row">
            <label className="food-track-form__field">
              <span>Servings (Quantity)</span>
              <input
                type="number"
                step="0.25"
                min="0.25"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                disabled={isSubmitting}
                required
              />
            </label>
            <label className="food-track-form__field">
              <span>Date</span>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                disabled={isSubmitting}
                required
              />
            </label>
            <button
              type="submit"
              className="food-track-form__submit"
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Adding...' : 'Add to Track'}
            </button>
          </div>

          {feedback && (
            <div
              className={`modal-feedback modal-feedback--${feedback.type}`}
              role="alert"
            >
              {feedback.message}
            </div>
          )}
        </form>
      </div>
    </div>
  );
}

export default FoodDetailModal;
