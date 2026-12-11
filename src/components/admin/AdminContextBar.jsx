import { RotateCcw, ShieldCheck } from 'lucide-react';
import { useEcosystem } from '../../context/EcosystemContext';

const ROMAN_SEM = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];

function AdminContextBar({ title, subtitle, showSemesterFilter = true }) {
  const { adminSemesterNumber, setAdminSemesterNumber, resetAllDemoData } = useEcosystem();

  return (
    <section className="mit-card p-4 sm:p-5 space-y-3">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-lg sm:text-xl font-bold text-mit-ink">{title}</h1>
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-800 bg-blue-50 border border-blue-200 rounded-full px-2.5 py-0.5">
              <ShieldCheck className="w-3 h-3" />
              Simulated Admin View · Illustrative Prototype Data
            </span>
          </div>
          {subtitle && <p className="text-xs sm:text-sm text-mit-slate mt-1">{subtitle}</p>}
        </div>

        <button
          type="button"
          onClick={resetAllDemoData}
          className="inline-flex items-center gap-1.5 rounded-lg border border-mit-border bg-white hover:bg-slate-50 text-mit-slate hover:text-mit-ink text-xs font-semibold px-3 py-1.5 transition-colors cursor-pointer shrink-0"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset Demo Data
        </button>
      </div>

      {showSemesterFilter && (
        <div className="pt-2.5 border-t border-mit-border flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-mit-muted">
            Cohort Snapshot Semester Filter
          </span>
          <div className="flex flex-wrap items-center gap-1">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((sem) => (
              <button
                key={sem}
                type="button"
                onClick={() => setAdminSemesterNumber(sem)}
                className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                  adminSemesterNumber === sem
                    ? 'bg-blue-700 text-white shadow-xs'
                    : 'bg-mit-canvas/70 text-mit-slate hover:bg-blue-50 hover:text-blue-800'
                }`}
              >
                Sem {ROMAN_SEM[sem]}
              </button>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}

export default AdminContextBar;
