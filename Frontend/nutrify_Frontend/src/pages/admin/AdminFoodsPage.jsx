import { useCallback, useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import AddFoodModal from '../../components/AddFoodModal';
import FoodDetailModal from '../../components/FoodDetailModal';
import { getAllFoods, invalidateFoodsCache } from '../../services/foodService';
import '../AppPages.css';

const PAGE_SIZE = 10;

function AdminFoodsPage() {
  const [foods, setFoods] = useState([]);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');
  const [sortBy, setSortBy] = useState('name-asc');
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedFood, setSelectedFood] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [reloadTick, setReloadTick] = useState(0);

  const reloadFoods = useCallback((force = false) => {
    if (force) invalidateFoodsCache();
    setIsLoading(true);
    setError('');
    setReloadTick((t) => t + 1);
  }, []);

  useEffect(() => {
    let active = true;

    getAllFoods()
      .then((data) => {
        if (!active) return;
        setFoods(data);
        setError('');
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message || 'Failed to load food catalog.');
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [reloadTick]);

  const filteredFoods = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = foods.filter((f) => {
      const matchesType = typeFilter === 'All' || f.foodType === typeFilter;
      const matchesQuery =
        !q ||
        (f.name || '').toLowerCase().includes(q) ||
        (f.category || '').toLowerCase().includes(q);
      return matchesType && matchesQuery;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'cal-desc') return (b.calories || 0) - (a.calories || 0);
      if (sortBy === 'protein-desc') return (b.protein || 0) - (a.protein || 0);
      return (a.name || '').localeCompare(b.name || '');
    });
  }, [foods, search, typeFilter, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filteredFoods.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pagedFoods = filteredFoods.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  return (
    <div>
      <div className="page-head">
        <div>
          <h1 className="page-head__title">Food Management</h1>
          <p className="page-head__subtitle">
            Manage the Nutrify food catalog ({foods.length} {foods.length === 1 ? 'item' : 'items'}).
          </p>
        </div>

        <button
          type="button"
          className="page-btn"
          onClick={() => setShowAddModal(true)}
        >
          <Plus size={16} aria-hidden="true" />
          <span>Add New Food</span>
        </button>
      </div>

      <div className="foods-toolbar">
        <div className="foods-search">
          <input
            type="search"
            className="foods-search__input"
            placeholder="Filter foods by name or category..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            aria-label="Filter foods"
          />
        </div>

        <div className="filter-pills" role="group" aria-label="Filter by food type">
          {['All', 'Vegetarian', 'Non-Vegetarian'].map((type) => (
            <button
              key={type}
              type="button"
              className={`filter-pill${typeFilter === type ? ' filter-pill--active' : ''}`}
              onClick={() => {
                setTypeFilter(type);
                setPage(1);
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
          <option value="cal-desc">Sort: Calories (High → Low)</option>
          <option value="protein-desc">Sort: Protein (High → Low)</option>
        </select>
      </div>

      <section className="panel">
        {isLoading ? (
          <div className="state-box">
            <p className="state-box__title">Loading food catalog...</p>
          </div>
        ) : error ? (
          <div className="state-box state-box--error" role="alert">
            <p className="state-box__title">Unable to load foods</p>
            <p className="state-box__desc">{error}</p>
          </div>
        ) : pagedFoods.length === 0 ? (
          <div className="state-box">
            <p className="state-box__title">No matching food items</p>
          </div>
        ) : (
          <>
            <div className="users-table-wrap">
              <table className="users-table">
                <thead>
                  <tr>
                    <th>Food Name</th>
                    <th>Category</th>
                    <th>Type</th>
                    <th>Serving</th>
                    <th>Calories</th>
                    <th>Protein</th>
                    <th>Carbs</th>
                    <th>Fat</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {pagedFoods.map((f) => (
                    <tr key={f._id}>
                      <td><strong>{f.name}</strong></td>
                      <td>{f.category}</td>
                      <td>
                        <span
                          className="macro-chip"
                          style={{
                            background: f.foodType === 'Vegetarian' ? 'var(--tp-coriander)' : 'var(--tp-chilli)',
                            color: 'var(--tp-ink)',
                          }}
                        >
                          {f.foodType}
                        </span>
                      </td>
                      <td>{f.servingSize} {f.servingUnit}</td>
                      <td><strong>{f.calories} kcal</strong></td>
                      <td>{f.protein} g</td>
                      <td>{f.carbs} g</td>
                      <td>{f.fats} g</td>
                      <td>
                        <button
                          type="button"
                          className="page-btn page-btn--secondary"
                          style={{ height: '32px', padding: '0 12px', fontSize: '12px' }}
                          onClick={() => setSelectedFood(f)}
                        >
                          Inspect
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {totalPages > 1 && (
              <div className="table-pagination">
                <span className="table-pagination__info">
                  Page {currentPage} of {totalPages} ({filteredFoods.length} items)
                </span>
                <div className="table-pagination__btns">
                  <button
                    type="button"
                    className="icon-btn"
                    disabled={currentPage <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    aria-label="Previous page"
                  >
                    <ChevronLeft size={16} />
                  </button>
                  <button
                    type="button"
                    className="icon-btn"
                    disabled={currentPage >= totalPages}
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    aria-label="Next page"
                  >
                    <ChevronRight size={16} />
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </section>

      {selectedFood && (
        <FoodDetailModal
          key={selectedFood._id}
          food={selectedFood}
          onClose={() => setSelectedFood(null)}
        />
      )}

      {showAddModal && (
        <AddFoodModal
          onClose={() => setShowAddModal(false)}
          onCreated={() => reloadFoods(true)}
        />
      )}
    </div>
  );
}

export default AdminFoodsPage;
