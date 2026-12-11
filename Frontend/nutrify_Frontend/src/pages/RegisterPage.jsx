import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Eye, EyeOff, Lock, Mail, Moon, Sun, User } from 'lucide-react';
import LoginVisual from '../components/LoginVisual';
import { useTheme } from '../context/ThemeContext';
import { registerUser } from '../services/authService';
import './LoginPage.css';
import './RegisterPage.css';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateStepOne(values) {
  const errors = {};
  if (!values.name.trim() || values.name.trim().length < 3) {
    errors.name = 'Name must be at least 3 characters.';
  }
  if (!values.email.trim() || !EMAIL_REGEX.test(values.email.trim())) {
    errors.email = 'Please enter a valid email address.';
  }
  if (!values.password || values.password.length < 4) {
    errors.password = 'Password must be at least 4 characters.';
  }
  return errors;
}

function validateStepTwo(values) {
  const errors = {};
  const age = Number(values.age);
  if (!values.age || !Number.isFinite(age) || age < 15) {
    errors.age = 'Age must be at least 15.';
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
  else if (bmi >= 30) label = 'Higher range';

  return { value: bmi.toFixed(1), label };
}

function RegisterPage() {
  const redirectTimerRef = useRef(null);
  const navigate = useNavigate();
  const { isDark, toggleTheme } = useTheme();

  useEffect(() => {
    return () => {
      if (redirectTimerRef.current) clearTimeout(redirectTimerRef.current);
    };
  }, []);

  const [step, setStep] = useState(1);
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
  const [focusField, setFocusField] = useState(null);
  const [spinSuccess, setSpinSuccess] = useState(false);
  const [shakeKey, setShakeKey] = useState(0);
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
    if (fieldErrors[field]) setFieldErrors((prev) => ({ ...prev, [field]: '' }));
    if (status) setStatus(null);
  };

  const handleNextStep = () => {
    const errors = validateStepOne(form);
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setShakeKey((k) => k + 1);
      return;
    }
    setFieldErrors({});
    setFocusField(null);
    setStep(2);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (step === 1) {
      handleNextStep();
      return;
    }

    const errors = { ...validateStepOne(form), ...validateStepTwo(form) };
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setShakeKey((k) => k + 1);
      return;
    }

    setFieldErrors({});
    setStatus(null);
    setIsLoading(true);

    try {
      const res = await registerUser(form);
      setSpinSuccess(true);
      setStatus({
        type: 'success',
        message: `${res.message}! Taking you to log in...`,
      });
      redirectTimerRef.current = setTimeout(() => {
        navigate('/login', { replace: true });
      }, 1100);
    } catch (error) {
      setShakeKey((k) => k + 1);
      setStatus({
        type: 'error',
        message: error.message || 'Registration failed. Please try again.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const lidClosed = step === 1 && focusField === 'password' && !showPassword;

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

      <section className="tp-auth-shell__form-pane" aria-label="Nutrify Registration">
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
            <Link to="/login" className="tp-auth-tab">
              Log in
            </Link>
            <Link to="/register" className="tp-auth-tab tp-auth-tab--active" aria-current="page">
              Sign up
            </Link>
          </nav>

          <header className="tp-auth-header">
            <div className="tp-reg-step-pill">
              Step {step} of 2 &middot; {step === 1 ? "Who's eating?" : 'Your baseline'}
            </div>
            <h1 className="tp-auth-header__title">
              {step === 1 ? 'Create your account' : 'Almost there'}
            </h1>
            <p className="tp-auth-header__subtitle">
              {step === 1
                ? 'Start with your name, email, and a password.'
                : 'Add your age, height, and weight to finish up.'}
            </p>
          </header>

          <form className="tp-auth-form" onSubmit={handleSubmit} noValidate>
            {step === 1 ? (
              <>
                <div className="tp-auth-field">
                  <label className="tp-auth-field__label" htmlFor="reg-name">
                    Full name
                  </label>
                  <div className="tp-auth-input-wrap">
                    <span className="tp-auth-input-wrap__icon">
                      <User size={17} aria-hidden="true" />
                    </span>
                    <input
                      id="reg-name"
                      type="text"
                      autoComplete="name"
                      placeholder="Aarav Sharma"
                      value={form.name}
                      onChange={handleChange('name')}
                      onFocus={() => setFocusField('name')}
                      onBlur={() => setFocusField((p) => (p === 'name' ? null : p))}
                      disabled={isLoading}
                      aria-invalid={Boolean(fieldErrors.name)}
                      className={`tp-auth-input tp-auth-input--with-icon${
                        fieldErrors.name ? ' tp-auth-input--error' : ''
                      }`}
                    />
                  </div>
                  {fieldErrors.name && (
                    <p className="tp-auth-field__error" role="alert">
                      {fieldErrors.name}
                    </p>
                  )}
                </div>

                <div className="tp-auth-field">
                  <label className="tp-auth-field__label" htmlFor="reg-email">
                    Email address
                  </label>
                  <div className="tp-auth-input-wrap">
                    <span className="tp-auth-input-wrap__icon">
                      <Mail size={17} aria-hidden="true" />
                    </span>
                    <input
                      id="reg-email"
                      type="email"
                      autoComplete="email"
                      placeholder="you@example.com"
                      value={form.email}
                      onChange={handleChange('email')}
                      onFocus={() => setFocusField('email')}
                      onBlur={() => setFocusField((p) => (p === 'email' ? null : p))}
                      disabled={isLoading}
                      aria-invalid={Boolean(fieldErrors.email)}
                      className={`tp-auth-input tp-auth-input--with-icon${
                        fieldErrors.email ? ' tp-auth-input--error' : ''
                      }`}
                    />
                  </div>
                  {fieldErrors.email && (
                    <p className="tp-auth-field__error" role="alert">
                      {fieldErrors.email}
                    </p>
                  )}
                </div>

                <div className="tp-auth-field">
                  <label className="tp-auth-field__label" htmlFor="reg-password">
                    Password
                  </label>
                  <div className="tp-auth-input-wrap">
                    <span className="tp-auth-input-wrap__icon">
                      <Lock size={17} aria-hidden="true" />
                    </span>
                    <input
                      id="reg-password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      placeholder="Min 4 characters"
                      value={form.password}
                      onChange={handleChange('password')}
                      onFocus={() => setFocusField('password')}
                      onBlur={() => setFocusField((p) => (p === 'password' ? null : p))}
                      disabled={isLoading}
                      aria-invalid={Boolean(fieldErrors.password)}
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
                    >
                      {showPassword ? <Eye size={17} /> : <EyeOff size={17} />}
                    </button>
                  </div>
                  {fieldErrors.password && (
                    <p className="tp-auth-field__error" role="alert">
                      {fieldErrors.password}
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  className="tp-btn tp-btn--chilli tp-auth-submit"
                  onClick={handleNextStep}
                >
                  <span>Next</span>
                  <ArrowRight size={17} aria-hidden="true" />
                </button>
              </>
            ) : (
              <>
                <div className="tp-reg-grid">
                  <div className="tp-auth-field">
                    <label className="tp-auth-field__label" htmlFor="reg-age">
                      Age
                    </label>
                    <input
                      id="reg-age"
                      type="number"
                      min="15"
                      placeholder="24"
                      value={form.age}
                      onChange={handleChange('age')}
                      onFocus={() => setFocusField('age')}
                      onBlur={() => setFocusField((p) => (p === 'age' ? null : p))}
                      disabled={isLoading}
                      aria-invalid={Boolean(fieldErrors.age)}
                      className={`tp-auth-input${
                        fieldErrors.age ? ' tp-auth-input--error' : ''
                      }`}
                    />
                    {fieldErrors.age && (
                      <p className="tp-auth-field__error" role="alert">
                        {fieldErrors.age}
                      </p>
                    )}
                  </div>

                  <div className="tp-auth-field">
                    <label className="tp-auth-field__label" htmlFor="reg-height">
                      Height (cm)
                    </label>
                    <input
                      id="reg-height"
                      type="number"
                      min="100"
                      placeholder="172"
                      value={form.height}
                      onChange={handleChange('height')}
                      onFocus={() => setFocusField('height')}
                      onBlur={() => setFocusField((p) => (p === 'height' ? null : p))}
                      disabled={isLoading}
                      aria-invalid={Boolean(fieldErrors.height)}
                      className={`tp-auth-input${
                        fieldErrors.height ? ' tp-auth-input--error' : ''
                      }`}
                    />
                    {fieldErrors.height && (
                      <p className="tp-auth-field__error" role="alert">
                        {fieldErrors.height}
                      </p>
                    )}
                  </div>

                  <div className="tp-auth-field">
                    <label className="tp-auth-field__label" htmlFor="reg-weight">
                      Weight (kg)
                    </label>
                    <input
                      id="reg-weight"
                      type="number"
                      min="30"
                      placeholder="68"
                      value={form.weight}
                      onChange={handleChange('weight')}
                      onFocus={() => setFocusField('weight')}
                      onBlur={() => setFocusField((p) => (p === 'weight' ? null : p))}
                      disabled={isLoading}
                      aria-invalid={Boolean(fieldErrors.weight)}
                      className={`tp-auth-input${
                        fieldErrors.weight ? ' tp-auth-input--error' : ''
                      }`}
                    />
                    {fieldErrors.weight && (
                      <p className="tp-auth-field__error" role="alert">
                        {fieldErrors.weight}
                      </p>
                    )}
                  </div>
                </div>

                {bmiSummary && (
                  <div className="tp-reg-bmi" aria-live="polite">
                    <span>
                      Baseline BMI: <strong>{bmiSummary.value}</strong> &middot; {bmiSummary.label}
                    </span>
                  </div>
                )}

                {status && (
                  <div className={`tp-auth-status tp-auth-status--${status.type}`} role="alert">
                    {status.message}
                  </div>
                )}

                <div className="tp-reg-actions">
                  <button
                    type="button"
                    className="tp-btn tp-btn--secondary"
                    onClick={() => {
                      setFieldErrors({});
                      setStatus(null);
                      setStep(1);
                    }}
                    disabled={isLoading}
                  >
                    <ArrowLeft size={16} aria-hidden="true" />
                    <span>Back</span>
                  </button>

                  <button
                    type="submit"
                    className="tp-btn tp-btn--chilli tp-reg-submit"
                    disabled={isLoading}
                  >
                    {isLoading ? 'Creating...' : 'Create account'}
                  </button>
                </div>
              </>
            )}
          </form>

          <p className="tp-auth-switch">
            Already have an account?{' '}
            <Link to="/login" className="tp-auth-switch__link">
              Log in
            </Link>
          </p>
        </div>
      </section>
    </main>
  );
}

export default RegisterPage;
