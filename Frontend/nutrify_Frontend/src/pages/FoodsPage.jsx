import {
  lazy,
  memo,
  Suspense,
  useCallback,
  useDeferredValue,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Check, Plus, X } from 'lucide-react';
import QuantityStepper from '../components/QuantityStepper';
import { normalizeQuantity } from '../utils/quantity';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import {
  getAllFoods,
  getCachedFoods,
  invalidateFoodsCache,
  searchFoodsByName,
} from '../services/foodService';
import {
  addFoodTrack,
  getMyTracksByDate,
  getTodayIsoDate,
} from '../services/trackService';
import { fireFirstMealConfetti } from '../utils/celebrate';
import './AppPages.css';

const AddFoodModal = lazy(() => import('../components/AddFoodModal'));
const FoodDetailModal = lazy(() => import('../components/FoodDetailModal'));

const PAGE_SIZE = 12;
const NAME_COLLATOR = new Intl.Collator(undefined, { sensitivity: 'base' });

const FoodCard = memo(function FoodCard({
  food,
  onSelect,
  onConfirmQuickAdd,
  isSavingId,
}) {
  const [imgError, setImgError] = useState(false);
  const [quickOpen, setQuickOpen] = useState(false);
  const [qty, setQty] = useState('1');
  const isVeg = food.foodType === 'Vegetarian';
  const isSaving = isSavingId === food._id;

  const parsedQty = Number(qty);
  const liveKcal =
    Number.isFinite(parsedQty) && parsedQty > 0
      ? Math.round((food.calories || 0) * parsedQty)
      : 0;

  const handleConfirm = async (event) => {
    const buttonEl = event.currentTarget;
    const validQty = normalizeQuantity(qty, 1);
    setQty(String(validQty));
    const ok = await onConfirmQuickAdd(food, validQty, buttonEl);
    if (ok) {
      setQuickOpen(false);
      setQty('1');
    }
  };

  return (
    <article className="food-card">
      <div className="food-card__media">
        {!imgError && food.image ? (
          <img
            src={food.image}
            alt={food.name}
            className="food-card__img"
            loading="lazy"
            decoding="async"
            onError={() => setImgError(true)}
          />
        ) : (
          <div className="food-card__fallback" aria-hidden="true">
            {food.name?.slice(0, 2).toUpperCase()}
          </div>
        )}
        <span
          className={`food-card__type${
            !isVeg ? ' food-card__type--nonveg' : ''
          }`}
        >
          {food.foodType}
        </span>
      </div>

      <div className="food-card__body">
        <div className="food-card__top">
          <div className="food-card__meta-row">
            <span className="food-card__category">{food.category}</span>
            {food.servingSize != null && food.servingUnit && (
              <span className="food-card__serving">
                Per {food.servingSize} {food.servingUnit}
              </span>
            )}
          </div>

          <div className="food-card__title-row">
            <h2 className="food-card__title">{food.name}</h2>
            <span className="food-card__cal-badge">
              {food.calories} kcal
            </span>
          </div>
        </div>

        <div className="food-card__bottom">
          {quickOpen ? (
            <div className="food-card__quick-box">
              <div className="food-card__quick-head">
                <span className="food-card__quick-label">Servings</span>
                <span className="food-card__cal-badge">{liveKcal} kcal</span>
              </div>

              <QuantityStepper
                compact
                value={qty}
                onChange={setQty}
                min={1}
                disabled={isSaving}
                ariaLabel={`Servings for ${food.name}`}
              />

              <div className="food-card__actions">
                <button
                  type="button"
                  className="food-card__btn food-card__btn--detail"
                  onClick={() => {
                    setQuickOpen(false);
                    setQty('1');
                  }}
                  disabled={isSaving}
                >
                  <X size={14} aria-hidden="true" />
                  <span>Cancel</span>
                </button>
                <button
                  type="button"
                  className="food-card__btn food-card__btn--confirm"
                  onClick={handleConfirm}
                  disabled={isSaving}
                >
                  <Check size={14} aria-hidden="true" />
                  <span>{isSaving ? 'Saving...' : 'Confirm'}</span>
                </button>
              </div>
            </div>
          ) : (
            <>
              <div className="food-card__macros" aria-label="Macronutrients">
                <div className="food-card__macro">
                  <span className="food-card__macro-label">Protein</span>
                  <strong className="food-card__macro-val">{food.protein} g</strong>
                </div>
                <div className="food-card__macro">
                  <span className="food-card__macro-label">Carbs</span>
                  <strong className="food-card__macro-val">{food.carbs} g</strong>
                </div>
                <div className="food-card__macro">
                  <span className="food-card__macro-label">Fat</span>
                  <strong className="food-card__macro-val">{food.fats} g</strong>
                </div>
              </div>

              <div className="food-card__actions">
                <button
                  type="button"
                  className="food-card__btn food-card__btn--detail"
                  onClick={() => onSelect(food)}
                >
                  Details
                </button>
                <button
                  type="button"
                  className="food-card__btn food-card__btn--add"
                  onClick={() => setQuickOpen(true)}
                >
                  <Plus size={14} aria-hidden="true" />
                  <span>Quick Add</span>
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </article>
  );
});

function FoodsSkeletonGrid() {
  return (
    <div className="foods-grid" aria-label="Loading foods">
      {Array.from({ length: 8 }, (_, index) => (
        <div key={index} className="food-card food-card--skeleton" aria-hidden="true">
          <div className="skeleton-box skeleton-box--media" />
          <div className="food-card__body">
            <div className="skeleton-box skeleton-box--sm" />
            <div className="skeleton-box skeleton-box--title" />
            <div className="skeleton-box skeleton-box--macros" />
            <div className="skeleton-box skeleton-box--btn" />
          </div>
        </div>
      ))}
    </div>
  );
}

function FoodsPage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const reducedMotion = useReducedMotion();
  const todayIso = useMemo(() => getTodayIsoDate(), []);

  const initialCached = getCachedFoods();
  const [foods, setFoods] = useState(() => initialCached || []);
  const [searchQuery, setSearchQuery] = useState('');
  const deferredQuery = useDeferredValue(searchQuery);
  const [typeFilter, setTypeFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [sortBy, setSortBy] = useState('name-asc');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [isLoading, setIsLoading] = useState(() => !initialCached);
  const [error, setError] = useState('');
  const [selectedFood, setSelectedFood] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [savingId, setSavingId] = useState(null);
  const [flyingBadge, setFlyingBadge] = useState(null);
  const [reloadTick, setReloadTick] = useState(0);

  const loadAllFoods = useCallback((force = false) => {
    if (force) {
      invalidateFoodsCache();
    }
    const cached = !force ? getCachedFoods() : null;
    if (cached) {
      setFoods(cached);
      setIsLoading(false);
      setError('');
      setVisibleCount(PAGE_SIZE);
      return;
    }
    setIsLoading(true);
    setError('');
    setVisibleCount(PAGE_SIZE);
    setReloadTick((t) => t + 1);
  }, []);

  useEffect(() => {
    const cached = getCachedFoods();
    if (cached && reloadTick === 0) {
      return undefined;
    }

    let active = true;
    getAllFoods()
      .then((data) => {
        if (!active) return;
        setFoods(data);
        setError('');
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message || 'Failed to load foods.');
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [reloadTick]);

  const categories = useMemo(() => {
    const set = new Set();
    for (const f of foods) {
      if (f.category) set.add(f.category);
    }
    return ['All', ...Array.from(set).sort((a, b) => NAME_COLLATOR.compare(a, b))];
  }, [foods]);

  const handleSearch = async (event) => {
    event.preventDefault();
    if (foods.length > 0) {
      setVisibleCount(PAGE_SIZE);
      return;
    }
    setIsLoading(true);
    setError('');
    setVisibleCount(PAGE_SIZE);
    try {
      const data = await searchFoodsByName(searchQuery);
      setFoods(data);
    } catch (err) {
      setError(err.message || 'Failed to search foods.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetSearch = () => {
    setSearchQuery('');
    setTypeFilter('All');
    setCategoryFilter('All');
    setVisibleCount(PAGE_SIZE);
    if (!getCachedFoods()) {
      loadAllFoods(false);
    }
  };

  const handleConfirmQuickAdd = useCallback(
    async (food, quantityNum, buttonEl) => {
      if (!user?.id || savingId) return false;
      setSavingId(food._id);

      if (!reducedMotion && buttonEl) {
        const rect = buttonEl.getBoundingClientRect();
        setFlyingBadge({
          id: `${food._id}-${Date.now()}`,
          name: food.name,
          x: rect.left + rect.width / 2,
          y: rect.top,
        });
      }

      try {
        const existingToday = await getMyTracksByDate(user.id, todayIso).catch(() => []);
        await addFoodTrack({
          userId: user.id,
          foodId: food._id,
          date: todayIso,
          quantity: Number(quantityNum),
        });
        if (existingToday.length === 0) {
          fireFirstMealConfetti(todayIso);
        }
        showToast(`Added ${quantityNum}× ${food.name} to today's thali`);
        return true;
      } catch (err) {
        showToast(err.message || 'Failed to add food.', 'error');
        return false;
      } finally {
        setSavingId(null);
      }
    },
    [user, savingId, todayIso, reducedMotion, showToast]
  );

  const filteredFoods = useMemo(() => {
    const needle = deferredQuery.trim().toLowerCase();
    const base = foods.filter((f) => {
      if (typeFilter !== 'All' && f.foodType !== typeFilter) return false;
      if (categoryFilter !== 'All' && f.category !== categoryFilter) return false;
      if (!needle) return true;
      return (
        (f.name || '').toLowerCase().includes(needle) ||
        (f.category || '').toLowerCase().includes(needle)
      );
    });

    const copy = [...base];
    switch (sortBy) {
      case 'cal-asc':
        return copy.sort((a, b) => (a.calories || 0) - (b.calories || 0));
      case 'cal-desc':
        return copy.sort((a, b) => (b.calories || 0) - (a.calories || 0));
      case 'protein-desc':
        return copy.sort((a, b) => (b.protein || 0) - (a.protein || 0));
      case 'name-asc':
      default:
        return copy.sort((a, b) => NAME_COLLATOR.compare(a.name || '', b.name || ''));
    }
  }, [foods, deferredQuery, typeFilter, categoryFilter, sortBy]);

  const visibleFoods = useMemo(
    () => filteredFoods.slice(0, visibleCount),
    [filteredFoods, visibleCount]
  );

  const remainingCount = Math.max(0, filteredFoods.length - visibleFoods.length);

  return (
    <div>
      {flyingBadge && !reducedMotion && (
        <motion.div
          key={flyingBadge.id}
          className="flying-food-badge"
          initial={{
            left: flyingBadge.x,
            top: flyingBadge.y,
            opacity: 1,
            scale: 1,
          }}
          animate={{
            left: 90,
            top: 84,
            opacity: 0,
            scale: 0.45,
          }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          onAnimationComplete={() => setFlyingBadge(null)}
          aria-hidden="true"
        >
          + {flyingBadge.name}
        </motion.div>
      )}

      <div className="page-head">
        <div>
          <h1 className="page-head__title">Pick a dish</h1>
          <p className="page-head__subtitle">
            Search Indian dishes &amp; everyday staples, check macros, and add to today&apos;s thali.
          </p>
        </div>

        {user?.role === 'admin' && (
          <button
            type="button"
            className="page-btn"
            onClick={() => setShowAddModal(true)}
          >
            + Add New Food
          </button>
        )}
      </div>

      <div className="foods-toolbar">
        <form className="foods-search" onSubmit={handleSearch}>
          <input
            type="search"
            className="foods-search__input"
            placeholder="Search foods by name or category (e.g. Dal, Paneer, Rice)..."
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setVisibleCount(PAGE_SIZE);
            }}
            aria-label="Search foods by name"
          />
          <button type="submit" className="page-btn">
            Search
          </button>
          {(searchQuery || typeFilter !== 'All' || categoryFilter !== 'All') && (
            <button
              type="button"
              className="page-btn page-btn--secondary"
              onClick={handleResetSearch}
            >
              Clear
            </button>
          )}
        </form>

        <div className="filter-pills" role="group" aria-label="Filter by food type">
          {['All', 'Vegetarian', 'Non-Vegetarian'].map((type) => (
            <button
              key={type}
              type="button"
              className={`filter-pill${
                typeFilter === type ? ' filter-pill--active' : ''
              }`}
              onClick={() => {
                setTypeFilter(type);
                setVisibleCount(PAGE_SIZE);
              }}
            >
              {type}
            </button>
          ))}
        </div>

        <select
          className="foods-sort-select"
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          aria-label="Sort foods"
        >
          <option value="name-asc">Sort: Name (A–Z)</option>
          <option value="cal-asc">Sort: Calories (Low → High)</option>
          <option value="cal-desc">Sort: Calories (High → Low)</option>
          <option value="protein-desc">Sort: Protein (High → Low)</option>
        </select>
      </div>

      {categories.length > 1 && (
        <div className="category-chips-row" role="group" aria-label="Filter by category">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              className={`category-chip${
                categoryFilter === cat ? ' category-chip--active' : ''
              }`}
              onClick={() => {
                setCategoryFilter(cat);
                setVisibleCount(PAGE_SIZE);
              }}
            >
              {cat}
            </button>
          ))}
        </div>
      )}

      {isLoading ? (
        <FoodsSkeletonGrid />
      ) : error ? (
        <div className="state-box state-box--error" role="alert">
          <p className="state-box__title">Unable to load foods</p>
          <p className="state-box__desc">{error}</p>
          <button type="button" className="page-btn" onClick={() => loadAllFoods(true)}>
            Retry
          </button>
        </div>
      ) : filteredFoods.length === 0 ? (
        <div className="state-box">
          <p className="state-box__title">No matching dishes found</p>
          <p className="state-box__desc">
            Try a different search term or reset your filters.
          </p>
          <button
            type="button"
            className="page-btn page-btn--secondary"
            onClick={handleResetSearch}
          >
            Show All Foods
          </button>
        </div>
      ) : (
        <>
          <div className="foods-grid">
            {visibleFoods.map((food) => (
              <FoodCard
                key={food._id}
                food={food}
                onSelect={setSelectedFood}
                onConfirmQuickAdd={handleConfirmQuickAdd}
                isSavingId={savingId}
              />
            ))}
          </div>

          {remainingCount > 0 && (
            <div className="foods-load-more">
              <button
                type="button"
                className="page-btn page-btn--secondary"
                onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
              >
                Show More ({remainingCount} remaining)
              </button>
            </div>
          )}
        </>
      )}

      {selectedFood && (
        <Suspense fallback={null}>
          <FoodDetailModal
            key={selectedFood._id}
            food={selectedFood}
            onClose={() => setSelectedFood(null)}
            onTracked={() => fireFirstMealConfetti(todayIso)}
          />
        </Suspense>
      )}

      {showAddModal && (
        <Suspense fallback={null}>
          <AddFoodModal
            onClose={() => setShowAddModal(false)}
            onCreated={() => loadAllFoods(true)}
          />
        </Suspense>
      )}
    </div>
  );
}

export default FoodsPage;
