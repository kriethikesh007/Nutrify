import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import LoginVisual from '../components/LoginVisual';
import { registerUser } from '../services/authService';
import './LoginPage.css';
import './RegisterPage.css';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateRegistration(values) {
  const errors = {};

  if (!values.name.trim() || values.name.trim().length < 3) {
    errors.name = 'Name must be at least 3 characters.';
  }

  const age = Number(values.age);
  if (!values.age || !Number.isFinite(age) || age < 15) {
    errors.age = 'Age must be at least 15.';
  }

  if (!values.email.trim() || !EMAIL_REGEX.test(values.email.trim())) {
    errors.email = 'Please enter a valid email address.';
  }

  if (!values.password || values.password.length < 4) {
    errors.password = 'Password must be at least 4 characters.';
  }

  const height = Number(values.height);
  if (!values.height || !Number.isFinite(height) || height < 100) {
    errors.height = 'Height must be at least 100 cm.';
  }

  const weight = Number(values.weight);
  if (!values.weight || !Number.isFinite(weight) || weight < 30) {
    errors.weight = 'Weight must be at least 30 kg.';
  }

  return errors;
}

function getBmiSummary(heightCm, weightKg) {
  const h = Number(heightCm);
  const w = Number(weightKg);
  if (!Number.isFinite(h) || !Number.isFinite(w) || h < 100 || w < 30) {
    return null;
  }
  const meters = h / 100;
  const bmi = w / (meters * meters);
  if (!Number.isFinite(bmi)) return null;

  let label = 'Healthy range';
  if (bmi < 18.5) label = 'Underweight';
  else if (bmi >= 25 && bmi < 30) label = 'Overweight';
  else if (bmi >= 30) label = 'Obese range';

  return {
    value: bmi.toFixed(1),
    label,
  };
}

function UserIcon() {
  return (
    <svg
      width="17"
      height="17"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="8" r="4" />
      <path d="M20 21a8 8 0 1 0-16 0" />
    </svg>
  );
}

function MailIcon() {
  return (
    <svg
      width="17"
      height="17"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="2" y="4" width="20" height="16" rx="3" />
      <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
    </svg>
  );
}

function LockIcon() {
  return (
    <svg
      width="17"
      height="17"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="3" y="11" width="18" height="11" rx="2" />
      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
    </svg>
  );
}

function EyeIcon({ visible }) {
  if (visible) {
    return (
      <svg
        width="17"
        height="17"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" />
        <circle cx="12" cy="12" r="3" />
      </svg>
    );
  }

  return (
    <svg
      width="17"
      height="17"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24" />
      <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c6.5 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68" />
      <path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3.5 7 10 7a9.74 9.74 0 0 0 5.39-1.61" />
      <line x1="2" y1="2" x2="22" y2="22" />
    </svg>
  );
}

