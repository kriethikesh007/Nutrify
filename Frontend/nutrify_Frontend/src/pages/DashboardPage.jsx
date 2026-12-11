import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Activity,
  Beef,
  CalendarDays,
  Flame,
  Leaf,
  Plus,
  Wheat,
} from 'lucide-react';
import FoodDetailModal from '../components/FoodDetailModal';
import { useAuth } from '../context/AuthContext';
import { getAllFoods } from '../services/foodService';
import {
  formatDateForTrackRecord,
  getMyTracks,
  getMyTracksByDate,
  getTodayIsoDate,
  summarizeTracks,
} from '../services/trackService';
import './AppPages.css';

const MACRO_COLORS = ['#0F9D62', '#FFB703', '#FF4A2E'];

function buildLast7DaysTrend(allTracks, foodMap) {
  const days = [];
  const now = new Date();

  for (let offset = 6; offset >= 0; offset -= 1) {
    const d = new Date(now);
    d.setDate(now.getDate() - offset);
    const key = formatDateForTrackRecord(d);
    const label = d.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    });
    days.push({ key, label, calories: 0, entries: 0 });
  }

  const dayMap = new Map(days.map((d) => [d.key, d]));

  for (const track of allTracks) {
    const bucket = dayMap.get(track.date);
    if (!bucket) continue;
    const food = foodMap.get(track.foodId);
    const qty = Number(track.quantity) || 0;
    bucket.entries += 1;
    if (food) {
      bucket.calories += Math.round((Number(food.calories) || 0) * qty);
    }
  }

  return days;
}

