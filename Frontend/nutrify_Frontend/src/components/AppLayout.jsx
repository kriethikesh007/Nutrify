import { useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  CalendarDays,
  ChevronRight,
  Database,
  LayoutDashboard,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  ShieldCheck,
  UserCircle,
  Users,
  Utensils,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import './AppLayout.css';

const PAGE_TITLES = {
  '/dashboard': { section: 'Workspace', title: 'Daily Dashboard' },
  '/foods': { section: 'Workspace', title: 'Food Catalog' },
  '/track': { section: 'Workspace', title: 'Meal Tracking & History' },
  '/profile': { section: 'Account', title: 'Profile & Session' },
  '/admin': { section: 'Admin Console', title: 'Admin Overview' },
  '/admin/users': { section: 'Admin Console', title: 'User Management' },
  '/admin/foods': { section: 'Admin Console', title: 'Food Management' },
};

function NutrifyLogo() {
  return (
    <svg
      width="30"
      height="30"
      viewBox="0 0 28 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <rect width="28" height="28" rx="8" fill="#1B4332" />
      <path
        d="M20.5 7.5C15.5 7.5 11.2 9.8 9.3 13.9C8.2 16.3 8.4 18.8 9.2 20.5C11.1 20.8 13.8 20.5 16.1 19C19.6 16.7 20.7 12.1 20.5 7.5Z"
        fill="#C7D98B"
      />
      <path
        d="M8.5 20.5C10.8 16.8 13.9 13.9 18 11.5"
        stroke="#173A2B"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
    </svg>
  );
}

const SIDEBAR_STORAGE_KEY = 'nutrify:sidebar-collapsed';

function AppLayout({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(() => {
    try {
      return localStorage.getItem(SIDEBAR_STORAGE_KEY) === 'true';
    } catch {
      return false;
    }
  });

  const isAdmin = user?.role === 'admin';
  const pageMeta = PAGE_TITLES[location.pathname] || {
    section: 'Nutrify',
    title: 'Nutrition Workspace',
  };

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  const closeSidebar = () => setSidebarOpen(false);
  const toggleDesktopSidebar = () => {
    setSidebarCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(SIDEBAR_STORAGE_KEY, String(next));
      } catch {
        // Ignore storage errors in restricted environments
      }
      return next;
    });
  };
  const avatarInitial = (user?.email?.[0] || 'N').toUpperCase();

  return (
    <div className={`shell${sidebarCollapsed ? ' shell--sidebar-collapsed' : ''}`}>
      {sidebarOpen && (
        <div
          className="shell-scrim"
          onClick={closeSidebar}
          aria-hidden="true"
        />
      )}

      <aside
        className={`shell-sidebar${sidebarOpen ? ' shell-sidebar--open' : ''}`}
        aria-label="Primary sidebar"
      >
        <div className="sidebar-head">
          <NavLink
            to={isAdmin ? '/admin' : '/dashboard'}
            className="sidebar-brand"
            onClick={closeSidebar}
          >
            <NutrifyLogo />
            <div className="sidebar-brand__text">
              <span className="sidebar-brand__name">Nutrify</span>
              <span className="sidebar-brand__tag">
                {isAdmin ? 'Admin Console' : 'Nutrition Tracker'}
              </span>
            </div>
          </NavLink>

          <button
            type="button"
            className="sidebar-collapse-btn"
            onClick={toggleDesktopSidebar}
            aria-label="Close sidebar"
            title="Close sidebar"
          >
            <PanelLeftClose size={17} />
          </button>

          <button
            type="button"
            className="sidebar-close"
            onClick={closeSidebar}
            aria-label="Close navigation menu"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="sidebar-nav">
          <div className="sidebar-group">
            <span className="sidebar-group__label">Nutrition</span>
            <NavLink
              to="/dashboard"
              onClick={closeSidebar}
              className={({ isActive }) =>
                `sidebar-link${isActive ? ' sidebar-link--active' : ''}`
              }
            >
              <LayoutDashboard size={18} aria-hidden="true" />
              <span>Dashboard</span>
            </NavLink>
            <NavLink
              to="/foods"
              onClick={closeSidebar}
              className={({ isActive }) =>
                `sidebar-link${isActive ? ' sidebar-link--active' : ''}`
              }
            >
              <Utensils size={18} aria-hidden="true" />
              <span>Food Catalog</span>
            </NavLink>
            <NavLink
              to="/track"
              onClick={closeSidebar}
              className={({ isActive }) =>
                `sidebar-link${isActive ? ' sidebar-link--active' : ''}`
              }
            >
              <CalendarDays size={18} aria-hidden="true" />
              <span>Meal Tracking</span>
            </NavLink>
          </div>

          {isAdmin && (
            <div className="sidebar-group">
              <span className="sidebar-group__label">Administration</span>
              <NavLink
                to="/admin"
                end
                onClick={closeSidebar}
                className={({ isActive }) =>
                  `sidebar-link${isActive ? ' sidebar-link--active' : ''}`
                }
              >
                <ShieldCheck size={18} aria-hidden="true" />
                <span>Admin Overview</span>
              </NavLink>
              <NavLink
                to="/admin/users"
                onClick={closeSidebar}
                className={({ isActive }) =>
                  `sidebar-link${isActive ? ' sidebar-link--active' : ''}`
                }
              >
                <Users size={18} aria-hidden="true" />
                <span>User Management</span>
              </NavLink>
              <NavLink
                to="/admin/foods"
                onClick={closeSidebar}
                className={({ isActive }) =>
                  `sidebar-link${isActive ? ' sidebar-link--active' : ''}`
                }
              >
                <Database size={18} aria-hidden="true" />
                <span>Food Management</span>
              </NavLink>
            </div>
          )}

          <div className="sidebar-group">
            <span className="sidebar-group__label">Account</span>
            <NavLink
              to="/profile"
              onClick={closeSidebar}
              className={({ isActive }) =>
                `sidebar-link${isActive ? ' sidebar-link--active' : ''}`
              }
            >
              <UserCircle size={18} aria-hidden="true" />
              <span>Profile</span>
            </NavLink>
          </div>
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-user">
            <div className="sidebar-user__avatar" aria-hidden="true">
              {avatarInitial}
            </div>
            <div className="sidebar-user__info">
              <span className="sidebar-user__email">{user?.email || 'Member'}</span>
              <span className="sidebar-user__role">{user?.role || 'user'}</span>
            </div>
          </div>

          <button
            type="button"
            className="sidebar-logout"
            onClick={handleLogout}
          >
            <LogOut size={16} aria-hidden="true" />
            <span>Log out</span>
          </button>
        </div>
      </aside>

      <div className="shell-body">
        <header className="shell-topbar">
          <div className="topbar-left">
            <button
              type="button"
              className="topbar-menu-btn"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation menu"
            >
              <Menu size={20} />
            </button>

            {sidebarCollapsed && (
              <button
                type="button"
                className="topbar-sidebar-toggle"
                onClick={toggleDesktopSidebar}
                aria-label="Open sidebar"
                aria-expanded={false}
                title="Open sidebar"
              >
                <PanelLeftOpen size={17} />
                <span>Menu</span>
              </button>
            )}

            <nav className="topbar-breadcrumb" aria-label="Breadcrumb">
              <span className="topbar-breadcrumb__section">{pageMeta.section}</span>
              <ChevronRight size={14} aria-hidden="true" />
              <span className="topbar-breadcrumb__current">{pageMeta.title}</span>
            </nav>
          </div>

          <NavLink to="/profile" className="topbar-profile">
            <span className="topbar-profile__avatar" aria-hidden="true">
              {avatarInitial}
            </span>
            <span className="topbar-profile__email">{user?.email || 'Member'}</span>
            <span className="topbar-profile__role">{user?.role || 'user'}</span>
          </NavLink>
        </header>

        <main className="shell-main">{children}</main>
      </div>
    </div>
  );
}

export default AppLayout;
