import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getAllFoods } from '../services/foodService';
import {
  getMyTracks,
  getMyTracksByDate,
  getTodayIsoDate,
  summarizeTracks,
} from '../services/trackService';
import './AppPages.css';

function shiftIsoDate(isoDate, deltaDays) {
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() + deltaDays);
  const ny = dt.getFullYear();
  const nm = String(dt.getMonth() + 1).padStart(2, '0');
  const nd = String(dt.getDate()).padStart(2, '0');
  return `${ny}-${nm}-${nd}`;
}

function TrackPage() {
  const { user } = useAuth();
  const userId = user?.id;
  const [mode, setMode] = useState('date'); // 'date' | 'all'
  const [selectedDate, setSelectedDate] = useState(getTodayIsoDate());
  const [tracks, setTracks] = useState([]);
  const [foods, setFoods] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadTick, setReloadTick] = useState(0);

  const loadTracks = useCallback(() => {
    setIsLoading(true);
    setError('');
    setReloadTick((t) => t + 1);
  }, []);

  useEffect(() => {
    if (!userId) return;
    let active = true;

    Promise.all([
      mode === 'date'
        ? getMyTracksByDate(userId, selectedDate)
        : getMyTracks(userId),
      getAllFoods(),
    ])
      .then(([trackRecords, allFoods]) => {
        if (!active) return;
        setTracks(trackRecords);
        setFoods(allFoods);
        setError('');
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message || 'Failed to load tracking history.');
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [userId, mode, selectedDate, reloadTick]);

  const foodMap = useMemo(
    () => new Map(foods.map((food) => [food._id, food])),
    [foods]
  );

  const summary = useMemo(
    () => summarizeTracks(tracks, foodMap),
    [tracks, foodMap]
  );

  const handleDateChange = (newDate) => {
    setIsLoading(true);
    setError('');
    setSelectedDate(newDate);
  };

  return (
    <div>
      <div className="page-head">
        <div>
          <span className="page-head__eyebrow">Meal Log</span>
          <h1 className="page-head__title">Nutrition Tracking</h1>
          <p className="page-head__subtitle">
            Review your logged foods by specific date or across your entire history.
          </p>
        </div>

        <div className="track-controls">
          <div className="filter-pills" role="group" aria-label="Tracking view mode">
            <button
              type="button"
              className={`filter-pill${mode === 'date' ? ' filter-pill--active' : ''}`}
              onClick={() => {
                if (mode !== 'date') {
                  setIsLoading(true);
                  setError('');
                  setMode('date');
                }
              }}
            >
              By Date
            </button>
            <button
              type="button"
              className={`filter-pill${mode === 'all' ? ' filter-pill--active' : ''}`}
              onClick={() => {
                if (mode !== 'all') {
                  setIsLoading(true);
                  setError('');
                  setMode('all');
                }
              }}
            >
              All History
            </button>
          </div>

          {mode === 'date' && (
            <div className="date-nav">
              <button
                type="button"
                className="icon-btn"
                onClick={() => handleDateChange(shiftIsoDate(selectedDate, -1))}
                aria-label="Previous day"
              >
                <ChevronLeft size={16} />
              </button>
              <input
                type="date"
                className="track-date-input"
                value={selectedDate}
                onChange={(e) => handleDateChange(e.target.value)}
                aria-label="Filter tracking records by date"
              />
              <button
                type="button"
                className="icon-btn"
                onClick={() => handleDateChange(shiftIsoDate(selectedDate, 1))}
                aria-label="Next day"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          )}

          <Link to="/foods" className="page-btn">
            <Plus size={16} aria-hidden="true" />
            <span>Log Food</span>
          </Link>
        </div>
      </div>

      {isLoading ? (
        <div className="state-box">
          <p className="state-box__title">Loading tracking records...</p>
          <p className="state-box__desc">Fetching your nutrition log from the server.</p>
        </div>
      ) : error ? (
        <div className="state-box state-box--error" role="alert">
          <p className="state-box__title">Could not load tracking records</p>
          <p className="state-box__desc">{error}</p>
          <button type="button" className="page-btn" onClick={loadTracks}>
            Retry
          </button>
        </div>
      ) : (
        <>
          <section className="stats-grid" aria-label="Filtered nutrition totals">
            <div className="stat-card stat-card--accent">
              <span className="stat-card__label">Calories</span>
              <strong className="stat-card__value">
                {summary.calories}
                <span className="stat-card__unit">kcal</span>
              </strong>
            </div>
            <div className="stat-card">
              <span className="stat-card__label">Protein</span>
              <strong className="stat-card__value">
                {summary.protein}
                <span className="stat-card__unit">g</span>
              </strong>
            </div>
            <div className="stat-card">
              <span className="stat-card__label">Carbs</span>
              <strong className="stat-card__value">
                {summary.carbs}
                <span className="stat-card__unit">g</span>
              </strong>
            </div>
            <div className="stat-card">
              <span className="stat-card__label">Fats</span>
              <strong className="stat-card__value">
                {summary.fats}
                <span className="stat-card__unit">g</span>
              </strong>
            </div>
            <div className="stat-card">
              <span className="stat-card__label">Entries</span>
              <strong className="stat-card__value">{summary.itemsCount}</strong>
            </div>
          </section>

          <section className="panel" aria-label="Logged food entries">
            <div className="panel__head">
              <h2 className="panel__title">
                {mode === 'date'
                  ? `Entries for ${selectedDate} (${tracks.length})`
                  : `All Logged Entries (${tracks.length})`}
              </h2>
            </div>

            {tracks.length === 0 ? (
              <div className="state-box">
                <p className="state-box__title">No tracking records found</p>
                <p className="state-box__desc">
                  {mode === 'date'
                    ? `No foods were logged on ${selectedDate}.`
                    : 'You have not logged any foods yet.'}
                </p>
                <Link to="/foods" className="page-btn">
                  Log a Food Item
                </Link>
              </div>
            ) : (
              <div className="track-list">
                {tracks.map((track) => {
                  const food = foodMap.get(track.foodId);
                  const qty = Number(track.quantity) || 1;
                  return (
                    <div key={track._id} className="track-item">
                      <div className="track-item__main">
                        <span className="track-item__name">
                          {food ? food.name : 'Food item'}
                        </span>
                        <span className="track-item__meta">
                          Date: {track.date} &middot; Quantity: {qty} serving
                          {qty === 1 ? '' : 's'}
                          {food
                            ? ` (${food.servingSize * qty} ${food.servingUnit})`
                            : ''}
                        </span>
                      </div>

                      <div className="track-item__macros">
                        {food ? (
                          <>
                            <span className="macro-chip macro-chip--cal">
                              {Math.round(food.calories * qty)} kcal
                            </span>
                            <span className="macro-chip">
                              P: {(food.protein * qty).toFixed(1)}g
                            </span>
                            <span className="macro-chip">
                              C: {(food.carbs * qty).toFixed(1)}g
                            </span>
                            <span className="macro-chip">
                              F: {(food.fats * qty).toFixed(1)}g
                            </span>
                          </>
                        ) : (
                          <span className="track-item__meta">Food ID: {track.foodId}</span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}

export default TrackPage;
