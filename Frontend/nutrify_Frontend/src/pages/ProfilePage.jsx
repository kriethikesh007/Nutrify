import { useEffect, useState } from 'react';
import { Shield, UserCheck, Info } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getAllUsers } from '../services/authService';
import './AppPages.css';

function ProfilePage() {
  const { user } = useAuth();
  const [adminUserRecord, setAdminUserRecord] = useState(null);
  const [isLoading, setIsLoading] = useState(user?.role === 'admin');

  useEffect(() => {
    if (user?.role !== 'admin') return;
    let active = true;

    getAllUsers()
      .then((users) => {
        if (!active) return;
        const match = users.find((u) => u._id === user.id || u.email === user.email);
        if (match) setAdminUserRecord(match);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [user?.id, user?.email, user?.role]);

  return (
    <div>
      <div className="page-head">
        <div>
          <span className="page-head__eyebrow">Account</span>
          <h1 className="page-head__title">Profile &amp; Session</h1>
          <p className="page-head__subtitle">
            Account details decoded from your authenticated Nutrify session.
          </p>
        </div>
      </div>

      <div className="profile-grid">
        <section className="panel">
          <div className="panel__head">
            <h2 className="panel__title">Session Identity</h2>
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

          <div className="profile-list">
            <div className="profile-row">
              <span>Email Address</span>
              <strong>{user?.email || '—'}</strong>
            </div>
            <div className="profile-row">
              <span>Account Role</span>
              <strong style={{ textTransform: 'capitalize' }}>{user?.role || 'user'}</strong>
            </div>
            <div className="profile-row">
              <span>User ID</span>
              <code>{user?.id || '—'}</code>
            </div>

            {isLoading && (
              <div className="profile-row">
                <span>Loading extended profile...</span>
              </div>
            )}

            {adminUserRecord && (
              <>
                <div className="profile-row">
                  <span>Full Name</span>
                  <strong>{adminUserRecord.name}</strong>
                </div>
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
              </>
            )}
          </div>
        </section>

        <section className="panel">
          <div className="panel__head">
            <h2 className="panel__title">Backend Profile Support</h2>
            <Info size={18} color="#556159" aria-hidden="true" />
          </div>
          <p className="profile-note">
            Your Nutrify backend stores <strong>name, age, email, height, weight, and role</strong> during
            registration, and issues a JWT containing <strong>id, role, and email</strong> on sign-in.
          </p>
          <p className="profile-note">
            A dedicated non-admin <code>GET /me</code> or profile-update endpoint is not currently exposed by the backend,
            so profile editing is intentionally disabled to stay 100% aligned with the existing API.
          </p>
        </section>
      </div>
    </div>
  );
}

export default ProfilePage;
