import { Link } from 'react-router-dom';

/**
 * Official MIT-ADT University logo lockup paired with STUDENTPULSE branding.
 * Renders the official raster logo flush inside its rounded container while preserving aspect ratio.
 */
function BrandLockup({ variant = 'header', showSubtitle = true, to = '/' }) {
  const isHeader = variant === 'header';

  const content = (
    <div className="flex items-center gap-2 sm:gap-3.5 min-w-0">
      <div className="rounded-lg overflow-hidden shadow-xs border border-black/10 shrink-0 leading-none">
        <img
          src="/assets/official-mit-adt-logo.png"
          alt="MIT-ADT University Official Logo"
          className={
            isHeader
              ? 'h-7 sm:h-10 w-auto object-contain block'
              : 'h-8 sm:h-12 w-auto object-contain block'
          }
        />
      </div>
      <div className="min-w-0">
        <div
          className={`font-bold tracking-tight leading-tight whitespace-nowrap ${
            isHeader ? 'text-white text-[13px] sm:text-base' : 'text-mit-ink text-sm sm:text-lg'
          }`}
        >
          STUDENT
          <span className={isHeader ? 'text-amber-200' : 'text-mit-violet-600'}>PULSE</span>
        </div>
        {showSubtitle && (
          <div
            className={`hidden sm:block text-xs truncate ${
              isHeader ? 'text-white/85' : 'text-mit-slate'
            }`}
          >
            Measuring Growth. Enabling Excellence.
          </div>
        )}
      </div>
    </div>
  );

  if (to) {
    return (
      <Link
        to={to}
        className="inline-flex items-center min-w-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/60 rounded-lg"
      >
        {content}
      </Link>
    );
  }

  return content;
}

export default BrandLockup;
