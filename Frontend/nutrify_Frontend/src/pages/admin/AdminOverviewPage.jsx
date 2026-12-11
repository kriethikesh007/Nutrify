import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Database, Leaf, ShieldCheck, Users, Utensils } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { getAllUsers } from '../../services/authService';
import { getAllFoods } from '../../services/foodService';
import '../AppPages.css';

const CATEGORY_COLORS = ['#3038E8', '#0F9D62', '#FFB703', '#FF4A2E', '#FFE1EA', '#6D6599'];

function AdminOverviewPage() {
  const { isDark } = useTheme();
  const [users, setUsers] = useState([]);
  const [foods, setFoods] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadTick, setReloadTick] = useState(0);

  const reload = useCallback(() => {
    setIsLoading(true);
    setError('');
    setReloadTick((t) => t + 1);
  }, []);

  useEffect(() => {
    let active = true;

    Promise.all([getAllUsers(), getAllFoods()])
      .then(([allUsers, allFoods]) => {
        if (!active) return;
        setUsers(allUsers);
        setFoods(allFoods);
        setError('');
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message || 'Failed to load admin overview.');
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [reloadTick]);

  const roleCounts = useMemo(() => {
    const admins = users.filter((u) => u.role === 'admin').length;
    return { admins, members: users.length - admins };
  }, [users]);

  const vegCounts = useMemo(() => {
    const veg = foods.filter((f) => f.foodType === 'Vegetarian').length;
    return { veg, nonVeg: foods.length - veg };
  }, [foods]);

  const categoryDistribution = useMemo(() => {
    const counts = new Map();
    for (const food of foods) {
      const cat = food.category || 'Uncategorized';
      counts.set(cat, (counts.get(cat) || 0) + 1);
    }
    return Array.from(counts.entries())
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 6);
  }, [foods]);

  const registrationTrend = useMemo(() => {
    const map = new Map();
    for (const u of users) {
      if (!u.createdAt) continue;
      const d = new Date(u.createdAt);
      if (Number.isNaN(d.getTime())) continue;
      const key = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      map.set(key, (map.get(key) || 0) + 1);
    }
    return Array.from(map.entries()).map(([date, count]) => ({ date, count }));
  }, [users]);

  const topFoodsNutrition = useMemo(() => {
    return [...foods]
      .sort((a, b) => (b.calories || 0) - (a.calories || 0))
      .slice(0, 7)
      .map((f) => ({
        name: f.name,
        calories: f.calories || 0,
        protein: f.protein || 0,
      }));
  }, [foods]);

  return (
    <div>
      <div className="page-head">
        <div>
          <h1 className="page-head__title">Platform Overview</h1>
          <p className="page-head__subtitle">
            Real-time metrics and analytics derived from registered users and the food database.
          </p>
        </div>

        <div className="page-head__actions">
          <Link to="/admin/users" className="page-btn page-btn--secondary">
            <Users size={16} aria-hidden="true" />
            <span>Manage Users</span>
          </Link>
          <Link to="/admin/foods" className="page-btn">
            <Database size={16} aria-hidden="true" />
            <span>Manage Foods</span>
          </Link>
        </div>
      </div>

      {isLoading ? (
        <div className="state-box">
          <p className="state-box__title">Loading admin analytics...</p>
        </div>
      ) : error ? (
        <div className="state-box state-box--error" role="alert">
          <p className="state-box__title">Unable to load admin overview</p>
          <p className="state-box__desc">{error}</p>
          <button type="button" className="page-btn" onClick={reload}>
            Retry
          </button>
        </div>
      ) : (
        <>
          <section className="stats-grid stats-grid--four" aria-label="Admin platform metrics">
            <div className="stat-card stat-card--accent">
              <div className="stat-card__head">
                <span className="stat-card__label">Total Users</span>
                <Users size={16} aria-hidden="true" />
              </div>
              <strong className="stat-card__value">{users.length}</strong>
              <span className="stat-card__sub">
                {roleCounts.members} {roleCounts.members === 1 ? 'member' : 'members'} &middot; {roleCounts.admins} {roleCounts.admins === 1 ? 'admin' : 'admins'}
              </span>
            </div>

            <div className="stat-card">
              <div className="stat-card__head">
                <span className="stat-card__label">Food Records</span>
                <Utensils size={16} className="stat-card__icon" aria-hidden="true" />
              </div>
              <strong className="stat-card__value">{foods.length}</strong>
              <span className="stat-card__sub">Available in catalog</span>
            </div>

            <div className="stat-card">
              <div className="stat-card__head">
                <span className="stat-card__label">Vegetarian</span>
                <Leaf size={16} className="stat-card__icon" aria-hidden="true" />
              </div>
              <strong className="stat-card__value">{vegCounts.veg}</strong>
              <span className="stat-card__sub">Plant-based items</span>
            </div>

            <div className="stat-card">
              <div className="stat-card__head">
                <span className="stat-card__label">Non-Vegetarian</span>
                <ShieldCheck size={16} className="stat-card__icon" aria-hidden="true" />
              </div>
              <strong className="stat-card__value">{vegCounts.nonVeg}</strong>
              <span className="stat-card__sub">Animal-protein items</span>
            </div>
          </section>

          <section className="charts-grid" aria-label="Admin analytics charts">
            <div className="panel chart-panel">
              <div className="panel__head">
                <div>
                  <h2 className="panel__title">Food Distribution by Category</h2>
                  <p className="panel__subtitle">Top categories in the food database</p>
                </div>
              </div>

              {categoryDistribution.length === 0 ? (
                <div className="state-box state-box--compact">
                  <p className="state-box__title">No food records yet</p>
                </div>
              ) : (
                <div className="donut-wrap donut-wrap--side">
                  <div className="chart-box chart-box--donut">
                    <ResponsiveContainer width="100%" height={200}>
                      <PieChart>
                        <Pie
                          data={categoryDistribution}
                          dataKey="value"
                          nameKey="name"
                          cx="50%"
                          cy="50%"
                          innerRadius={52}
                          outerRadius={80}
                          paddingAngle={3}
                        >
                          {categoryDistribution.map((entry, idx) => (
                            <Cell
                              key={entry.name}
                              fill={CATEGORY_COLORS[idx % CATEGORY_COLORS.length]}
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
                          formatter={(val, name) => [`${val} items`, name]}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>

                  <div className="donut-legend">
                    {categoryDistribution.map((cat, idx) => (
                      <div key={cat.name} className="donut-legend__row">
                        <span
                          className="donut-legend__dot"
                          style={{ background: CATEGORY_COLORS[idx % CATEGORY_COLORS.length] }}
                        />
                        <span className="donut-legend__name">{cat.name}</span>
                        <strong className="donut-legend__val">{cat.value}</strong>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="panel chart-panel">
              <div className="panel__head">
                <div>
                  <h2 className="panel__title">User Registrations by Date</h2>
                  <p className="panel__subtitle">Derived from user account timestamps</p>
                </div>
              </div>

              {registrationTrend.length === 0 ? (
                <div className="state-box state-box--compact">
                  <p className="state-box__title">No user registration timestamps available</p>
                </div>
              ) : (
                <div className="chart-box">
                  <ResponsiveContainer width="100%" height={220}>
                    <BarChart data={registrationTrend} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" vertical={false} />
                    <XAxis dataKey="date" tick={{ fontSize: 12, fill: 'var(--chart-tick)' }} axisLine={false} tickLine={false} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: 'var(--chart-tick)' }} axisLine={false} tickLine={false} />
                    <Tooltip
                      contentStyle={{
                        borderRadius: '12px',
                        border: '2px solid var(--border-ink)',
                        backgroundColor: 'var(--bg-surface)',
                        color: 'var(--text-primary)',
                        fontSize: '13px',
                      }}
                      formatter={(val) => [`${val} users`, 'Registered']}
                    />
                    <Bar dataKey="count" fill={isDark ? '#FFB703' : '#3038E8'} radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>
          </section>

          <section className="panel chart-panel">
            <div className="panel__head">
              <div>
                <h2 className="panel__title">Highest Calorie Foods Comparison</h2>
                <p className="panel__subtitle">Calories (kcal) per serving across top foods</p>
              </div>
            </div>

            {topFoodsNutrition.length === 0 ? (
              <div className="state-box state-box--compact">
                <p className="state-box__title">No food items available for comparison</p>
              </div>
            ) : (
              <div className="chart-box">
                <ResponsiveContainer width="100%" height={Math.max(240, topFoodsNutrition.length * 40)}>
                  <BarChart
                    data={topFoodsNutrition}
                    layout="vertical"
                    margin={{ top: 6, right: 20, left: 10, bottom: 6 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" horizontal={false} />
                    <XAxis type="number" tick={{ fontSize: 12, fill: 'var(--chart-tick)' }} axisLine={false} tickLine={false} />
                    <YAxis
                      type="category"
                      dataKey="name"
                      width={136}
                      tick={{ fontSize: 12, fill: 'var(--chart-tick)', fontWeight: 600 }}
                      axisLine={false}
                      tickLine={false}
                    />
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
                    <Bar dataKey="calories" fill={isDark ? '#FFB703' : '#3038E8'} radius={[0, 6, 6, 0]} barSize={22} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}

export default AdminOverviewPage;
