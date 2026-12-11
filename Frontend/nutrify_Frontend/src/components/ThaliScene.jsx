import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'motion/react';
import { useTheme } from '../context/ThemeContext';
import './ThaliScene.css';

const LazyThaliCanvas = lazy(() => import('./ThaliCanvas'));

const MAIN_SOURCE_LABELS = {
  protein: 'Main source: Dal & Paneer',
  carbs: 'Main source: Rice & Roti',
  fats: 'Main source: Papad & Gulab Jamun',
};

function checkWebGLSupport() {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl2') || canvas.getContext('webgl'))
    );
  } catch {
    return false;
  }
}

function ThaliFallbackSvg({ lidClosed, highlightedMacro, isEmpty }) {
  return (
    <svg
      viewBox="0 0 320 240"
      className="thali-fallback-svg"
      role="img"
      aria-label="2D Indian Thali meal illustration"
    >
      {/* Bright brushed steel plate */}
      <ellipse
        cx="160"
        cy="122"
        rx="132"
        ry="96"
        fill="#EDF2F8"
        stroke="#17123A"
        strokeWidth="3"
      />
      <ellipse
        cx="160"
        cy="122"
        rx="116"
        ry="82"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="2"
      />

      {lidClosed ? (
        <g>
          <ellipse
            cx="160"
            cy="118"
            rx="124"
            ry="88"
            fill="#F4F7FB"
            stroke="#17123A"
            strokeWidth="3"
          />
          <circle cx="160" cy="116" r="15" fill="#17123A" />
        </g>
      ) : isEmpty ? (
        <g>
          <circle cx="104" cy="72" r="24" fill="#DCE3ED" stroke="#17123A" strokeWidth="2.5" />
          <circle cx="160" cy="58" r="24" fill="#DCE3ED" stroke="#17123A" strokeWidth="2.5" />
          <circle cx="216" cy="72" r="24" fill="#DCE3ED" stroke="#17123A" strokeWidth="2.5" />
        </g>
      ) : (
        <g>
          {/* Katori 1: Dal */}
          <circle
            cx="104"
            cy="72"
            r="24"
            fill="#FFB703"
            stroke={highlightedMacro === 'protein' ? '#FFFFFF' : '#17123A'}
            strokeWidth={highlightedMacro === 'protein' ? '3.5' : '2.5'}
          />
          <circle cx="100" cy="70" r="3.5" fill="#0F9D62" />
          <circle cx="109" cy="74" r="3" fill="#FF4A2E" />

          {/* Katori 2: Paneer */}
          <circle
            cx="160"
            cy="58"
            r="24"
            fill="#E64A26"
            stroke={highlightedMacro === 'protein' ? '#FFFFFF' : '#17123A'}
            strokeWidth={highlightedMacro === 'protein' ? '3.5' : '2.5'}
          />
          <rect x="150" y="50" width="8" height="8" rx="1.5" fill="#FFF7E6" />
          <rect x="161" y="56" width="8" height="8" rx="1.5" fill="#FFF7E6" />

          {/* Katori 3: Curd */}
          <circle cx="216" cy="72" r="24" fill="#FFFDF7" stroke="#17123A" strokeWidth="2.5" />
          <circle cx="216" cy="72" r="4" fill="#FF4A2E" />

          {/* Centre: Rice */}
          <circle
            cx="160"
            cy="124"
            r="30"
            fill="#FFFFFF"
            stroke={highlightedMacro === 'carbs' ? '#FFB703' : '#17123A'}
            strokeWidth={highlightedMacro === 'carbs' ? '3.5' : '2.5'}
          />
          <ellipse cx="162" cy="122" rx="7" ry="4" fill="#0F9D62" />

          {/* Folded Rotis */}
          <path
            d="M78 134 Q102 104 122 140 Z"
            fill="#E8B878"
            stroke={highlightedMacro === 'carbs' ? '#FFFFFF' : '#17123A'}
            strokeWidth={highlightedMacro === 'carbs' ? '3' : '2'}
          />

          {/* Papad */}
          <circle
            cx="228"
            cy="132"
            r="22"
            fill="#F7DC94"
            stroke={highlightedMacro === 'fats' ? '#FFFFFF' : '#17123A'}
            strokeWidth={highlightedMacro === 'fats' ? '3' : '2'}
          />

          {/* Gulab Jamun */}
          <circle
            cx="212"
            cy="176"
            r="12"
            fill="#6D3219"
            stroke={highlightedMacro === 'fats' ? '#FFFFFF' : '#17123A'}
            strokeWidth={highlightedMacro === 'fats' ? '3' : '2'}
          />

          {/* Pickle, Lemon, Onion */}
          <circle cx="122" cy="180" r="8" fill="#C8341A" stroke="#17123A" strokeWidth="1.8" />
          <circle cx="158" cy="184" r="8" fill="#FFD60A" stroke="#17123A" strokeWidth="1.8" />
          <circle cx="76" cy="108" r="9" fill="none" stroke="#E6BFE0" strokeWidth="3.5" />
        </g>
      )}
    </svg>
  );
}

