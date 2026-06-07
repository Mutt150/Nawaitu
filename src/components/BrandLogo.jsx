import nawaituMark from '../assets/brand/nawaitu-mark.png';

const BrandLogo = ({
  className = '',
  showSubtitle = false,
  markOnly = false,
  inverted = false,
  size = 'md',
}) => {
  const classes = [
    'brand-logo',
    `brand-logo--${size}`,
    markOnly ? 'brand-logo--mark-only' : '',
    inverted ? 'brand-logo--inverted' : '',
    className,
  ].filter(Boolean).join(' ');

  return (
    <span className={classes}>
      <span className="brand-logo__mark-wrap" aria-hidden="true">
        <img className="brand-logo__mark" src={nawaituMark} alt="" />
      </span>

      {!markOnly && (
        <span className="brand-logo__copy">
          <span className="brand-logo__word">Nawaitu</span>
          {showSubtitle && <span className="brand-logo__subtitle">Faith Tracker</span>}
        </span>
      )}
    </span>
  );
};

export default BrandLogo;
