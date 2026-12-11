import './StickerBadge.css';

function StickerBadge({
  children,
  variant = 'lassi',
  tilt = '0deg',
  className = '',
}) {
  return (
    <span
      className={`sticker-badge sticker-badge--${variant} ${className}`.trim()}
      style={{ '--sticker-tilt': tilt }}
    >
      {children}
    </span>
  );
}

export default StickerBadge;
