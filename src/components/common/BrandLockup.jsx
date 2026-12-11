import { Link } from 'react-router-dom';

/**
 * Official MIT-ADT University logo lockup paired with MIT-ADT ELEVATE branding.
 * Uses the official raster logo directly from public/assets without distortion or recreation.
 */
function BrandLockup({ variant = 'header', showSubtitle = true, to = '/' }) {
  const isHeader = variant === 'header';

  const content = (
    <div className="flex items-center gap-2 sm:gap-3 min-w-0">
      <div className="bg-white rounded-lg px-1 sm:px-1.5 py-0.5 sm:py-1 shadow-xs border border-black/5 shrink-0">
        <img
          src="/assets/official-mit-adt-logo.png"
          alt="MIT-ADT University Official Logo"
          className={isHeader ? 'h-8 sm:h-10 w-auto object-contain block' : 'h-10 sm:h-12 w-auto object-contain block'}
        />
      </div>
      <div className="min-w-0">
        <div
          className={`font-bold tracking-tight leading-tight truncate ${
            isHeader ? 'text-white text-sm sm:text-base' : 'text-mit-ink text-base sm:text-lg'
          }`}
        >
          <span className={`sm:hidden ${isHeader ? 'text-amber-200' : 'text-mit-violet-600'}`}>ELEVATE</span>
          <span className="hidden sm:inline">
            MIT-ADT <span className={isHeader ? 'text-amber-200' : 'text-mit-violet-600'}>ELEVATE</span>
          </span>
        </div>
        {showSubtitle && (
          <div
            className={`hidden sm:block text-xs truncate ${
              isHeader ? 'text-white/85' : 'text-mit-slate'
            }`}
          >
            Student Competency Assessment &amp; Development Ecosystem
          </div>
        )}
      </div>
    </div>
  );

  if (to) {
    return (
      <Link to={to} className="inline-flex items-center min-w-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/60 rounded-lg">
        {content}
      </Link>
    );
  }

  return content;
}

export default BrandLockup;
