import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Lock, Mail, Moon, Sun } from 'lucide-react';
import LoginVisual from '../components/LoginVisual';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { loginUser } from '../services/authService';
import './LoginPage.css';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateCredentials({ email, password }) {
  const errors = {};
  const trimmedEmail = email.trim();

  if (!trimmedEmail) {
    errors.email = 'Email address is required.';
  } else if (!EMAIL_REGEX.test(trimmedEmail)) {
    errors.email = 'Please enter a valid email address.';
  }

  if (!password) {
    errors.password = 'Password is required.';
  }

  return errors;
}

function LoginPage() {
  const navigate = useNavigate();
  const { setSessionToken } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const navTimerRef = useRef(null);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [focusField, setFocusField] = useState(null);
  const [spinSuccess, setSpinSuccess] = useState(false);
  const [shakeKey, setShakeKey] = useState(0);
  const [fieldErrors, setFieldErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [status, setStatus] = useState(null);

  useEffect(() => {
    return () => {
      if (navTimerRef.current) clearTimeout(navTimerRef.current);
    };
  }, []);

  const handleEmailChange = (event) => {
    setEmail(event.target.value);
    if (fieldErrors.email) setFieldErrors((prev) => ({ ...prev, email: '' }));
    if (status) setStatus(null);
  };

  const handlePasswordChange = (event) => {
    setPassword(event.target.value);
    if (fieldErrors.password) setFieldErrors((prev) => ({ ...prev, password: '' }));
    if (status) setStatus(null);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const errors = validateCredentials({ email, password });
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setStatus(null);
      setShakeKey((k) => k + 1);
      return;
    }

    setFieldErrors({});
    setStatus(null);
    setIsLoading(true);

    try {
      const result = await loginUser({ email, password });
      setSpinSuccess(true);
      navTimerRef.current = setTimeout(() => {
        setSessionToken(result.token);
        navigate('/dashboard', { replace: true });
      }, 480);
    } catch (error) {
      setShakeKey((k) => k + 1);
      setStatus({
        type: 'error',
        message: error.message || 'Unable to sign in. Please try again.',
      });
      setIsLoading(false);
    }
  };

  const lidClosed = focusField === 'password' && !showPassword;

  return (
    <main className="tp-auth-shell">
      <div className="tp-auth-shell__hero">
        <LoginVisual
          focusField={focusField}
          lidClosed={lidClosed}
          spinSuccess={spinSuccess}
          shakeKey={shakeKey}
        />
      </div>

      <section className="tp-auth-shell__form-pane" aria-label="Nutrify Login">
        <div className="tp-auth-pane-top">
          <button
            type="button"
            className="tp-auth-theme-btn"
            onClick={toggleTheme}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to Jamun dark mode'}
            title={isDark ? 'Light mode' : 'Jamun dark mode'}
          >
            {isDark ? <Sun size={17} /> : <Moon size={17} />}
          </button>
        </div>

        <div className="tp-auth-form-box">
          <nav className="tp-auth-tabs" aria-label="Authentication mode">
            <Link to="/login" className="tp-auth-tab tp-auth-tab--active" aria-current="page">
              Log in
            </Link>
            <Link to="/register" className="tp-auth-tab">
              Sign up
            </Link>
          </nav>

          <header className="tp-auth-header">
            <h1 className="tp-auth-header__title">Welcome back</h1>
            <p className="tp-auth-header__subtitle">
              Sign in to see what&apos;s on your plate today.
            </p>
          </header>

          <form className="tp-auth-form" onSubmit={handleSubmit} noValidate>
            <div className="tp-auth-field">
              <label className="tp-auth-field__label" htmlFor="login-email">
                Email address
              </label>
              <div className="tp-auth-input-wrap">
                <span className="tp-auth-input-wrap__icon">
                  <Mail size={17} aria-hidden="true" />
                </span>
                <input
                  id="login-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={handleEmailChange}
                  onFocus={() => setFocusField('email')}
                  onBlur={() => setFocusField((prev) => (prev === 'email' ? null : prev))}
                  disabled={isLoading}
                  aria-invalid={Boolean(fieldErrors.email)}
                  aria-describedby={fieldErrors.email ? 'login-email-error' : undefined}
                  className={`tp-auth-input tp-auth-input--with-icon${
                    fieldErrors.email ? ' tp-auth-input--error' : ''
                  }`}
                />
              </div>
              {fieldErrors.email && (
                <p id="login-email-error" className="tp-auth-field__error" role="alert">
                  {fieldErrors.email}
                </p>
              )}
            </div>

            <div className="tp-auth-field">
              <label className="tp-auth-field__label" htmlFor="login-password">
                Password
              </label>
              <div className="tp-auth-input-wrap">
                <span className="tp-auth-input-wrap__icon">
                  <Lock size={17} aria-hidden="true" />
                </span>
                <input
                  id="login-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={handlePasswordChange}
                  onFocus={() => setFocusField('password')}
                  onBlur={() => setFocusField((prev) => (prev === 'password' ? null : prev))}
                  disabled={isLoading}
                  aria-invalid={Boolean(fieldErrors.password)}
                  aria-describedby={
                    fieldErrors.password ? 'login-password-error' : undefined
                  }
                  className={`tp-auth-input tp-auth-input--with-icon tp-auth-input--with-toggle${
                    fieldErrors.password ? ' tp-auth-input--error' : ''
                  }`}
                />
                <button
                  type="button"
                  className="tp-auth-input-wrap__toggle"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  aria-pressed={showPassword}
                  disabled={isLoading}
                >
                  {showPassword ? <Eye size={17} /> : <EyeOff size={17} />}
                </button>
              </div>
              {fieldErrors.password && (
                <p id="login-password-error" className="tp-auth-field__error" role="alert">
                  {fieldErrors.password}
                </p>
              )}
            </div>

            {status && (
              <div
                className={`tp-auth-status tp-auth-status--${status.type}`}
                role="alert"
                aria-live="polite"
              >
                {status.message}
              </div>
            )}

            <button
              type="submit"
              className="tp-btn tp-btn--chilli tp-auth-submit"
              disabled={isLoading}
            >
              {isLoading ? 'Signing in...' : 'Log in'}
            </button>
          </form>

          <p className="tp-auth-switch">
            New to Nutrify?{' '}
            <Link to="/register" className="tp-auth-switch__link">
              Create an account
            </Link>
          </p>
        </div>
      </section>
    </main>
  );
}

export default LoginPage;
