import NutrifyMark from './NutrifyMark';
import StickerBadge from './StickerBadge';
import ThaliScene from './ThaliScene';
import './LoginVisual.css';

const SAMPLE_THALI_MACROS = {
  protein: 92,
  carbs: 185,
  fats: 58,
};

function LoginVisual({
  focusField = null,
  lidClosed = false,
  spinSuccess = false,
  shakeKey = 0,
}) {
  return (
    <aside className="thali-hero" aria-label="Interactive 3D Thali preview">
      <div className="thali-hero__top">
        <div className="thali-hero__brand">
          <NutrifyMark size={36} />
          <span className="thali-hero__brand-name">Nutrify</span>
        </div>

        <StickerBadge variant="mango" tilt="2deg">
          Sample thali
        </StickerBadge>
      </div>

      <div className="thali-hero__headline-wrap">
        <h2 className="thali-hero__headline">What&apos;s on your plate?</h2>
      </div>

      <div className="thali-hero__stage">
        {/* Thin connector lines from each sticker to its dish on the plate */}
        <svg
          className="thali-hero__lines"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          {/* Dal Tadka (top-left) -> Dal katori */}
          <line x1="16" y1="15" x2="35" y2="33" stroke="#FFE1EA" strokeWidth="0.45" strokeDasharray="1.4 1.2" />
          {/* Paneer (top-right) -> Paneer katori */}
          <line x1="84" y1="15" x2="52" y2="27" stroke="#FFE1EA" strokeWidth="0.45" strokeDasharray="1.4 1.2" />
          {/* Roti (bottom-left) -> Folded rotis */}
          <line x1="15" y1="74" x2="34" y2="57" stroke="#FFE1EA" strokeWidth="0.45" strokeDasharray="1.4 1.2" />
          {/* Rice (bottom-right) -> Centre rice mound */}
          <line x1="84" y1="74" x2="54" y2="49" stroke="#FFE1EA" strokeWidth="0.45" strokeDasharray="1.4 1.2" />
        </svg>

        <div className="thali-hero__stickers" aria-hidden="true">
          <StickerBadge variant="lassi" tilt="-4deg" className="thali-hero__sticker--1">
            Dal Tadka
          </StickerBadge>
          <StickerBadge variant="coriander" tilt="4deg" className="thali-hero__sticker--2">
            Paneer
          </StickerBadge>
          <StickerBadge variant="mango" tilt="-3deg" className="thali-hero__sticker--3">
            Roti
          </StickerBadge>
          <StickerBadge variant="chilli" tilt="4deg" className="thali-hero__sticker--4">
            Rice
          </StickerBadge>
        </div>

        <ThaliScene
          macros={SAMPLE_THALI_MACROS}
          isSample
          focusField={focusField}
          lidClosed={lidClosed}
          spinSuccess={spinSuccess}
          shakeKey={shakeKey}
        />
      </div>
    </aside>
  );
}

export default LoginVisual;
