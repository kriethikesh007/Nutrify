import { Suspense, useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  CalendarDays,
  ChevronRight,
  Database,
  LayoutDashboard,
  LogOut,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  ShieldCheck,
  Sun,
  UserCircle,
  Users,
  Utensils,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import NutrifyMark from './NutrifyMark';
import './AppLayout.css';

const SIDEBAR_STORAGE_KEY = 'nutrify:sidebar-collapsed';

const PAGE_TITLES = {
  '/dashboard': { section: 'Today', title: 'Your Thali' },
  '/foods': { section: 'Catalog', title: 'Pick a Dish' },
  '/track': { section: 'History', title: 'Meal Timeline' },
  '/profile': { section: 'You', title: 'Your Stats' },
  '/admin': { section: 'Admin', title: 'Platform Overview' },
  '/admin/users': { section: 'Admin', title: 'User Management' },
  '/admin/foods': { section: 'Admin', title: 'Food Management' },
};

function AppLayout({ children }) {
  const { user, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const [adminSheetOpen, setAdminSheetOpen] = useState(false);
  const [railCollapsed, setRailCollapsed] = useState(() => {
    try {
      return localStorage.getItem(SIDEBAR_STORAGE_KEY) === 'true';
    } catch {
      return false;
    }
  });

  const isAdmin = user?.role === 'admin';
  const pageMeta = PAGE_TITLES[location.pathname] || {
    section: 'Nutrify',
    title: 'Your Thali',
  };

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  const toggleRail = () => {
    setRailCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(SIDEBAR_STORAGE_KEY, String(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  };

  const avatarInitial = (user?.email?.[0] || 'N').toUpperCase();
  const isAdminRoute = location.pathname.startsWith('/admin');

  return (
    <div className={`tp-shell${railCollapsed ? ' tp-shell--collapsed' : ''}`}>
      {/* Desktop Collapsible Rail */}
      <aside
        className="tp-rail"
        aria-label="Primary navigation"
      >
        <div className="tp-rail__head">
          <NavLink
            to={isAdmin ? '/admin' : '/dashboard'}
            className="tp-rail__brand"
            title="Nutrify Home"
          >
            <NutrifyMark size={34} />
            {!railCollapsed && (
              <div className="tp-rail__brand-text">
                <span className="tp-rail__brand-name">Nutrify</span>
                <span className="tp-rail__brand-tag">
                  {isAdmin ? 'Admin console' : 'Thali tracker'}
                </span>
              </div>
            )}
          </NavLink>

          <div className="tp-rail__controls">
            <button
              type="button"
              className="tp-rail__icon-btn tp-rail__icon-btn--mango"
              onClick={toggleTheme}
              aria-label={isDark ? 'Switch to light mode' : 'Switch to Jamun dark mode'}
              title={isDark ? 'Light mode' : 'Jamun dark mode'}
            >
              {isDark ? <Sun size={16} aria-hidden="true" /> : <Moon size={16} aria-hidden="true" />}
            </button>

            <button
              type="button"
              className="tp-rail__collapse"
              onClick={toggleRail}
              aria-label={railCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              aria-expanded={!railCollapsed}
              title={railCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            >
              {railCollapsed ? <PanelLeftOpen size={16} /> : <PanelLeftClose size={16} />}
            </button>
          </div>
        </div>

        <nav className="tp-rail__nav">
          <div className="tp-rail__group">
            {!railCollapsed && <span className="tp-rail__label">Daily</span>}
            <NavLink
              to="/dashboard"
              title="Dashboard"
              className={({ isActive }) =>
                `tp-rail__link${isActive ? ' tp-rail__link--active' : ''}`
              }
            >
              <LayoutDashboard size={18} aria-hidden="true" />
              {!railCollapsed && <span>Dashboard</span>}
            </NavLink>
            <NavLink
              to="/foods"
              title="Food Catalog"
              className={({ isActive }) =>
                `tp-rail__link${isActive ? ' tp-rail__link--active' : ''}`
              }
            >
              <Utensils size={18} aria-hidden="true" />
              {!railCollapsed && <span>Food Catalog</span>}
            </NavLink>
            <NavLink
              to="/track"
              title="Meal Tracking"
              className={({ isActive }) =>
                `tp-rail__link${isActive ? ' tp-rail__link--active' : ''}`
              }
            >
              <CalendarDays size={18} aria-hidden="true" />
              {!railCollapsed && <span>Meal Tracking</span>}
            </NavLink>
          </div>

          {isAdmin && (
            <div className="tp-rail__group">
              {!railCollapsed && <span className="tp-rail__label">Admin</span>}
              <NavLink
                to="/admin"
                end
                title="Admin Overview"
                className={({ isActive }) =>
                  `tp-rail__link${isActive ? ' tp-rail__link--active' : ''}`
                }
              >
                <ShieldCheck size={18} aria-hidden="true" />
                {!railCollapsed && <span>Overview</span>}
              </NavLink>
              <NavLink
                to="/admin/users"
                title="User Management"
                className={({ isActive }) =>
                  `tp-rail__link${isActive ? ' tp-rail__link--active' : ''}`
                }
              >
                <Users size={18} aria-hidden="true" />
                {!railCollapsed && <span>Users</span>}
              </NavLink>
              <NavLink
                to="/admin/foods"
                title="Food Management"
                className={({ isActive }) =>
                  `tp-rail__link${isActive ? ' tp-rail__link--active' : ''}`
                }
              >
                <Database size={18} aria-hidden="true" />
                {!railCollapsed && <span>Foods DB</span>}
              </NavLink>
            </div>
          )}

          <div className="tp-rail__group">
            {!railCollapsed && <span className="tp-rail__label">Account</span>}
            <NavLink
              to="/profile"
              title="Profile"
              className={({ isActive }) =>
                `tp-rail__link${isActive ? ' tp-rail__link--active' : ''}`
              }
            >
              <UserCircle size={18} aria-hidden="true" />
              {!railCollapsed && <span>Profile</span>}
            </NavLink>
          </div>
        </nav>

        <div className="tp-rail__footer">
          <div className="tp-rail__user">
            <div className="tp-rail__avatar" aria-hidden="true">
              {avatarInitial}
            </div>
            {!railCollapsed && (
              <div className="tp-rail__user-info">
                <span className="tp-rail__user-email">{user?.email || 'Member'}</span>
                <span className="tp-rail__user-role">{user?.role || 'user'}</span>
              </div>
            )}
            <button
              type="button"
              className="tp-rail__logout-icon"
              onClick={handleLogout}
              aria-label="Log out"
              title="Log out"
            >
              <LogOut size={15} aria-hidden="true" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="tp-shell__body">
        <header className="tp-topbar">
          <div className="tp-topbar__left">
            <NavLink
              to={isAdmin ? '/admin' : '/dashboard'}
              className="tp-topbar__mobile-brand"
              aria-label="Nutrify Home"
            >
              <NutrifyMark size={30} />
            </NavLink>

            <nav className="tp-topbar__crumb" aria-label="Breadcrumb">
              <span className="tp-topbar__section">{pageMeta.section}</span>
              <ChevronRight size={14} aria-hidden="true" />
              <span className="tp-topbar__title">{pageMeta.title}</span>
            </nav>
          </div>

          <div className="tp-topbar__right">
            <button
              type="button"
              className="tp-topbar__icon-btn tp-topbar__mobile-only"
              onClick={toggleTheme}
              aria-label={isDark ? 'Switch to light mode' : 'Switch to Jamun dark mode'}
            >
              {isDark ? <Sun size={17} /> : <Moon size={17} />}
            </button>

            <NavLink to="/profile" className="tp-topbar__profile">
              <span className="tp-topbar__avatar" aria-hidden="true">
                {avatarInitial}
              </span>
              <span className="tp-topbar__email">{user?.email || 'Member'}</span>
              <span className="tp-topbar__role">{user?.role || 'user'}</span>
            </NavLink>

            <button
              type="button"
              className="tp-topbar__icon-btn tp-topbar__mobile-only"
              onClick={handleLogout}
              aria-label="Log out"
            >
              <LogOut size={17} />
            </button>
          </div>
        </header>

        <main className="tp-shell__main">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
          >
            <Suspense
            fallback={
              <div style={{ padding: '48px 24px', textAlign: 'center', color: 'var(--text-muted)' }}>
                Loading...
              </div>
            }
          >
            {children}
          </Suspense>
          </motion.div>
        </main>
      </div>

      {/* Mobile Floating Admin Popover */}
      {isAdmin && adminSheetOpen && (
        <>
          <div
            className="tp-dock-scrim"
            onClick={() => setAdminSheetOpen(false)}
            aria-hidden="true"
          />
          <div className="tp-admin-popover" role="dialog" aria-label="Admin navigation">
            <div className="tp-admin-popover__head">
              <span>Admin Console</span>
              <button
                type="button"
                className="tp-admin-popover__close"
                onClick={() => setAdminSheetOpen(false)}
                aria-label="Close admin menu"
              >
                <X size={15} />
              </button>
            </div>
            <NavLink
              to="/admin"
              end
              onClick={() => setAdminSheetOpen(false)}
              className={({ isActive }) =>
                `tp-admin-popover__link${isActive ? ' tp-admin-popover__link--active' : ''}`
              }
            >
              <ShieldCheck size={16} />
              <span>Overview</span>
            </NavLink>
            <NavLink
              to="/admin/users"
              onClick={() => setAdminSheetOpen(false)}
              className={({ isActive }) =>
                `tp-admin-popover__link${isActive ? ' tp-admin-popover__link--active' : ''}`
              }
            >
              <Users size={16} />
              <span>Users</span>
            </NavLink>
            <NavLink
              to="/admin/foods"
              onClick={() => setAdminSheetOpen(false)}
              className={({ isActive }) =>
                `tp-admin-popover__link${isActive ? ' tp-admin-popover__link--active' : ''}`
              }
            >
              <Database size={16} />
              <span>Foods DB</span>
            </NavLink>
          </div>
        </>
      )}

      {/* Mobile Floating Dock */}
      <nav className="tp-dock" aria-label="Mobile navigation">
        <NavLink
          to="/dashboard"
          className={({ isActive }) =>
            `tp-dock__item${isActive ? ' tp-dock__item--active' : ''}`
          }
        >
          <LayoutDashboard size={19} aria-hidden="true" />
          <span>Thali</span>
        </NavLink>
        <NavLink
          to="/foods"
          className={({ isActive }) =>
            `tp-dock__item${isActive ? ' tp-dock__item--active' : ''}`
          }
        >
          <Utensils size={19} aria-hidden="true" />
          <span>Foods</span>
        </NavLink>
        <NavLink
          to="/track"
          className={({ isActive }) =>
            `tp-dock__item${isActive ? ' tp-dock__item--active' : ''}`
          }
        >
          <CalendarDays size={19} aria-hidden="true" />
          <span>Track</span>
        </NavLink>
        {isAdmin && (
          <button
            type="button"
            onClick={() => setAdminSheetOpen((prev) => !prev)}
            className={`tp-dock__item${isAdminRoute ? ' tp-dock__item--active' : ''}`}
            aria-expanded={adminSheetOpen}
          >
            <ShieldCheck size={19} aria-hidden="true" />
            <span>Admin</span>
          </button>
        )}
        <NavLink
          to="/profile"
          className={({ isActive }) =>
            `tp-dock__item${isActive ? ' tp-dock__item--active' : ''}`
          }
        >
          <UserCircle size={19} aria-hidden="true" />
          <span>You</span>
        </NavLink>
      </nav>
    </div>
  );
}

export default AppLayout;