function DashboardPage() {
  const { user } = useAuth();
  const userId = user?.id;
  const todayIso = useMemo(() => getTodayIsoDate(), []);

  const [todayTracks, setTodayTracks] = useState([]);
  const [allTracks, setAllTracks] = useState([]);
  const [foods, setFoods] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedFood, setSelectedFood] = useState(null);
  const [reloadTick, setReloadTick] = useState(0);

  const loadDashboard = useCallback(() => {
    setIsLoading(true);
    setError('');
    setReloadTick((t) => t + 1);
  }, []);

  useEffect(() => {
    if (!userId) return;
    let active = true;

    Promise.all([
      getMyTracksByDate(userId, todayIso),
      getMyTracks(userId),
      getAllFoods(),
    ])
      .then(([daily, history, allFoods]) => {
        if (!active) return;
        setTodayTracks(daily);
        setAllTracks(history);
        setFoods(allFoods);
        setError('');
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message || 'Failed to load your daily nutrition summary.');
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [userId, todayIso, reloadTick]);

  const foodMap = useMemo(
    () => new Map(foods.map((food) => [food._id, food])),
    [foods]
  );

  const summary = useMemo(
    () => summarizeTracks(todayTracks, foodMap),
    [todayTracks, foodMap]
  );

  const macroBreakdown = useMemo(() => {
    const pCal = Math.round(summary.protein * 4);
    const cCal = Math.round(summary.carbs * 4);
    const fCal = Math.round(summary.fats * 9);
    const total = pCal + cCal + fCal;
    if (total === 0) return [];
    return [
      { name: 'Protein', value: pCal, grams: summary.protein },
      { name: 'Carbs', value: cCal, grams: summary.carbs },
      { name: 'Fats', value: fCal, grams: summary.fats },
    ];
  }, [summary]);

  const trendData = useMemo(
    () => buildLast7DaysTrend(allTracks, foodMap),
    [allTracks, foodMap]
  );

  const hasAnyTrendData = useMemo(
    () => trendData.some((d) => d.entries > 0),
    [trendData]
  );

  return (
    <div>
      <div className="page-head">
        <div>
          <span className="page-head__eyebrow">Daily Overview &middot; {todayIso}</span>
          <h1 className="page-head__title">Welcome back, {user?.email?.split('@')[0] || 'Tracker'}</h1>
          <p className="page-head__subtitle">
            Real-time nutritional summary calculated from your logged meals.
          </p>
        </div>

        <div className="page-head__actions">
          <Link to="/track" className="page-btn page-btn--secondary">
            <CalendarDays size={16} aria-hidden="true" />
            <span>History</span>
          </Link>
          <Link to="/foods" className="page-btn">
            <Plus size={16} aria-hidden="true" />
            <span>Log Food</span>
          </Link>
        </div>
      </div>

      {isLoading ? (
        <div className="state-box">
          <p className="state-box__title">Loading today&apos;s nutrition...</p>
          <p className="state-box__desc">Fetching your tracking records and food catalog.</p>
        </div>
      ) : error ? (
        <div className="state-box state-box--error" role="alert">
          <p className="state-box__title">Could not load dashboard</p>
          <p className="state-box__desc">{error}</p>
          <button type="button" className="page-btn" onClick={loadDashboard}>
            Retry
          </button>
        </div>
      ) : (
        <>
          <section className="stats-grid" aria-label="Daily nutrition summary">
            <div className="stat-card stat-card--accent">
              <div className="stat-card__head">
                <span className="stat-card__label">Calories</span>
                <Flame size={16} aria-hidden="true" />
              </div>
              <strong className="stat-card__value">
                {summary.calories}
                <span className="stat-card__unit">kcal</span>
              </strong>
            </div>

            <div className="stat-card">
              <div className="stat-card__head">
                <span className="stat-card__label">Protein</span>
                <Beef size={16} className="stat-card__icon" aria-hidden="true" />
              </div>
              <strong className="stat-card__value">
                {summary.protein}
                <span className="stat-card__unit">g</span>
              </strong>
            </div>

            <div className="stat-card">
              <div className="stat-card__head">
                <span className="stat-card__label">Carbs</span>
                <Wheat size={16} className="stat-card__icon" aria-hidden="true" />
              </div>
              <strong className="stat-card__value">
                {summary.carbs}
                <span className="stat-card__unit">g</span>
              </strong>
            </div>

            <div className="stat-card">
              <div className="stat-card__head">
                <span className="stat-card__label">Fats</span>
                <Activity size={16} className="stat-card__icon" aria-hidden="true" />
              </div>
              <strong className="stat-card__value">
                {summary.fats}
                <span className="stat-card__unit">g</span>
              </strong>
            </div>

            <div className="stat-card">
              <div className="stat-card__head">
                <span className="stat-card__label">Fiber</span>
                <Leaf size={16} className="stat-card__icon" aria-hidden="true" />
              </div>
              <strong className="stat-card__value">
                {summary.fiber}
                <span className="stat-card__unit">g</span>
              </strong>
            </div>
          </section>

          <section className="charts-grid" aria-label="Nutrition analytics">
            <div className="panel chart-panel">
              <div className="panel__head">
                <div>
                  <h2 className="panel__title">7-Day Calorie Intake</h2>
                  <p className="panel__subtitle">
                    Daily calorie totals from your recorded meals
                  </p>
                </div>
              </div>

              {!hasAnyTrendData ? (
                <div className="state-box state-box--compact">
                  <p className="state-box__title">No 7-day trend data yet</p>
                  <p className="state-box__desc">
                    Log meals from the Food Catalog to see your daily calorie trend.
                  </p>
                </div>
              ) : (
                <div className="chart-box">
                  <ResponsiveContainer width="100%" height={240}>
                    <AreaChart data={trendData} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--border-ink)" strokeOpacity={0.18} vertical={false} />
                      <XAxis dataKey="label" tick={{ fontSize: 12, fill: 'var(--text-muted)' }} axisLine={false} tickLine={false} />
                      <YAxis tick={{ fontSize: 12, fill: 'var(--text-muted)' }} axisLine={false} tickLine={false} />
                      <Tooltip
                        contentStyle={{
                          borderRadius: '12px',
                          border: '2px solid var(--border-ink)',
                          backgroundColor: 'var(--bg-surface)',
                          color: 'var(--text-primary)',
                          fontSize: '13px',
                        }}
                        formatter={(val) => [`${val} kcal`, 'Calories']}
                      />
                      <Area
                        type="monotone"
                        dataKey="calories"
                        stroke="#3038E8"
                        strokeWidth={2.5}
                        fill="#3038E8"
                        fillOpacity={0.2}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>

            <div className="panel chart-panel">
              <div className="panel__head">
                <div>
                  <h2 className="panel__title">Today&apos;s Macro Split</h2>
                  <p className="panel__subtitle">Caloric share by macronutrient</p>
                </div>
              </div>

              {macroBreakdown.length === 0 ? (
                <div className="state-box state-box--compact">
                  <p className="state-box__title">No macros logged today</p>
                  <p className="state-box__desc">
                    Log a food item for today to view your Protein, Carbs &amp; Fat split.
                  </p>
                </div>
              ) : (
                <div className="donut-wrap">
                  <div className="chart-box chart-box--donut">
                    <ResponsiveContainer width="100%" height={210}>
                      <PieChart>
                        <Pie
                          data={macroBreakdown}
                          dataKey="value"
                          nameKey="name"
                          cx="50%"
                          cy="50%"
                          innerRadius={56}
                          outerRadius={82}
                          paddingAngle={3}
                        >
                          {macroBreakdown.map((entry, idx) => (
                            <Cell
                              key={entry.name}
                              fill={MACRO_COLORS[idx % MACRO_COLORS.length]}
                            />
                          ))}
                        </Pie>
                        <Tooltip
                          formatter={(val, name, item) => [
                            `${val} kcal (${item.payload.grams} g)`,
                            name,
                          ]}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>

                  <div className="donut-legend">
                    {macroBreakdown.map((item, idx) => (
                      <div key={item.name} className="donut-legend__row">
                        <span
                          className="donut-legend__dot"
                          style={{ background: MACRO_COLORS[idx % MACRO_COLORS.length] }}
                        />
                        <span className="donut-legend__name">{item.name}</span>
                        <strong className="donut-legend__val">{item.grams} g</strong>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </section>

          <section className="panel" aria-label="Today's logged foods">
            <div className="panel__head">
              <h2 className="panel__title">Logged Today ({todayTracks.length})</h2>
              <Link to="/track" className="page-btn page-btn--secondary">
                View Full History
              </Link>
            </div>

            {todayTracks.length === 0 ? (
              <div className="state-box">
                <p className="state-box__title">No meals logged today yet</p>
                <p className="state-box__desc">
                  Browse the food catalog to log your first meal for today.
                </p>
                <Link to="/foods" className="page-btn">
                  Browse Foods
                </Link>
              </div>
            ) : (
              <div className="track-list">
                {todayTracks.map((track) => {
                  const food = foodMap.get(track.foodId);
                  const qty = Number(track.quantity) || 1;
                  return (
                    <div key={track._id} className="track-item">
                      <div className="track-item__main">
                        <span className="track-item__name">
                          {food ? food.name : 'Food item'}
                        </span>
                        <span className="track-item__meta">
                          {qty} serving{qty === 1 ? '' : 's'}
                          {food
                            ? ` (${food.servingSize * qty} ${food.servingUnit})`
                            : ''}
                          {' · '}
                          {track.date}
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
                            <button
                              type="button"
                              className="page-btn page-btn--secondary"
                              onClick={() => setSelectedFood(food)}
                            >
                              Details
                            </button>
                          </>
                        ) : (
                          <span className="track-item__meta">ID: {track.foodId}</span>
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

      {selectedFood && (
        <FoodDetailModal
          key={selectedFood._id}
          food={selectedFood}
          onClose={() => setSelectedFood(null)}
          onTracked={loadDashboard}
        />
      )}
    </div>
  );
}

export default DashboardPage;
