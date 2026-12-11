import { Info } from 'lucide-react';

function DemoDataBanner({ compact = false }) {
  return (
    <div
      role="status"
      aria-label="Illustrative prototype notice"
      className={`bg-amber-50/95 border-b border-amber-200/80 text-amber-950 ${
        compact ? 'px-4 py-1.5 text-xs' : 'px-4 sm:px-6 py-2 text-xs sm:text-[13px]'
      }`}
    >
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-start sm:items-center gap-2">
          <Info className="w-4 h-4 text-amber-700 shrink-0 mt-0.5 sm:mt-0" />
          <span>
            <strong className="font-semibold">Illustrative Prototype Mode:</strong>{' '}
            All student profiles, competency scores, and outcomes shown in this prototype are fictional demo data. Competency levels and rules remain configurable pending mentor approval.
          </span>
        </div>
        <span className="hidden sm:inline-block text-[11px] font-medium text-amber-800 bg-amber-100/90 border border-amber-200 rounded-full px-2.5 py-0.5 shrink-0">
          Demo Environment · Simulated Role Access
        </span>
      </div>
    </div>
  );
}

export default DemoDataBanner;
