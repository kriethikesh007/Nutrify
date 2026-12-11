import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { animate, motion, useInView, useReducedMotion } from 'motion/react';
import {
  Apple,
  ArrowUpRight,
  Beef,
  Carrot,
  ChevronLeft,
  ChevronRight,
  Leaf,
  Menu,
  Milk,
  Minus,
  Plus,
  Search,
  Utensils,
  Wheat,
  X,
} from 'lucide-react';
import NutrifyMark from '../components/NutrifyMark';
import StickerBadge from '../components/StickerBadge';
import ThaliScene from '../components/ThaliScene';
import {
  BUILT_WITH,
  CATALOG_CATEGORIES,
  CATALOG_FOODS,
  CATALOG_TOTALS,
  getTopProteinFoods,
  HERO_CARD_STATS,
  HERO_CATEGORY_PILLS,
  HOW_IT_WORKS_SEARCH_PREVIEW,
  HOW_IT_WORKS_STEPPER_FOOD,
  INSIDE_APP_FEATURES,
  MACRO_LEADERS,
  MAIN_SOURCE_LABELS,
  REGISTER_FORM_PREVIEW_FIELDS,
  SAMPLE_PLATE_DISHES,
  SAMPLE_THALI_MACROS,
  SOCIAL_LINKS,
  STATS_STRIP,
  TICKER_FOODS,
} from '../data/landingData';
import './LandingPage.css';

const PILL_ICONS = {
  utensils: Utensils,
  leaf: Leaf,
  apple: Apple,
  carrot: Carrot,
  beef: Beef,
  milk: Milk,
  wheat: Wheat,
  nut: Leaf,
};

const NAV_SECTIONS = [
  { id: 'foods', label: 'Foods' },
  { id: 'protein', label: 'Protein' },
  { id: 'how-it-works', label: 'How it works' },
];

const HEADLINE_LINES = ["WHAT'S", 'ON YOUR', 'PLATE?'];

function StatCountUp({ target, active, reducedMotion }) {
  const [val, setVal] = useState(reducedMotion ? target : 0);

  useEffect(() => {
    if (reducedMotion || !active) return undefined;
    const controls = animate(0, target, {
      duration: 0.75,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (latest) => setVal(Math.round(latest)),
    });
    return () => controls.stop();
  }, [target, active, reducedMotion]);

  return <span>{reducedMotion ? target : val}</span>;
}

