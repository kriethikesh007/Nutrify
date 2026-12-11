import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CalendarDays, LogOut, Shield, UserCheck, Utensils } from 'lucide-react';
import CountUpNumber from '../components/CountUpNumber';
import { useAuth } from '../context/AuthContext';
import { getAllUsers } from '../services/authService';
import { getMyTracks } from '../services/trackService';
import './AppPages.css';

function ProfilePage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [adminUserRecord, setAdminUserRecord] = useState(null);
  const [tracks, setTracks] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!user?.id) return;
    let active = true;

    const tasks = [getMyTracks(user.id).catch(() => [])];
    if (user.role === 'admin') {
      tasks.push(getAllUsers().catch(() => []));
    }

    Promise.all(tasks)
      .then(([trackList, usersList]) => {
        if (!active) return;
        setTracks(Array.isArray(trackList) ? trackList : []);
        if (Array.isArray(usersList)) {
          const match = usersList.find((u) => u._id === user.id || u.email === user.email);
          if (match) setAdminUserRecord(match);
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [user?.id, user?.email, user?.role]);

  const daysTracked = useMemo(() => {
    const uniqueDates = new Set(tracks.map((t) => t.date).filter(Boolean));
    return uniqueDates.size;
  }, [tracks]);

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  const avatarInitial = (
    adminUserRecord?.name?.[0] ||
    user?.email?.[0] ||
    'N'
  ).toUpperCase();

  return (
    <div>
      <div className="page-head">
        <div>
          <h1 className="page-head__title">Your stats</h1>
          <p className="page-head__subtitle">
            Your Nutrify activity and account details.
          </p>
        </div>

        <button
          type="button"
          className="tp-btn tp-btn--chilli"
          onClick={handleLogout}
        >
          <LogOut size={16} aria-hidden="true" />
          <span>Log out</span>
        </button>
      </div>

      <section className="panel tp-profile-hero" aria-label="Your stats">
        <div className="tp-profile-identity">
          <div className="tp-profile-avatar" aria-hidden="true">
            {avatarInitial}
          </div>
          <div className="tp-profile-identity__meta">
            <h2 className="tp-profile-name">
              {adminUserRecord?.name || user?.email?.split('@')[0] || 'Member'}
            </h2>
            <p className="tp-profile-email">{user?.email || '—'}</p>
            <span className="macro-chip">
              {user?.role === 'admin' ? (
                <>
                  <Shield size={13} aria-hidden="true" /> Admin
                </>
              ) : (
                <>
                  <UserCheck size={13} aria-hidden="true" /> Member
                </>
              )}
            </span>
          </div>
        </div>

        <div className="tp-profile-kpis">
          <div className="stat-card stat-card--accent">
            <div className="stat-card__head">
              <span className="stat-card__label">Meals logged</span>
              <Utensils size={16} aria-hidden="true" />
            </div>
            <strong className="stat-card__value">
              {isLoading ? '—' : <CountUpNumber value={tracks.length} />}
            </strong>
          </div>

          <div className="stat-card">
            <div className="stat-card__head">
              <span className="stat-card__label">Days tracked</span>
              <CalendarDays size={16} className="stat-card__icon" aria-hidden="true" />
            </div>
            <strong className="stat-card__value">
              {isLoading ? '—' : <CountUpNumber value={daysTracked} />}
            </strong>
          </div>
        </div>

        {adminUserRecord && (
          <div className="tp-profile-vitals" aria-label="Physical baseline">
            <div className="profile-row">
              <span>Age</span>
              <strong>{adminUserRecord.age} years</strong>
            </div>
            <div className="profile-row">
              <span>Height</span>
              <strong>{adminUserRecord.height} cm</strong>
            </div>
            <div className="profile-row">
              <span>Weight</span>
              <strong>{adminUserRecord.weight} kg</strong>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}

export default ProfilePage;
