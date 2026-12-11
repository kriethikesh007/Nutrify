import { useEffect, useState } from 'react';
import { useToast } from '../context/ToastContext';
import { addFood } from '../services/foodService';
import './FoodDetailModal.css';
import './AddFoodModal.css';

const INITIAL_FORM = {
  name: '',
  category: '',
  image: '',
  servingSize: '100',
  servingUnit: 'g',
  calories: '0',
  protein: '0',
  carbs: '0',
  fats: '0',
  fiber: '0',
  sugar: '0',
  saturatedFat: '0',
  cholesterol: '0',
  sodium: '0',
  potassium: '0',
  vitaminC: '0',
  calcium: '0',
  iron: '0',
  foodType: 'Vegetarian',
};

const NUMERIC_FIELDS = [
  ['servingSize', 'Serving Size *', 1],
  ['calories', 'Calories (kcal) *', 0],
  ['protein', 'Protein (g) *', 0],
  ['carbs', 'Carbs (g) *', 0],
  ['fats', 'Fats (g) *', 0],
  ['fiber', 'Fiber (g) *', 0],
  ['sugar', 'Sugar (g) *', 0],
  ['saturatedFat', 'Saturated Fat (g) *', 0],
  ['cholesterol', 'Cholesterol (mg) *', 0],
  ['sodium', 'Sodium (mg) *', 0],
  ['potassium', 'Potassium (mg) *', 0],
  ['vitaminC', 'Vitamin C (mg) *', 0],
  ['calcium', 'Calcium (mg) *', 0],
  ['iron', 'Iron (mg) *', 0],
];

function AddFoodModal({ onClose, onCreated }) {
  const { showToast } = useToast();
  const [form, setForm] = useState(INITIAL_FORM);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const handleChange = (field) => (event) => {
    setForm((prev) => ({ ...prev, [field]: event.target.value }));
    if (feedback) setFeedback(null);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (form.name.trim().length < 2) {
      setFeedback({ type: 'error', message: 'Food name must be at least 2 characters.' });
      return;
    }
    if (!form.category.trim() || !form.image.trim() || !form.servingUnit.trim()) {
      setFeedback({
        type: 'error',
        message: 'Category, image URL, and serving unit are required.',
      });
      return;
    }

    const payload = {
      name: form.name.trim(),
      category: form.category.trim(),
      image: form.image.trim(),
      servingUnit: form.servingUnit.trim(),
      foodType: form.foodType,
    };

    for (const [key, label, min] of NUMERIC_FIELDS) {
      const val = Number(form[key]);
      if (!Number.isFinite(val) || val < min) {
        setFeedback({
          type: 'error',
          message: `${label.replace(' *', '')} must be at least ${min}.`,
        });
        return;
      }
      payload[key] = val;
    }

    setIsSubmitting(true);
    setFeedback(null);

    try {
      const res = await addFood(payload);
      setFeedback({ type: 'success', message: res.message });
      showToast(`${payload.name} added to food catalog`);
      if (onCreated) onCreated();
      setForm(INITIAL_FORM);
    } catch (error) {
      setFeedback({
        type: 'error',
        message: error.message || 'Unable to add food item.',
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
      aria-labelledby="add-food-title"
      onClick={onClose}
    >
      <div className="modal-card modal-card--wide" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className="modal-close"
          onClick={onClose}
          aria-label="Close add food modal"
        >
          &times;
        </button>

        <h2 id="add-food-title" className="food-detail__title">
          Add New Food (Admin)
        </h2>
        <p className="food-detail__serving">
          All fields match the Nutrify food database schema.
        </p>

        <form className="add-food-form" onSubmit={handleSubmit}>
          <div className="add-food-grid">
            <label className="add-food-field">
              <span>Food Name *</span>
              <input
                type="text"
                value={form.name}
                onChange={handleChange('name')}
                placeholder="e.g. Avocado Bowl"
                required
              />
            </label>

            <label className="add-food-field">
              <span>Category *</span>
              <input
                type="text"
                value={form.category}
                onChange={handleChange('category')}
                placeholder="e.g. Healthy Fat, Fruit, Grain"
                required
              />
            </label>

            <label className="add-food-field">
              <span>Image URL *</span>
              <input
                type="url"
                value={form.image}
                onChange={handleChange('image')}
                placeholder="https://..."
                required
              />
            </label>

            <label className="add-food-field">
              <span>Serving Unit *</span>
              <input
                type="text"
                value={form.servingUnit}
                onChange={handleChange('servingUnit')}
                placeholder="e.g. g, ml, cup, bowl"
                required
              />
            </label>

            <label className="add-food-field">
              <span>Food Type *</span>
              <select value={form.foodType} onChange={handleChange('foodType')}>
                <option value="Vegetarian">Vegetarian</option>
                <option value="Non-Vegetarian">Non-Vegetarian</option>
              </select>
            </label>

            {NUMERIC_FIELDS.map(([key, label, min]) => (
              <label key={key} className="add-food-field">
                <span>{label}</span>
                <input
                  type="number"
                  step="any"
                  min={min}
                  value={form[key]}
                  onChange={handleChange(key)}
                  required
                />
              </label>
            ))}
          </div>

          {feedback && (
            <div className={`modal-feedback modal-feedback--${feedback.type}`} role="alert">
              {feedback.message}
            </div>
          )}

          <div className="add-food-actions">
            <button
              type="button"
              className="add-food-cancel"
              onClick={onClose}
              disabled={isSubmitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="food-track-form__submit"
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Saving...' : 'Create Food'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default AddFoodModal;