function ThaliScene({
  macros = { protein: 0, carbs: 0, fats: 0 },
  isSample = false,
  shareLabel = 'by weight',
  focusField = null,
  lidClosed = false,
  spinSuccess = false,
  shakeKey = 0,
  dropMacro = null,
  dropKey = 0,
  compact = false,
  highlightedMacro: controlledMacro = undefined,
  activeDishId = undefined,
  onDishHover = undefined,
  hideReadout = false,
}) {
  const containerRef = useRef(null);
  const { isDark } = useTheme();
  const [inView, setInView] = useState(true);
  const [internalMacro, setInternalMacro] = useState(null);
  const [webGLSupported] = useState(() => checkWebGLSupport());
  const reducedMotion = useReducedMotion();
  const highlightedMacro = controlledMacro !== undefined ? controlledMacro : internalMacro;

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return undefined;

    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.05 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const p = Number(macros.protein) || 0;
  const c = Number(macros.carbs) || 0;
  const f = Number(macros.fats) || 0;
  const total = p + c + f;
  const isEmpty = !isSample && total === 0;

  const items = [
    { key: 'protein', label: 'Protein', grams: p, className: 'thali-chip--coriander' },
    { key: 'carbs', label: 'Carbs', grams: c, className: 'thali-chip--mango' },
    { key: 'fats', label: 'Fats', grams: f, className: 'thali-chip--chilli' },
  ];

  const toggleMacro = (key) => {
    setInternalMacro((prev) => (prev === key ? null : key));
  };

  return (
    <div
      ref={containerRef}
      className={`thali-scene${compact ? ' thali-scene--compact' : ''}`}
    >
      <div className="thali-scene__viewport">
        {webGLSupported ? (
          <Suspense
            fallback={
              <ThaliFallbackSvg
                lidClosed={lidClosed}
                highlightedMacro={highlightedMacro}
                isEmpty={isEmpty}
              />
            }
          >
            <LazyThaliCanvas
              focusField={focusField}
              lidClosed={lidClosed}
              spinSuccess={spinSuccess}
              shakeKey={shakeKey}
              highlightedMacro={highlightedMacro}
              externalHoveredId={activeDishId}
              onDishHover={onDishHover}
              isEmpty={isEmpty}
              dropMacro={dropMacro}
              dropKey={dropKey}
              inView={inView}
              isDark={isDark}
              reducedMotion={Boolean(reducedMotion)}
            />
          </Suspense>
        ) : (
          <ThaliFallbackSvg
            lidClosed={lidClosed}
            highlightedMacro={highlightedMacro}
            isEmpty={isEmpty}
          />
        )}
      </div>

      {/* Accessible interactive macro chips & text readout */}
      {!hideReadout && (
        <div className="thali-scene__readout" aria-label="Thali macro values">
          <div className="thali-scene__chips">
            {items.map((item) => {
              const sharePct = total > 0 ? Math.round((item.grams / total) * 100) : 0;
              const isActive = highlightedMacro === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => toggleMacro(item.key)}
                  aria-pressed={isActive}
                  className={`thali-chip ${item.className}${
                    isActive ? ' thali-chip--active' : ''
                  }`}
                >
                  <span className="thali-chip__name">{item.label}</span>
                  <strong className="thali-chip__val">
                    {Number(item.grams).toFixed(item.grams % 1 === 0 ? 0 : 1)}g
                  </strong>
                  {!isSample && total > 0 && (
                    <span className="thali-chip__share">{sharePct}%</span>
                  )}
                </button>
              );
            })}
          </div>

          <p className="thali-scene__caption">
            {highlightedMacro
              ? MAIN_SOURCE_LABELS[highlightedMacro]
              : isSample
                ? 'Sample thali · Tap a macro for its main source, or drag plate'
                : total > 0
                  ? `Share of today's macros (${shareLabel}) · Tap a macro for main source`
                  : 'Log a meal to fill your thali · Tap a macro for its main source'}
          </p>
        </div>
      )}
    </div>
  );
}

export default ThaliScene;
