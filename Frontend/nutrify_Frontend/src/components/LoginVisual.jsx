import nutritionHero from '../assets/nutrition-hero.jpg';
import './LoginVisual.css';

function NutrifyLogoMark() {
  return (
    <svg
      width="26"
      height="26"
      viewBox="0 0 28 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <rect width="28" height="28" rx="8" fill="#D9ED92" />
      <path
        d="M20.5 7.5C15.5 7.5 11.2 9.8 9.3 13.9C8.2 16.3 8.4 18.8 9.2 20.5C11.1 20.8 13.8 20.5 16.1 19C19.6 16.7 20.7 12.1 20.5 7.5Z"
        fill="#173A2B"
      />
      <path
        d="M8.5 20.5C10.8 16.8 13.9 13.9 18 11.5"
        stroke="#D9ED92"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
    </svg>
  );
}

const COPY_BY_MODE = {
  login: {
    eyebrow: 'Daily Nutrition Intelligence',
    headlineStart: 'Nourish with',
    headlineAccent: 'precision.',
    description:
      'Log whole foods in seconds, monitor your macro balance, and build lasting daily habits.',
  },
  register: {
    eyebrow: 'Personalized Wellness Baseline',
    headlineStart: 'Your health,',
    headlineAccent: 'quantified.',
    description:
      'Set your physical baseline once and get crystal-clear calorie and macro tracking every day.',
  },
};

function LoginVisual({ mode = 'login' }) {
  const copy = COPY_BY_MODE[mode] || COPY_BY_MODE.login;

  return (
    <aside className="auth-showcase" aria-hidden="true">
      <img
        src={nutritionHero}
        alt=""
        className="auth-showcase__photo"
        loading="eager"
      />
      <div className="auth-showcase__scrim" />
      <div className="auth-showcase__glow auth-showcase__glow--top" />
      <div className="auth-showcase__glow auth-showcase__glow--bottom" />

      <div className="auth-showcase__content">
        <div className="auth-showcase__top">
          <div className="auth-showcase__brand">
            <NutrifyLogoMark />
            <div>
              <span className="auth-showcase__brand-name">Nutrify</span>
              <span className="auth-showcase__brand-sub">Nutrition OS</span>
            </div>
          </div>

          <div className="auth-showcase__pill">
            <span className="auth-showcase__pill-dot" />
            <span>{copy.eyebrow}</span>
          </div>
        </div>

        <div className="auth-showcase__telemetry">
          <div className="telemetry-card telemetry-card--calories">
            <div className="telemetry-ring-wrap">
              <svg className="telemetry-ring" viewBox="0 0 64 64">
                <circle className="telemetry-ring__track" cx="32" cy="32" r="26" />
                <circle className="telemetry-ring__fill" cx="32" cy="32" r="26" />
              </svg>
              <span className="telemetry-ring__pct">74%</span>
            </div>
            <div className="telemetry-card__body">
              <span className="telemetry-card__label">Daily Energy</span>
              <strong className="telemetry-card__value">1,850 kcal</strong>
              <span className="telemetry-card__hint">650 kcal remaining today</span>
            </div>
          </div>

          <div className="telemetry-card telemetry-card--macros">
            <div className="telemetry-card__head">
              <span className="telemetry-card__label">Macro Split</span>
              <span className="telemetry-card__badge">On track</span>
            </div>

            <div className="telemetry-macros">
              <div className="telemetry-macro">
                <div className="telemetry-macro__meta">
                  <span>Protein</span>
                  <span>92g</span>
                </div>
                <div className="telemetry-macro__bar">
                  <div className="telemetry-macro__fill telemetry-macro__fill--protein" />
                </div>
              </div>

              <div className="telemetry-macro">
                <div className="telemetry-macro__meta">
                  <span>Carbs</span>
                  <span>185g</span>
                </div>
                <div className="telemetry-macro__bar">
                  <div className="telemetry-macro__fill telemetry-macro__fill--carbs" />
                </div>
              </div>

              <div className="telemetry-macro">
                <div className="telemetry-macro__meta">
                  <span>Fats</span>
                  <span>58g</span>
                </div>
                <div className="telemetry-macro__bar">
                  <div className="telemetry-macro__fill telemetry-macro__fill--fats" />
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="auth-showcase__hero">
          <h2 className="auth-showcase__headline">
            {copy.headlineStart}{' '}
            <span className="auth-showcase__headline-accent">
              {copy.headlineAccent}
            </span>
          </h2>
          <p className="auth-showcase__desc">{copy.description}</p>

          <div className="auth-showcase__metrics">
            <div className="auth-showcase__metric">
              <strong>Whole Foods</strong>
              <span>Verified macro database</span>
            </div>
            <div className="auth-showcase__metric">
              <strong>Instant Logs</strong>
              <span>Date-by-date meal history</span>
            </div>
            <div className="auth-showcase__metric">
              <strong>Zero Clutter</strong>
              <span>Built for daily consistency</span>
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}

export default LoginVisual;