function LandingPage() {
  const reducedMotion = Boolean(useReducedMotion());
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState(CATALOG_CATEGORIES[0].id);
  const [vegOnly, setVegOnly] = useState(false);
  const [foodSearch, setFoodSearch] = useState('');
  const [showAllFoods, setShowAllFoods] = useState(false);
  const [proteinVegOnly, setProteinVegOnly] = useState(false);
  const [demoServings, setDemoServings] = useState(2);
  const [activeDishId, setActiveDishId] = useState(null);
  const [highlightedMacro, setHighlightedMacro] = useState(null);

  const mobileMenuRef = useRef(null);
  const burgerRef = useRef(null);
  const touchStartXRef = useRef(null);

  const thaliStageRef = useRef(null);
  const thaliInView = useInView(thaliStageRef, { once: true, margin: '120px' });

  const statsRef = useRef(null);
  const statsInView = useInView(statsRef, { once: true, amount: 0.1 });

  const proteinRef = useRef(null);
  const proteinInView = useInView(proteinRef, { once: true, amount: 0.05 });

  const topProteinFoods = useMemo(
    () => getTopProteinFoods(proteinVegOnly),
    [proteinVegOnly]
  );
  const maxTopProtein = topProteinFoods[0]?.protein || 1;

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 4);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const ids = NAV_SECTIONS.map((s) => s.id);
    const elements = ids.map((id) => document.getElementById(id)).filter(Boolean);
    if (!elements.length) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible.length > 0) {
          setActiveSection(visible[0].target.id);
        }
      },
      {
        rootMargin: '-22% 0px -58% 0px',
        threshold: [0.1, 0.25, 0.5],
      }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const hash = window.location.hash?.replace(/^#/, '');
    if (!hash) return undefined;
    let rafId = 0;
    const timer = window.setTimeout(() => {
      rafId = window.requestAnimationFrame(() => {
        const el = document.getElementById(hash);
        if (el) {
          el.scrollIntoView({ behavior: 'auto', block: 'start' });
          const heading = el.querySelector('h2, h3, [tabindex]') || el;
          heading.focus({ preventScroll: true });
          setActiveSection(hash);
        }
      });
    }, 120);
    return () => {
      window.clearTimeout(timer);
      window.cancelAnimationFrame(rafId);
    };
  }, []);

  useEffect(() => {
    if (!mobileMenuOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setMobileMenuOpen(false);
        burgerRef.current?.focus();
      }
    };
    const onPointerDown = (e) => {
      if (
        mobileMenuRef.current &&
        !mobileMenuRef.current.contains(e.target) &&
        burgerRef.current &&
        !burgerRef.current.contains(e.target)
      ) {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('pointerdown', onPointerDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('pointerdown', onPointerDown);
    };
  }, [mobileMenuOpen]);

  const totalSampleGrams = useMemo(
    () =>
      SAMPLE_THALI_MACROS.protein +
      SAMPLE_THALI_MACROS.carbs +
      SAMPLE_THALI_MACROS.fats,
    []
  );

  const macroCards = useMemo(() => {
    const t = totalSampleGrams || 1;
    return [
      {
        key: 'protein',
        label: 'Protein',
        grams: SAMPLE_THALI_MACROS.protein,
        pct: Math.round((SAMPLE_THALI_MACROS.protein / t) * 100),
        colorClass: 'coriander',
        mainSource: MAIN_SOURCE_LABELS.protein,
      },
      {
        key: 'carbs',
        label: 'Carbs',
        grams: SAMPLE_THALI_MACROS.carbs,
        pct: Math.round((SAMPLE_THALI_MACROS.carbs / t) * 100),
        colorClass: 'mango',
        mainSource: MAIN_SOURCE_LABELS.carbs,
      },
      {
        key: 'fats',
        label: 'Fats',
        grams: SAMPLE_THALI_MACROS.fats,
        pct: Math.round((SAMPLE_THALI_MACROS.fats / t) * 100),
        colorClass: 'chilli',
        mainSource: MAIN_SOURCE_LABELS.fats,
      },
    ];
  }, [totalSampleGrams]);

  const scrollToSection = (id) => {
    setMobileMenuOpen(false);
    window.requestAnimationFrame(() => {
      const el = document.getElementById(id);
      if (el) {
        el.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
        const heading = el.querySelector('h2, h3, [tabindex]') || el;
        heading.focus({ preventScroll: true });
        setActiveSection(id);
      }
    });
  };

  const handleLogoClick = (e) => {
    e.preventDefault();
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
    setActiveSection(null);
  };

  const activeCatIdx = useMemo(() => {
    const idx = CATALOG_CATEGORIES.findIndex((c) => c.id === selectedCategory);
    return idx >= 0 ? idx : 0;
  }, [selectedCategory]);

  const activeCategory = CATALOG_CATEGORIES[activeCatIdx];
  const prevCategory =
    CATALOG_CATEGORIES[(activeCatIdx - 1 + CATALOG_CATEGORIES.length) % CATALOG_CATEGORIES.length];
  const nextCategory = CATALOG_CATEGORIES[(activeCatIdx + 1) % CATALOG_CATEGORIES.length];

  const selectCategoryById = (id) => {
    setSelectedCategory(id);
    setShowAllFoods(false);
  };

  const stepCategory = (dir) => {
    const nextIdx = (activeCatIdx + dir + CATALOG_CATEGORIES.length) % CATALOG_CATEGORIES.length;
    selectCategoryById(CATALOG_CATEGORIES[nextIdx].id);
  };

  const filteredCategoryFoods = useMemo(() => {
    const query = foodSearch.trim().toLowerCase();
    return CATALOG_FOODS.filter((food) => {
      if (food.category !== activeCategory.name) return false;
      if (vegOnly && !food.isVeg) return false;
      if (query && !food.name.toLowerCase().includes(query)) return false;
      return true;
    });
  }, [activeCategory.name, vegOnly, foodSearch]);

  const displayedCategoryFoods = useMemo(
    () => (showAllFoods ? filteredCategoryFoods : filteredCategoryFoods.slice(0, 8)),
    [filteredCategoryFoods, showAllFoods]
  );

  const handleCategoryPillClick = (pill) => {
    selectCategoryById(pill.id);
    window.dispatchEvent(
      new CustomEvent('nutrify:select-category', { detail: { id: pill.id, label: pill.label } })
    );
    scrollToSection('foods');
  };

  return (
    <div className="lp">
      {/* 1. Sticky Navbar */}
      <header className={`lp-nav${isScrolled ? ' lp-nav--scrolled' : ''}`}>
        <div className="lp-nav__inner">
          <Link to="/" className="lp-nav__brand" onClick={handleLogoClick}>
            <NutrifyMark size={34} />
            <span className="lp-nav__name">Nutrify</span>
          </Link>

          <nav className="lp-nav__links" aria-label="Primary">
            {NAV_SECTIONS.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection(item.id);
                }}
                className={`lp-nav__anchor${
                  activeSection === item.id ? ' lp-nav__anchor--active' : ''
                }`}
              >
                {item.label}
              </a>
            ))}
            <Link to="/login" className="lp-nav__anchor">
              Log in
            </Link>
            <Link to="/register" className="tp-btn tp-btn--mango lp-nav__signup">
              Sign up
            </Link>
          </nav>

          <button
            ref={burgerRef}
            type="button"
            className="lp-nav__burger"
            onClick={() => setMobileMenuOpen((o) => !o)}
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        {mobileMenuOpen && (
          <div
            ref={mobileMenuRef}
            className="lp-mobile-menu"
            role="dialog"
            aria-label="Mobile navigation"
          >
            {NAV_SECTIONS.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                className={`lp-mobile-menu__link${
                  activeSection === item.id ? ' lp-mobile-menu__link--active' : ''
                }`}
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection(item.id);
                }}
              >
                {item.label}
              </a>
            ))}
            <Link
              to="/login"
              className="lp-mobile-menu__link"
              onClick={() => setMobileMenuOpen(false)}
            >
              Log in
            </Link>
            <Link
              to="/register"
              className="tp-btn tp-btn--mango lp-mobile-menu__cta"
              onClick={() => setMobileMenuOpen(false)}
            >
              Sign up
            </Link>
          </div>
        )}
      </header>

      <main>
        {/* 2. Hero: 12-column grid */}
        <section className="lp-hero" aria-label="Nutrify hero">
          <div className="lp-hero__left">
            <h1 className="lp-hero__headline">
              {HEADLINE_LINES.map((line, idx) =>
                reducedMotion ? (
                  <span key={line} className="lp-hero__line">
                    {line}
                  </span>
                ) : (
                  <motion.span
                    key={line}
                    className="lp-hero__line"
                    initial={{ color: '#59537D', opacity: 0.72, y: 10 }}
                    animate={{ color: '#17123A', opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.45,
                      delay: idx * 0.12,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                  >
                    {line}
                  </motion.span>
                )
              )}
            </h1>

            <p className="lp-hero__sub">
              Log what you eat from {CATALOG_TOTALS.total} foods, including{' '}
              {CATALOG_TOTALS.indianDishes} Indian dishes, and watch your protein, carbs and
              fats fill a live 3D thali.
            </p>

            <div className="lp-hero__pills" role="group" aria-label="Food categories">
              {HERO_CATEGORY_PILLS.map((pill) => {
                const Icon = PILL_ICONS[pill.icon] || Utensils;
                return (
                  <button
                    key={pill.id}
                    type="button"
                    onClick={() => handleCategoryPillClick(pill)}
                    className={`lp-pill lp-pill--${pill.variant}`}
                  >
                    <Icon size={14} aria-hidden="true" />
                    <span>{pill.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="lp-hero__card-wrap">
            <div className="lp-hero__card">
              <div className="lp-hero__blob" aria-hidden="true" />
              <div className="lp-hero__card-body">
                <span className="lp-hero__eyebrow">NUTRIFY AT A GLANCE</span>

                <div className="lp-hero__stats">
                  {HERO_CARD_STATS.map((stat) => (
                    <div key={stat.label} className="lp-hero__stat">
                      <strong className="lp-hero__stat-val">{stat.value}</strong>
                      <span className="lp-hero__stat-label">{stat.label}</span>
                    </div>
                  ))}
                </div>

                {/* Stacked macro share bar */}
                <div className="lp-hero-bar">
                  <div className="lp-hero-bar__head">
                    <span>Sample thali: share of macros</span>
                    <span>{totalSampleGrams.toFixed(1)} g total</span>
                  </div>
                  <div className="lp-hero-bar__track" role="img" aria-label="Sample thali macro share">
                    {macroCards.map((m) => (
                      <div
                        key={m.key}
                        className={`lp-hero-bar__seg lp-hero-bar__seg--${m.colorClass}`}
                        style={{ width: `${m.pct}%` }}
                        title={`${m.label}: ${m.grams} g`}
                      />
                    ))}
                  </div>
                  <div className="lp-hero-bar__legend">
                    {macroCards.map((m) => (
                      <span key={m.key} className="lp-hero-bar__legend-item">
                        <span className={`lp-dot lp-dot--${m.colorClass}`} aria-hidden="true" />
                        {m.label} {m.grams}g
                      </span>
                    ))}
                  </div>
                </div>

                <div className="lp-hero__actions">
                  <Link to="/register" className="lp-hero__cta">
                    <span>Get started</span>
                    <span className="lp-hero__cta-circle" aria-hidden="true">
                      <ArrowUpRight size={16} />
                    </span>
                  </Link>
                  <Link to="/login" className="lp-hero__login-link">
                    Log in
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 3. Mango Food Ticker */}
        <section className="lp-ticker" aria-label="Sample foods in catalog">
          <div className="lp-ticker__track">
            {[0, 1].map((dup) => (
              <div key={dup} className="lp-ticker__group" aria-hidden={dup === 1}>
                {TICKER_FOODS.map((item) => (
                  <span key={`${dup}-${item.name}`} className="lp-ticker__item">
                    <span
                      className={`lp-veg-mark lp-veg-mark--${item.isVeg ? 'veg' : 'nonveg'}`}
                      aria-hidden="true"
                    >
                      <span className="lp-veg-mark__dot" />
                    </span>
                    <span>{item.name}</span>
                  </span>
                ))}
              </div>
            ))}
          </div>
        </section>

        {/* 4. 3-Column Thali Stage Band */}
        <section
          ref={thaliStageRef}
          className="lp-thali-band"
          aria-label="Interactive 3D Thali showcase"
        >
          <div className="lp-thali-stage">
            <div className="lp-thali-grid">
              {/* Left Column: ON THE PLATE dish list */}
              <div className="lp-plate-list">
                <div className="lp-plate-list__head">
                  <span className="lp-plate-list__title">ON THE PLATE</span>
                  <span className="lp-plate-list__badge">Sample</span>
                </div>

                <div className="lp-plate-list__items">
                  {SAMPLE_PLATE_DISHES.map((dish) => {
                    const isSelected = activeDishId === dish.id;
                    return (
                      <button
                        key={dish.id}
                        type="button"
                        className={`lp-plate-row${isSelected ? ' lp-plate-row--active' : ''}`}
                        onMouseEnter={() => setActiveDishId(dish.id)}
                        onMouseLeave={() =>
                          setActiveDishId((prev) => (prev === dish.id ? null : prev))
                        }
                        onClick={() =>
                          setActiveDishId((prev) => (prev === dish.id ? null : dish.id))
                        }
                      >
                        <div className="lp-plate-row__top">
                          <span
                            className={`lp-dot lp-dot--${
                              dish.mainMacro === 'protein'
                                ? 'coriander'
                                : dish.mainMacro === 'carbs'
                                  ? 'mango'
                                  : dish.mainMacro === 'fats'
                                    ? 'chilli'
                                    : 'neutral'
                            }`}
                            aria-hidden="true"
                          />
                          <strong className="lp-plate-row__name">{dish.name}</strong>
                        </div>
                        {typeof dish.protein === 'number' && (
                          <span className="lp-plate-row__macros">
                            P {dish.protein}g · C {dish.carbs}g · F {dish.fats}g
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Centre Column: 3D Thali + thin-line sticker labels */}
              <div className="lp-plate-center">
                <svg
                  className="lp-plate-lines"
                  viewBox="0 0 100 100"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  <line x1="18" y1="12" x2="36" y2="31" stroke="#FFE1EA" strokeWidth="0.45" strokeDasharray="1.5 1.2" />
                  <line x1="82" y1="12" x2="53" y2="27" stroke="#FFE1EA" strokeWidth="0.45" strokeDasharray="1.5 1.2" />
                  <line x1="16" y1="84" x2="34" y2="62" stroke="#FFE1EA" strokeWidth="0.45" strokeDasharray="1.5 1.2" />
                  <line x1="84" y1="84" x2="53" y2="54" stroke="#FFE1EA" strokeWidth="0.45" strokeDasharray="1.5 1.2" />
                </svg>

                <div className="lp-plate-stickers" aria-hidden="true">
                  <StickerBadge variant="lassi" tilt="0deg" className="lp-plate-sticker--1">
                    Dal Tadka
                  </StickerBadge>
                  <StickerBadge variant="chilli" tilt="0deg" className="lp-plate-sticker--2">
                    Paneer
                  </StickerBadge>
                  <StickerBadge variant="mango" tilt="0deg" className="lp-plate-sticker--3">
                    Chapati
                  </StickerBadge>
                  <StickerBadge variant="coriander" tilt="0deg" className="lp-plate-sticker--4">
                    Rice
                  </StickerBadge>
                </div>

                {thaliInView || reducedMotion ? (
                  <ThaliScene
                    macros={SAMPLE_THALI_MACROS}
                    isSample
                    highlightedMacro={highlightedMacro}
                    activeDishId={activeDishId}
                    onDishHover={setActiveDishId}
                    hideReadout
                  />
                ) : (
                  <div className="lp-thali-stage__placeholder">
                    Loading interactive thali...
                  </div>
                )}
              </div>

              {/* Right Column: Sample Macro Cards + Total kcal */}
              <div className="lp-plate-macros">
                <div className="lp-plate-kcal">
                  <span className="lp-plate-kcal__label">Sample thali total</span>
                  <strong className="lp-plate-kcal__val">
                    {SAMPLE_THALI_MACROS.calories.toLocaleString()} kcal
                  </strong>
                </div>

                {macroCards.map((card) => {
                  const isActive = highlightedMacro === card.key;
                  return (
                    <button
                      key={card.key}
                      type="button"
                      onClick={() =>
                        setHighlightedMacro((prev) => (prev === card.key ? null : card.key))
                      }
                      aria-pressed={isActive}
                      className={`lp-macro-card lp-macro-card--${card.colorClass}${
                        isActive ? ' lp-macro-card--active' : ''
                      }`}
                    >
                      <div className="lp-macro-card__top">
                        <span className="lp-macro-card__name">{card.label}</span>
                        <strong className="lp-macro-card__grams">{card.grams} g</strong>
                      </div>
                      <div className="lp-macro-card__bar">
                        <div
                          className="lp-macro-card__bar-fill"
                          style={{ width: `${card.pct}%` }}
                        />
                      </div>
                      <div className="lp-macro-card__meta">
                        <span className="lp-macro-card__source">{card.mainSource}</span>
                        <span className="lp-macro-card__share">{card.pct}% by weight</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* 5. Statement Section */}
        <section className="lp-statement" aria-label="What Nutrify does">
          <p className="lp-statement__lead">
            NUTRIFY BRINGS TOGETHER{' '}
            <span className="lp-inline-chip lp-inline-chip--chilli" aria-hidden="true">
              <Utensils size={18} />
            </span>{' '}
            INDIAN DISHES,{' '}
            <span className="lp-inline-chip lp-inline-chip--mango" aria-hidden="true">
              <Apple size={18} />
            </span>{' '}
            FRUITS,{' '}
            <span className="lp-inline-chip lp-inline-chip--coriander" aria-hidden="true">
              <Carrot size={18} />
            </span>{' '}
            VEGETABLES AND{' '}
            <span className="lp-inline-chip lp-inline-chip--ultramarine" aria-hidden="true">
              <Beef size={18} />
            </span>{' '}
            PROTEIN ON ONE LIVE THALI.
          </p>
          <p className="lp-statement__sub">
            LOG A MEAL. WATCH YOUR PROTEIN, CARBS AND FATS FILL THE PLATE.
          </p>
        </section>

        {/* 6. Black Stats Strip with descriptors */}
        <section ref={statsRef} className="lp-strip" aria-label="Catalog numbers">
          <div className="lp-strip__inner">
            {STATS_STRIP.map((item) => (
              <div key={item.label} className="lp-strip__item">
                <strong className="lp-strip__num">
                  <StatCountUp
                    target={item.value}
                    active={statsInView}
                    reducedMotion={reducedMotion}
                  />
                </strong>
                <span className="lp-strip__label">{item.label}</span>
                <span className="lp-strip__desc">{item.descriptor}</span>
                <div className="lp-strip__bar" aria-hidden="true">
                  {item.segments ? (
                    <div className="lp-strip__bar-segments">
                      {item.segments.map((seg) => (
                        <span
                          key={seg.id}
                          className="lp-strip__bar-seg"
                          style={{ width: `${seg.pct}%`, backgroundColor: seg.color }}
                          title={`${seg.name}: ${seg.count}`}
                        />
                      ))}
                    </div>
                  ) : (
                    <div
                      className={`lp-strip__bar-fill lp-strip__bar-fill--${item.barColor}`}
                      style={{ width: `${item.pct}%` }}
                    />
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 7. Section A: #foods — FOOD CATEGORIES */}
        <section id="foods" className="lp-foods" aria-labelledby="foods-heading">
          <div className="lp-foods__inner">
            <div className="lp-foods__head">
              <div>
                <h2 id="foods-heading" tabIndex={-1} className="lp-section-title">
                  FOOD CATEGORIES
                </h2>
                <p className="lp-section-sub">
                  Explore all {CATALOG_CATEGORIES.length} categories in Nutrify&apos;s{' '}
                  {CATALOG_TOTALS.total}-food catalog.
                </p>
              </div>

              <div className="lp-carousel__controls">
                <button
                  type="button"
                  className="lp-carousel__arrow"
                  onClick={() => stepCategory(-1)}
                  aria-label="Previous category"
                >
                  <ChevronLeft size={20} aria-hidden="true" />
                </button>
                <span className="lp-carousel__counter" aria-live="polite">
                  {activeCatIdx + 1} / {CATALOG_CATEGORIES.length}
                </span>
                <button
                  type="button"
                  className="lp-carousel__arrow"
                  onClick={() => stepCategory(1)}
                  aria-label="Next category"
                >
                  <ChevronRight size={20} aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Category Carousel */}
            <div
              className="lp-carousel"
              role="region"
              aria-roledescription="carousel"
              aria-label="Food categories"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'ArrowLeft') {
                  e.preventDefault();
                  stepCategory(-1);
                } else if (e.key === 'ArrowRight') {
                  e.preventDefault();
                  stepCategory(1);
                }
              }}
              onTouchStart={(e) => {
                touchStartXRef.current = e.touches[0]?.clientX ?? null;
              }}
              onTouchEnd={(e) => {
                if (touchStartXRef.current === null) return;
                const dx = (e.changedTouches[0]?.clientX ?? 0) - touchStartXRef.current;
                touchStartXRef.current = null;
                if (Math.abs(dx) > 40) {
                  stepCategory(dx < 0 ? 1 : -1);
                }
              }}
            >
              <div className="lp-carousel__stage">
                {[
                  { cat: prevCategory, role: 'prev' },
                  { cat: activeCategory, role: 'active' },
                  { cat: nextCategory, role: 'next' },
                ].map(({ cat, role }) => {
                  const isActive = role === 'active';
                  return (
                    <button
                      key={`${role}-${cat.id}`}
                      type="button"
                      onClick={() => selectCategoryById(cat.id)}
                      aria-pressed={isActive}
                      aria-label={`${cat.name}, ${cat.count} foods`}
                      className={`lp-cat-card lp-cat-card--${role}`}
                    >
                      <div className="lp-cat-card__top">
                        <span className="lp-cat-card__count">{cat.count} foods</span>
                        {isActive && <span className="lp-cat-card__badge">Selected</span>}
                      </div>

                      <h3 className="lp-cat-card__name">{cat.name}</h3>

                      <ul className="lp-cat-card__examples">
                        {cat.examples.slice(0, 3).map((ex) => (
                          <li key={ex}>{ex}</li>
                        ))}
                      </ul>

                      {cat.topProtein && (
                        <div className="lp-cat-card__protein">
                          <span className="lp-cat-card__protein-label">Highest protein</span>
                          <strong className="lp-cat-card__protein-val">
                            {cat.topProtein.name} · {cat.topProtein.grams} g / 100 g
                          </strong>
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Filtered Food Grid Controls */}
            <div className="lp-foods__toolbar">
              <div className="lp-foods__toolbar-left">
                <h3 className="lp-foods__grid-title">
                  {activeCategory.name} ({filteredCategoryFoods.length})
                </h3>
                <button
                  type="button"
                  aria-pressed={vegOnly}
                  onClick={() => {
                    setVegOnly((v) => !v);
                    setShowAllFoods(false);
                  }}
                  className={`lp-veg-toggle${vegOnly ? ' lp-veg-toggle--active' : ''}`}
                >
                  <span className="lp-veg-mark lp-veg-mark--veg" aria-hidden="true">
                    <span className="lp-veg-mark__dot" />
                  </span>
                  <span>{vegOnly ? 'Veg only' : 'All / Veg only'}</span>
                </button>
              </div>

              <label className="lp-foods__search">
                <Search size={16} aria-hidden="true" />
                <input
                  type="search"
                  value={foodSearch}
                  onChange={(e) => {
                    setFoodSearch(e.target.value);
                    setShowAllFoods(false);
                  }}
                  placeholder={`Search ${activeCategory.name.toLowerCase()}...`}
                  aria-label={`Search foods in ${activeCategory.name}`}
                />
              </label>
            </div>

            {/* Filtered Food Grid */}
            {displayedCategoryFoods.length === 0 ? (
              <div className="lp-foods__empty">
                <p>No foods match your filter in {activeCategory.name}.</p>
                <button
                  type="button"
                  className="tp-btn tp-btn--mango"
                  onClick={() => {
                    setVegOnly(false);
                    setFoodSearch('');
                  }}
                >
                  Reset filters
                </button>
              </div>
            ) : (
              <div className="lp-food-grid">
                {displayedCategoryFoods.map((food) => {
                  const barPct = (grams) =>
                    grams > 0 ? Math.min(100, Math.max(6, Math.round((grams / 50) * 100))) : 0;

                  return (
                    <article key={food.id} className="lp-food-card">
                      <div className="lp-food-card__head">
                        <h4 className="lp-food-card__name">{food.name}</h4>
                        <span
                          className={`lp-veg-mark lp-veg-mark--${food.isVeg ? 'veg' : 'nonveg'}`}
                          title={food.isVeg ? 'Vegetarian' : 'Non-Vegetarian'}
                          aria-label={food.isVeg ? 'Vegetarian' : 'Non-Vegetarian'}
                        >
                          <span className="lp-veg-mark__dot" />
                        </span>
                      </div>

                      <div className="lp-food-card__kcal">
                        <strong>{food.calories} kcal</strong>
                        <span>per 100 g</span>
                      </div>

                      <div className="lp-food-card__macros">
                        <div className="lp-food-macro">
                          <div className="lp-food-macro__row">
                            <span>Protein</span>
                            <span>{food.protein} g</span>
                          </div>
                          <div className="lp-food-macro__track" aria-hidden="true">
                            <div
                              className="lp-food-macro__fill lp-food-macro__fill--coriander"
                              style={{ width: `${barPct(food.protein)}%` }}
                            />
                          </div>
                        </div>

                        <div className="lp-food-macro">
                          <div className="lp-food-macro__row">
                            <span>Carbs</span>
                            <span>{food.carbs} g</span>
                          </div>
                          <div className="lp-food-macro__track" aria-hidden="true">
                            <div
                              className="lp-food-macro__fill lp-food-macro__fill--mango"
                              style={{ width: `${barPct(food.carbs)}%` }}
                            />
                          </div>
                        </div>

                        <div className="lp-food-macro">
                          <div className="lp-food-macro__row">
                            <span>Fats</span>
                            <span>{food.fats} g</span>
                          </div>
                          <div className="lp-food-macro__track" aria-hidden="true">
                            <div
                              className="lp-food-macro__fill lp-food-macro__fill--chilli"
                              style={{ width: `${barPct(food.fats)}%` }}
                            />
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}

            <div className="lp-foods__footer">
              {filteredCategoryFoods.length > 8 && !showAllFoods && (
                <button
                  type="button"
                  className="tp-btn lp-foods__show-more"
                  onClick={() => setShowAllFoods(true)}
                >
                  Show more ({filteredCategoryFoods.length - 8} more)
                </button>
              )}

              <Link to="/register" className="tp-btn tp-btn--ultramarine lp-foods__cta">
                <span>Log these in Nutrify</span>
                <ArrowUpRight size={16} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </section>

        {/* 8. #protein — PROTEIN CHAMPIONS */}
        <section id="protein" ref={proteinRef} className="lp-protein" aria-labelledby="protein-heading">
          <div className="lp-protein__inner">
            <div className="lp-protein__head">
              <div>
                <h2 id="protein-heading" tabIndex={-1} className="lp-section-title">
                  PROTEIN CHAMPIONS
                </h2>
                <p className="lp-section-sub">
                  Top 5 foods ranked by protein per 100 g.
                </p>
              </div>

              <button
                type="button"
                aria-pressed={proteinVegOnly}
                onClick={() => setProteinVegOnly((v) => !v)}
                className={`lp-veg-toggle${proteinVegOnly ? ' lp-veg-toggle--active' : ''}`}
              >
                <span className="lp-veg-mark lp-veg-mark--veg" aria-hidden="true">
                  <span className="lp-veg-mark__dot" />
                </span>
                <span>{proteinVegOnly ? 'Vegetarian only' : 'All foods / Vegetarian only'}</span>
              </button>
            </div>

            <div className="lp-protein__bars">
              {topProteinFoods.map((food, idx) => {
                const widthPct = Math.max(24, Math.round((food.protein / maxTopProtein) * 100));
                const tierClass =
                  food.rank === 1
                    ? 'ultramarine'
                    : food.rank === 2
                      ? 'mango'
                      : food.rank === 3
                        ? 'coriander'
                        : 'grey';

                return (
                  <div key={food.id} className="lp-protein-row">
                    <div
                      className={`lp-protein-bar lp-protein-bar--${tierClass}`}
                      style={{ width: `${widthPct}%` }}
                    >
                      <motion.span
                        className="lp-protein-bar__bg"
                        aria-hidden="true"
                        style={{ transformOrigin: 'left center' }}
                        initial={reducedMotion ? false : { scaleX: 0.15, opacity: 0.6 }}
                        animate={
                          reducedMotion || proteinInView
                            ? { scaleX: 1, opacity: 1 }
                            : { scaleX: 0.15, opacity: 0.6 }
                        }
                        transition={
                          reducedMotion
                            ? { duration: 0 }
                            : { duration: 0.55, delay: idx * 0.06, ease: [0.22, 1, 0.36, 1] }
                        }
                      />
                      <div className="lp-protein-bar__left">
                        <span className="lp-protein-bar__rank">#{food.rank}</span>
                        <span
                          className={`lp-veg-mark lp-veg-mark--${food.isVeg ? 'veg' : 'nonveg'}`}
                          title={food.isVeg ? 'Vegetarian' : 'Non-Vegetarian'}
                          aria-label={food.isVeg ? 'Vegetarian' : 'Non-Vegetarian'}
                        >
                          <span className="lp-veg-mark__dot" />
                        </span>
                        <strong className="lp-protein-bar__name">{food.name}</strong>
                      </div>

                      <div className="lp-protein-bar__right">
                        <strong className="lp-protein-bar__val">{food.protein}</strong>
                        <span className="lp-protein-bar__unit">g protein / 100 g</span>
                      </div>
                    </div>

                    <div className="lp-protein-row__split">
                      Protein {food.protein} g · Carbs {food.carbs} g · Fats {food.fats} g
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="lp-leaders">
              {MACRO_LEADERS.map((leader) => (
                <div key={leader.id} className={`lp-leader-card lp-leader-card--${leader.variant}`}>
                  <span className="lp-leader-card__label">{leader.label}</span>
                  <strong className="lp-leader-card__food">{leader.food}</strong>
                  <div className="lp-leader-card__val-row">
                    <strong className="lp-leader-card__val">{leader.value}</strong>
                    <span className="lp-leader-card__unit">{leader.unit}</span>
                  </div>
                </div>
              ))}
            </div>

            <p className="lp-protein__footnote">
              Values per 100 g from Nutrify&apos;s food catalog.
            </p>
          </div>
        </section>

        {/* 9. #how-it-works — HOW IT WORKS + Inside the app */}
        <section id="how-it-works" className="lp-hiw" aria-labelledby="how-it-works-heading">
          <div className="lp-hiw__inner">
            <div className="lp-hiw__head">
              <h2 id="how-it-works-heading" tabIndex={-1} className="lp-section-title">
                HOW IT WORKS
              </h2>
              <p className="lp-section-sub">
                Four quick steps from account setup to a live macro thali.
              </p>
            </div>

            <div className="lp-steps-grid">
              {/* Step 01: Sign up */}
              <article className="lp-step-card lp-step-card--white">
                <div className="lp-step-card__top">
                  <span className="lp-step-card__num">01</span>
                  <h3 className="lp-step-card__title">Sign up</h3>
                </div>
                <p className="lp-step-card__desc">
                  Create your account in two short steps with your profile details.
                </p>
                <div className="lp-step-visual lp-step-visual--fields">
                  {REGISTER_FORM_PREVIEW_FIELDS.map((field) => (
                    <span key={field.label} className="lp-mini-field">
                      <span className="lp-mini-field__step">S{field.step}</span>
                      {field.label}
                    </span>
                  ))}
                </div>
              </article>

              {/* Step 02: Find food */}
              <article className="lp-step-card lp-step-card--mango">
                <div className="lp-step-card__top">
                  <span className="lp-step-card__num">02</span>
                  <h3 className="lp-step-card__title">Find food</h3>
                </div>
                <p className="lp-step-card__desc">
                  Search across {CATALOG_TOTALS.total} foods and filter by category or veg mark.
                </p>
                <div className="lp-step-visual lp-step-visual--search">
                  <div className="lp-mini-search">
                    <Search size={14} aria-hidden="true" />
                    <span>Search foods...</span>
                  </div>
                  <div className="lp-mini-results">
                    {HOW_IT_WORKS_SEARCH_PREVIEW.map((item) => (
                      <div key={item.id} className="lp-mini-result">
                        <span className="lp-mini-result__left">
                          <span
                            className={`lp-veg-mark lp-veg-mark--${item.isVeg ? 'veg' : 'nonveg'}`}
                            aria-hidden="true"
                          >
                            <span className="lp-veg-mark__dot" />
                          </span>
                          <span>{item.name}</span>
                        </span>
                        <strong>{item.calories} kcal</strong>
                      </div>
                    ))}
                  </div>
                </div>
              </article>

              {/* Step 03: Add servings */}
              <article className="lp-step-card lp-step-card--ultramarine">
                <div className="lp-step-card__top">
                  <span className="lp-step-card__num">03</span>
                  <h3 className="lp-step-card__title">Add servings</h3>
                </div>
                <p className="lp-step-card__desc">
                  Pick your 100 g serving count and see calories update live before logging.
                </p>
                <div className="lp-step-visual lp-step-visual--stepper">
                  <div className="lp-mini-stepper-head">
                    <strong>{HOW_IT_WORKS_STEPPER_FOOD.name}</strong>
                    <span>{HOW_IT_WORKS_STEPPER_FOOD.calories} kcal / 100 g</span>
                  </div>
                  <div className="lp-mini-stepper-controls">
                    <div className="lp-mini-stepper" role="group" aria-label="Sample servings stepper">
                      <button
                        type="button"
                        aria-label="Decrease sample servings"
                        onClick={() => setDemoServings((s) => Math.max(1, s - 1))}
                      >
                        <Minus size={14} aria-hidden="true" />
                      </button>
                      <span>{demoServings}</span>
                      <button
                        type="button"
                        aria-label="Increase sample servings"
                        onClick={() => setDemoServings((s) => Math.min(10, s + 1))}
                      >
                        <Plus size={14} aria-hidden="true" />
                      </button>
                    </div>
                    <strong className="lp-mini-stepper-total">
                      {HOW_IT_WORKS_STEPPER_FOOD.calories * demoServings} kcal
                    </strong>
                  </div>
                </div>
              </article>

              {/* Step 04: Watch your thali */}
              <article className="lp-step-card lp-step-card--lassi">
                <div className="lp-step-card__top">
                  <span className="lp-step-card__num">04</span>
                  <h3 className="lp-step-card__title">Watch your thali</h3>
                </div>
                <p className="lp-step-card__desc">
                  Every meal updates your protein, carbs, and fats share on the 3D steel thali.
                </p>
                <div className="lp-step-visual lp-step-visual--bar">
                  <div className="lp-hero-bar__track" aria-hidden="true">
                    {macroCards.map((m) => (
                      <div
                        key={m.key}
                        className={`lp-hero-bar__seg lp-hero-bar__seg--${m.colorClass}`}
                        style={{ width: `${m.pct}%` }}
                      />
                    ))}
                  </div>
                  <div className="lp-mini-macro-legend">
                    {macroCards.map((m) => (
                      <span key={m.key}>
                        <span className={`lp-dot lp-dot--${m.colorClass}`} aria-hidden="true" />
                        {m.label} {m.grams} g
                      </span>
                    ))}
                  </div>
                </div>
              </article>
            </div>

            {/* Bento grid: Inside the app */}
            <div className="lp-inside">
              <h3 className="lp-inside__title">Inside the app</h3>
              <div className="lp-bento-grid">
                {INSIDE_APP_FEATURES.map((feat, idx) => (
                  <article
                    key={feat.id}
                    className={`lp-bento-card lp-bento-card--${feat.variant}${
                      idx === 0 ? ' lp-bento-card--wide' : ''
                    }`}
                  >
                    <span className="lp-bento-card__route">{feat.route}</span>
                    <h4 className="lp-bento-card__title">{feat.title}</h4>
                    <p className="lp-bento-card__desc">{feat.description}</p>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 10. Closing Call to Action */}
        <section className="lp-closing" aria-label="Start your thali">
          <div className="lp-closing__inner">
            <div className="lp-closing__icon" aria-hidden="true">
              <NutrifyMark size={44} />
            </div>
            <h2 className="lp-closing__title">START YOUR THALI</h2>
            <Link to="/register" className="lp-closing__cta">
              <span>Create account</span>
              <span className="lp-hero__cta-circle" aria-hidden="true">
                <ArrowUpRight size={16} />
              </span>
            </Link>
          </div>
        </section>
      </main>

      {/* 11. Ultramarine Footer */}
      <footer className="lp-footer">
        <div className="lp-footer__blob lp-footer__blob--1" aria-hidden="true" />
        <div className="lp-footer__blob lp-footer__blob--2" aria-hidden="true" />

        <div className="lp-footer__inner">
          <div className="lp-footer__col">
            <h3 className="lp-footer__heading">Product</h3>
            <ul className="lp-footer__links">
              <li>
                <a href="#top" onClick={handleLogoClick}>
                  Home
                </a>
              </li>
              <li>
                <a
                  href="#foods"
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToSection('foods');
                  }}
                >
                  Foods
                </a>
              </li>
              <li>
                <Link to="/login">Log in</Link>
              </li>
              <li>
                <Link to="/register">Register</Link>
              </li>
            </ul>
          </div>

          <div className="lp-footer__col">
            <h3 className="lp-footer__heading">Built with</h3>
            <ul className="lp-footer__stack">
              {BUILT_WITH.map((pkgName) => (
                <li key={pkgName}>{pkgName}</li>
              ))}
            </ul>
          </div>

          <div className="lp-footer__col lp-footer__col--creator">
            <h3 className="lp-footer__heading">Nutrify</h3>
            <p className="lp-footer__credit">
              Built by Kriethikesh, B.E. CSE, Sri Eshwar College of Engineering
            </p>
            <p className="lp-footer__note">Student project, not medical advice.</p>

            {(SOCIAL_LINKS.github || SOCIAL_LINKS.linkedin) && (
              <div className="lp-footer__socials">
                {SOCIAL_LINKS.github && (
                  <a
                    href={SOCIAL_LINKS.github}
                    target="_blank"
                    rel="noreferrer"
                    aria-label="GitHub"
                    title="GitHub"
                    className="lp-footer__social-btn"
                  >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                      <path d="M12 2C6.48 2 2 6.58 2 12.26c0 4.53 2.87 8.37 6.84 9.73.5.09.68-.22.68-.49 0-.24-.01-.88-.01-1.73-2.78.62-3.37-1.37-3.37-1.37-.45-1.18-1.11-1.5-1.11-1.5-.91-.64.07-.63.07-.63 1 .07 1.53 1.06 1.53 1.06.9 1.57 2.36 1.12 2.94.86.09-.67.35-1.12.63-1.38-2.22-.26-4.56-1.14-4.56-5.08 0-1.12.39-2.04 1.03-2.76-.1-.26-.45-1.31.1-2.72 0 0 .84-.28 2.75 1.05A9.3 9.3 0 0 1 12 6.84c.85 0 1.71.12 2.51.35 1.91-1.33 2.75-1.05 2.75-1.05.55 1.41.2 2.46.1 2.72.64.72 1.03 1.64 1.03 2.76 0 3.95-2.34 4.82-4.57 5.07.36.32.68.94.68 1.9 0 1.37-.01 2.48-.01 2.82 0 .27.18.59.69.49A10.27 10.27 0 0 0 22 12.26C22 6.58 17.52 2 12 2z" />
                    </svg>
                    <span>GitHub</span>
                  </a>
                )}
                {SOCIAL_LINKS.linkedin && (
                  <a
                    href={SOCIAL_LINKS.linkedin}
                    target="_blank"
                    rel="noreferrer"
                    aria-label="LinkedIn"
                    title="LinkedIn"
                    className="lp-footer__social-btn"
                  >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                      <path d="M6.94 8.5H3.56V19.5H6.94V8.5ZM5.25 3.5C4.14 3.5 3.25 4.39 3.25 5.5C3.25 6.6 4.14 7.5 5.25 7.5C6.35 7.5 7.25 6.6 7.25 5.5C7.25 4.39 6.35 3.5 5.25 3.5ZM20.44 13.02C20.44 9.88 18.76 8.21 16.21 8.21C14.37 8.21 13.48 9.22 13.01 9.95V8.5H9.64C9.69 9.45 9.64 19.5 9.64 19.5H13.01V13.36C13.01 13.02 13.04 12.69 13.14 12.45C13.41 11.78 14.01 11.09 15.05 11.09C16.38 11.09 17.04 12.1 17.04 13.59V19.5H20.44V13.02Z" />
                    </svg>
                    <span>LinkedIn</span>
                  </a>
                )}
              </div>
            )}
          </div>
        </div>
      </footer>
    </div>
  );
}

export default LandingPage;