function RegisterPage() {
  const redirectTimerRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    return () => {
      if (redirectTimerRef.current) {
        clearTimeout(redirectTimerRef.current);
      }
    };
  }, []);

  const [form, setForm] = useState({
    name: '',
    age: '',
    email: '',
    password: '',
    height: '',
    weight: '',
    role: 'user',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [status, setStatus] = useState(null);

  const bmiSummary = useMemo(
    () => getBmiSummary(form.height, form.weight),
    [form.height, form.weight]
  );

  const handleChange = (field) => (event) => {
    const value = event.target.value;
    setForm((prev) => ({ ...prev, [field]: value }));
    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: '' }));
    }
    if (status) {
      setStatus(null);
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const errors = validateRegistration(form);
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setStatus(null);
      return;
    }

    setFieldErrors({});
    setStatus(null);
    setIsLoading(true);

    try {
      const res = await registerUser(form);
      setStatus({
        type: 'success',
        message: `${res.message}! Redirecting to sign in...`,
      });
      redirectTimerRef.current = setTimeout(() => {
        navigate('/login', { replace: true });
      }, 1100);
    } catch (error) {
      setStatus({
        type: 'error',
        message: error.message || 'Registration failed. Please try again.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="auth-shell">
      <div className="auth-shell__visual">
        <LoginVisual mode="register" />
      </div>

      <section className="auth-shell__panel" aria-label="Nutrify Registration">
        <div className="auth-card auth-card--wide">
          <nav className="auth-tabs" aria-label="Authentication mode">
            <Link to="/login" className="auth-tab">
              Sign in
            </Link>
            <Link to="/register" className="auth-tab auth-tab--active" aria-current="page">
              Create account
            </Link>
          </nav>

          <header className="auth-header">
            <h1 className="auth-header__title">Create your account</h1>
            <p className="auth-header__subtitle">
              Set up your profile to start tracking meals and daily macros.
            </p>
          </header>

          <form className="auth-form" onSubmit={handleSubmit} noValidate>
            <div className="register-grid register-grid--name-age">
              <div className="auth-field">
                <label className="auth-field__label" htmlFor="reg-name">
                  Full name
                </label>
                <div className="auth-input-wrap">
                  <span className="auth-input-wrap__icon">
                    <UserIcon />
                  </span>
                  <input
                    id="reg-name"
                    type="text"
                    autoComplete="name"
                    placeholder="Alex Morgan"
                    value={form.name}
                    onChange={handleChange('name')}
                    disabled={isLoading}
                    aria-invalid={Boolean(fieldErrors.name)}
                    className={`auth-input auth-input--with-icon${
                      fieldErrors.name ? ' auth-input--error' : ''
                    }`}
                  />
                </div>
                {fieldErrors.name && (
                  <p className="auth-field__error" role="alert">
                    {fieldErrors.name}
                  </p>
                )}
              </div>

              <div className="auth-field">
                <label className="auth-field__label" htmlFor="reg-age">
                  Age
                </label>
                <input
                  id="reg-age"
                  type="number"
                  min="15"
                  placeholder="25"
                  value={form.age}
                  onChange={handleChange('age')}
                  disabled={isLoading}
                  aria-invalid={Boolean(fieldErrors.age)}
                  className={`auth-input${
                    fieldErrors.age ? ' auth-input--error' : ''
                  }`}
                />
                {fieldErrors.age && (
                  <p className="auth-field__error" role="alert">
                    {fieldErrors.age}
                  </p>
                )}
              </div>
            </div>

            <div className="auth-field">
              <label className="auth-field__label" htmlFor="reg-email">
                Email address
              </label>
              <div className="auth-input-wrap">
                <span className="auth-input-wrap__icon">
                  <MailIcon />
                </span>
                <input
                  id="reg-email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={form.email}
                  onChange={handleChange('email')}
                  disabled={isLoading}
                  aria-invalid={Boolean(fieldErrors.email)}
                  className={`auth-input auth-input--with-icon${
                    fieldErrors.email ? ' auth-input--error' : ''
                  }`}
                />
              </div>
              {fieldErrors.email && (
                <p className="auth-field__error" role="alert">
                  {fieldErrors.email}
                </p>
              )}
            </div>

            <div className="auth-field">
              <label className="auth-field__label" htmlFor="reg-password">
                Password
              </label>
              <div className="auth-input-wrap">
                <span className="auth-input-wrap__icon">
                  <LockIcon />
                </span>
                <input
                  id="reg-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  placeholder="Min 4 characters"
                  value={form.password}
                  onChange={handleChange('password')}
                  disabled={isLoading}
                  aria-invalid={Boolean(fieldErrors.password)}
                  className={`auth-input auth-input--with-icon auth-input--with-toggle${
                    fieldErrors.password ? ' auth-input--error' : ''
                  }`}
                />
                <button
                  type="button"
                  className="auth-input-wrap__toggle"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  aria-pressed={showPassword}
                  disabled={isLoading}
                >
                  <EyeIcon visible={showPassword} />
                </button>
              </div>
              {fieldErrors.password && (
                <p className="auth-field__error" role="alert">
                  {fieldErrors.password}
                </p>
              )}
            </div>

            <div className="register-grid register-grid--three">
              <div className="auth-field">
                <label className="auth-field__label" htmlFor="reg-height">
                  Height (cm)
                </label>
                <input
                  id="reg-height"
                  type="number"
                  min="100"
                  placeholder="172"
                  value={form.height}
                  onChange={handleChange('height')}
                  disabled={isLoading}
                  aria-invalid={Boolean(fieldErrors.height)}
                  className={`auth-input${
                    fieldErrors.height ? ' auth-input--error' : ''
                  }`}
                />
                {fieldErrors.height && (
                  <p className="auth-field__error" role="alert">
                    {fieldErrors.height}
                  </p>
                )}
              </div>

              <div className="auth-field">
                <label className="auth-field__label" htmlFor="reg-weight">
                  Weight (kg)
                </label>
                <input
                  id="reg-weight"
                  type="number"
                  min="30"
                  placeholder="68"
                  value={form.weight}
                  onChange={handleChange('weight')}
                  disabled={isLoading}
                  aria-invalid={Boolean(fieldErrors.weight)}
                  className={`auth-input${
                    fieldErrors.weight ? ' auth-input--error' : ''
                  }`}
                />
                {fieldErrors.weight && (
                  <p className="auth-field__error" role="alert">
                    {fieldErrors.weight}
                  </p>
                )}
              </div>

              <div className="auth-field">
                <label className="auth-field__label" htmlFor="reg-role">
                  Role
                </label>
                <select
                  id="reg-role"
                  value={form.role}
                  onChange={handleChange('role')}
                  disabled={isLoading}
                  className="auth-input register-select"
                >
                  <option value="user">User</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
            </div>

            {bmiSummary && (
              <div className="register-bmi-pill" aria-live="polite">
                <span className="register-bmi-pill__dot" aria-hidden="true" />
                <span>
                  Baseline BMI: <strong>{bmiSummary.value}</strong> &middot; {bmiSummary.label}
                </span>
              </div>
            )}

            {status && (
              <div
                className={`auth-status auth-status--${status.type}`}
                role="alert"
                aria-live="polite"
              >
                {status.message}
              </div>
            )}

            <button
              type="submit"
              className="auth-submit"
              disabled={isLoading}
            >
              {isLoading ? (
                <span className="auth-submit__loading">
                  <span className="auth-submit__spinner" aria-hidden="true" />
                  Creating account...
                </span>
              ) : (
                <>
                  <span>Create account</span>
                  <svg
                    width="17"
                    height="17"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.1"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M5 12h14" />
                    <path d="m12 5 7 7-7 7" />
                  </svg>
                </>
              )}
            </button>
          </form>

          <p className="auth-footer-link">
            Already have an account?{' '}
            <Link to="/login" className="auth-footer-link__anchor">
              Log in
            </Link>
          </p>
        </div>

        <footer className="auth-copyright">
          <span>&copy; {new Date().getFullYear()} Nutrify &middot; Eat mindfully, track daily.</span>
        </footer>
      </section>
    </main>
  );
}

export default RegisterPage;
