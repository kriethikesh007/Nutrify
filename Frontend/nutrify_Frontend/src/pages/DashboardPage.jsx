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
import CountUpNumber from '../components/CountUpNumber';
import QuantityStepper from '../components/QuantityStepper';
import ThaliScene from '../components/ThaliScene';
import { normalizeQuantity } from '../utils/quantity';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import { getAllFoods } from '../services/foodService';
import {
  addFoodTrack,
  formatDateForTrackRecord,
  getMyTracks,
  getMyTracksByDate,
  getTodayIsoDate,
  summarizeTracks,
} from '../services/trackService';
import { fireFirstMealConfetti, getDominantMacro } from '../utils/celebrate';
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
  const { isDark } = useTheme();
  const { showToast } = useToast();
  const userId = user?.id;
  const todayIso = useMemo(() => getTodayIsoDate(), []);

  const [todayTracks, setTodayTracks] = useState([]);
  const [allTracks, setAllTracks] = useState([]);
  const [foods, setFoods] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadTick, setReloadTick] = useState(0);

  // Always-visible Quick Add state
  const [quickFoodId, setQuickFoodId] = useState('');
  const [quickQty, setQuickQty] = useState('1');
  const [isAdding, setIsAdding] = useState(false);
  const [dropMacro, setDropMacro] = useState(null);
  const [dropKey, setDropKey] = useState(0);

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
        setQuickFoodId((prev) => prev || allFoods[0]?._id || '');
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

  const handleQuickAdd = async (event) => {
    event.preventDefault();
    if (isAdding || !quickFoodId) return;

    const qty = normalizeQuantity(quickQty, 1);
    setQuickQty(String(qty));

    const wasFirstToday = todayTracks.length === 0;
    const pickedFood = foodMap.get(quickFoodId);
    setIsAdding(true);

    try {
      await addFoodTrack({
        userId,
        foodId: quickFoodId,
        date: todayIso,
        quantity: Number(qty),
      });

      if (wasFirstToday) {
        fireFirstMealConfetti(todayIso);
      }
      setDropMacro(getDominantMacro(pickedFood));
      setDropKey((k) => k + 1);
      showToast(`Added ${qty}× ${pickedFood?.name || 'meal'} to today's thali`);

      const [daily, history] = await Promise.all([
        getMyTracksByDate(userId, todayIso),
        getMyTracks(userId),
      ]);
      setTodayTracks(daily);
      setAllTracks(history);
    } catch (err) {
      showToast(err.message || 'Could not log that meal.', 'error');
    } finally {
      setIsAdding(false);
    }
  };

  return (
    <div>
      <div className="page-head">
        <div>
          <h1 className="page-head__title">
            Hey {user?.email?.split('@')[0] || 'there'}, what did you eat?
          </h1>
          <p className="page-head__subtitle">
            Today&apos;s thali and nutrition totals for {todayIso}.
          </p>
        </div>

        <div className="page-head__actions">
          <Link to="/track" className="page-btn page-btn--secondary">
            <CalendarDays size={16} aria-hidden="true" />
            <span>History</span>
          </Link>
          <Link to="/foods" className="page-btn">
            <Plus size={16} aria-hidden="true" />
            <span>Browse Foods</span>
          </Link>
        </div>
      </div>

      {isLoading ? (
        <div className="state-box">
          <p className="state-box__title">Loading today&apos;s thali...</p>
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
          {/* Bento Hero: Live 3D Thali + Quick Add + Today's Meals */}
          <section className="dash-bento-top" aria-label="Today's thali and meals">
            <div className="dash-thali-card">
              <div className="dash-thali-card__head">
                <h2 className="dash-thali-card__title">Today&apos;s Thali</h2>
                <span className="dash-thali-card__tag">By weight</span>
              </div>

              <ThaliScene
                macros={{
                  protein: summary.protein,
                  carbs: summary.carbs,
                  fats: summary.fats,
                }}
                shareLabel="by weight"
                dropMacro={dropMacro}
                dropKey={dropKey}
              />
            </div>

            <div className="dash-meals-col">
              {/* Always-visible Quick Add */}
              <form className="panel dash-quick-add" onSubmit={handleQuickAdd}>
                <div className="panel__head" style={{ marginBottom: '10px' }}>
                  <h2 className="panel__title">Quick add</h2>
                  <span className="panel__subtitle">Log a serving straight to today</span>
                </div>

                <div className="dash-quick-add__row">
                  <div className="dash-quick-add__field">
                    <label className="dash-quick-add__label" htmlFor="dash-quick-food">
                      Food
                    </label>
                    <select
                      id="dash-quick-food"
                      className="foods-sort-select dash-quick-add__select"
                      value={quickFoodId}
                      onChange={(e) => setQuickFoodId(e.target.value)}
                      disabled={isAdding || foods.length === 0}
                    >
                      {foods.map((food) => (
                        <option key={food._id} value={food._id}>
                          {food.name} ({food.calories} kcal)
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="dash-quick-add__field">
                    <label className="dash-quick-add__label" htmlFor="dash-quick-qty">
                      Servings (100 g)
                    </label>
                    <QuantityStepper
                      id="dash-quick-qty"
                      value={quickQty}
                      onChange={setQuickQty}
                      min={1}
                      disabled={isAdding}
                      ariaLabel="Servings (100 g)"
                    />
                  </div>

                  <button
                    type="submit"
                    className="tp-btn tp-btn--chilli dash-quick-add__btn"
                    disabled={isAdding || !quickFoodId}
                  >
                    <Plus size={16} aria-hidden="true" />
                    <span>{isAdding ? 'Adding...' : 'Add'}</span>
                  </button>
                </div>
              </form>

              {/* Today's Meals beside the Thali */}
              <section className="panel dash-today-list" aria-label="Today's logged foods">
                <div className="panel__head">
                  <h2 className="panel__title">Logged today ({todayTracks.length})</h2>
                  <Link to="/track" className="page-btn page-btn--secondary">
                    Full Timeline
                  </Link>
                </div>

                {todayTracks.length === 0 ? (
                  <div className="state-box state-box--compact">
                    <p className="state-box__title">Nothing logged yet today</p>
                    <p className="state-box__desc">
                      Use Quick add above or browse the catalog to fill your thali.
                    </p>
                  </div>
                ) : (
                  <div className="track-list dash-track-scroll">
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
                              {food ? ` · ${food.servingSize * qty} ${food.servingUnit}` : ''}
                            </span>
                          </div>

                          {food && (
                            <div className="track-item__macros">
                              <span className="macro-chip macro-chip--cal">
                                {Math.round(food.calories * qty)} kcal
                              </span>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>
            </div>
          </section>

          {/* Bento Stats Row */}
          <section className="stats-grid" aria-label="Daily nutrition summary">
            <div className="stat-card stat-card--accent">
              <div className="stat-card__head">
                <span className="stat-card__label">Calories</span>
                <Flame size={16} aria-hidden="true" />
              </div>
              <strong className="stat-card__value">
                <CountUpNumber value={summary.calories} />
                <span className="stat-card__unit">kcal</span>
              </strong>
            </div>

            <div className="stat-card">
              <div className="stat-card__head">
                <span className="stat-card__label">Protein</span>
                <Beef size={16} className="stat-card__icon" aria-hidden="true" />
              </div>
              <strong className="stat-card__value">
                <CountUpNumber value={summary.protein} decimals={1} />
                <span className="stat-card__unit">g</span>
              </strong>
            </div>

            <div className="stat-card">
              <div className="stat-card__head">
                <span className="stat-card__label">Carbs</span>
                <Wheat size={16} className="stat-card__icon" aria-hidden="true" />
              </div>
              <strong className="stat-card__value">
                <CountUpNumber value={summary.carbs} decimals={1} />
                <span className="stat-card__unit">g</span>
              </strong>
            </div>

            <div className="stat-card">
              <div className="stat-card__head">
                <span className="stat-card__label">Fats</span>
                <Activity size={16} className="stat-card__icon" aria-hidden="true" />
              </div>
              <strong className="stat-card__value">
                <CountUpNumber value={summary.fats} decimals={1} />
                <span className="stat-card__unit">g</span>
              </strong>
            </div>

            <div className="stat-card">
              <div className="stat-card__head">
                <span className="stat-card__label">Fiber</span>
                <Leaf size={16} className="stat-card__icon" aria-hidden="true" />
              </div>
              <strong className="stat-card__value">
                <CountUpNumber value={summary.fiber} decimals={1} />
                <span className="stat-card__unit">g</span>
              </strong>
            </div>
          </section>

          {/* Analytics Row */}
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
                    Log meals to see your weekly calorie curve.
                  </p>
                </div>
              ) : (
                <div className="chart-box">
                  <ResponsiveContainer width="100%" height={240}>
                    <AreaChart data={trendData} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" vertical={false} />
                      <XAxis dataKey="label" tick={{ fontSize: 12, fill: 'var(--chart-tick)' }} axisLine={false} tickLine={false} />
                      <YAxis tick={{ fontSize: 12, fill: 'var(--chart-tick)' }} axisLine={false} tickLine={false} />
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
                        stroke={isDark ? '#FFB703' : '#3038E8'}
                        strokeWidth={2.5}
                        fill={isDark ? '#FFB703' : '#3038E8'}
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
                  <p className="panel__subtitle">Share by calories</p>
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
                <div className="donut-wrap donut-wrap--side">
                  <div className="chart-box chart-box--donut">
                    <ResponsiveContainer width="100%" height={200}>
                      <PieChart>
                        <Pie
                          data={macroBreakdown}
                          dataKey="value"
                          nameKey="name"
                          cx="50%"
                          cy="50%"
                          innerRadius={52}
                          outerRadius={80}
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
                          contentStyle={{
                            borderRadius: '12px',
                            border: '2px solid var(--border-ink)',
                            backgroundColor: 'var(--bg-surface)',
                            color: 'var(--text-primary)',
                            fontSize: '13px',
                          }}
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
        </>
      )}
    </div>
  );
}

export default DashboardPage;
