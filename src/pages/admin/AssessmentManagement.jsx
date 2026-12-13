import { useState } from 'react';
import { CalendarClock, ClipboardCheck, Layers } from 'lucide-react';
import AdminContextBar from '../../components/admin/AdminContextBar';
import { useEcosystem } from '../../context/EcosystemContext';

const ROMAN_SEM = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];

function AssessmentManagement() {
  const {
    assessmentCycles,
    setAssessmentCycles,
    diagnosticPrompts,
    competencyConfig,
    schools,
    adminSemesterNumber,
    institutionalSummary,
  } = useEcosystem();

  const [schoolFilter, setSchoolFilter] = useState('ALL');

  const toggleCycleStatus = (cycleId) => {
    setAssessmentCycles((prev) =>
      prev.map((c) =>
        c.id === cycleId
          ? {
              ...c,
              status: c.status.startsWith('Active') ? 'Scheduled (Demo)' : 'Active (Demo)',
            }
          : c
      )
    );
  };

  const filteredSnapshots = institutionalSummary.snapshots.filter(
    (s) => schoolFilter === 'ALL' || s.studentInfo.schoolId === schoolFilter
  );

  return (
    <div className="space-y-5">
      <AdminContextBar
        title="Assessment Cycles, Rubrics & Parameters"
        subtitle="Manage illustrative assessment cycles, inspect initial diagnostic parameters, and review simulated cohort participation."
      />

      {/* Prototype Honesty Notice */}
      <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-3.5 text-xs text-blue-950">
        <strong>Simulated Prototype Records:</strong> Assessment cycles and participation summaries below demonstrate the proposed governance workflow using illustrative records—no live university examination submissions occur in this prototype.
      </div>

      {/* Assessment Cycles */}
      <section className="mit-card p-5 space-y-3">
        <h2 className="text-base font-bold text-mit-ink flex items-center gap-2">
          <CalendarClock className="w-4 h-4 text-blue-700" />
          Configured Assessment Cycles (Demo)
        </h2>

        <div className="grid md:grid-cols-2 gap-3.5">
          {assessmentCycles.map((cycle) => {
            const isActive = cycle.status.startsWith('Active');
            return (
              <div
                key={cycle.id}
                className="rounded-xl border border-mit-border bg-white p-4 flex items-center justify-between gap-3"
              >
                <div>
                  <div className="text-sm font-bold text-mit-ink">{cycle.label}</div>
                  <div className="text-xs text-mit-muted mt-0.5">Window: {cycle.window}</div>
                </div>
                <button
                  type="button"
                  onClick={() => toggleCycleStatus(cycle.id)}
                  className={`shrink-0 rounded-full border px-3 py-1 text-xs font-semibold cursor-pointer transition-colors ${
                    isActive
                      ? 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100'
                      : 'bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200'
                  }`}
                >
                  {cycle.status}
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Assessment Rubrics + Initial Diagnostic Overview */}
      <section className="grid lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5 mit-card p-5 space-y-3">
          <h2 className="text-base font-bold text-mit-ink flex items-center gap-2">
            <Layers className="w-4 h-4 text-blue-700" />
            Active Rubric Weights (Configurable)
          </h2>
          <div className="space-y-2">
            {competencyConfig.dimensions.map((dim) => (
              <div
                key={dim.id}
                className="rounded-xl border border-mit-border bg-mit-canvas/40 px-3 py-2 text-xs space-y-1"
              >
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-mit-ink">{dim.name}</span>
                  <span className="font-bold text-blue-800 mit-tabular">
                    {Math.round(dim.weight * 100)}%
                  </span>
                </div>
                {Array.isArray(dim.rubricBands) && dim.rubricBands.length > 0 && (
                  <div className="text-[11px] text-mit-muted leading-snug pt-0.5">
                    {dim.rubricBands.map((b) => b.tier).join(' · ')}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-7 mit-card p-5 space-y-3">
          <h2 className="text-base font-bold text-mit-ink flex items-center gap-2">
            <ClipboardCheck className="w-4 h-4 text-blue-700" />
            Initial Diagnostic Assessment Overview ({diagnosticPrompts.length} Dimensions)
          </h2>
          <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
            {diagnosticPrompts.map((item, idx) => (
              <div key={item.id} className="rounded-xl border border-mit-border bg-white p-3 text-xs space-y-1">
                <div className="font-semibold text-mit-ink">
                  Q{idx + 1}. {item.prompt}
                </div>
                <div className="text-[11px] text-mit-muted">
                  Maps to <strong className="text-mit-slate">{item.dimensionId}</strong> · Scoring tiers:{' '}
                  {item.options.map((o) => o.score).join(' / ')}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Illustrative Participation Summary with School Filter */}
      <section className="mit-card p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-mit-ink">
              Illustrative Participation Summary (Sem {ROMAN_SEM[adminSemesterNumber]})
            </h2>
            <p className="text-xs text-mit-muted">
              Filtered by School and Cohort Semester Snapshot
            </p>
          </div>

          <select
            value={schoolFilter}
            onChange={(e) => setSchoolFilter(e.target.value)}
            aria-label="Filter assessment participation by School"
            className="rounded-xl border border-mit-border bg-white px-3 py-1.5 text-xs sm:text-sm font-medium text-mit-ink"
          >
            <option value="ALL">All Four Schools</option>
            {schools.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name} ({s.code})
              </option>
            ))}
          </select>
        </div>

        {filteredSnapshots.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm border-collapse">
              <thead>
                <tr className="border-b border-mit-border text-mit-muted">
                  <th className="py-2 pr-4 font-semibold">Student (Demo)</th>
                  <th className="py-2 px-3 font-semibold">School</th>
                  <th className="py-2 px-3 font-semibold">Cycle</th>
                  <th className="py-2 px-3 font-semibold">Evaluation Score</th>
                  <th className="py-2 pl-3 font-semibold">Note</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-mit-border">
                {filteredSnapshots.map((snap) => (
                  <tr key={snap.studentInfo.enrollmentNo}>
                    <td className="py-2.5 pr-4 font-semibold text-mit-ink">
                      {snap.studentInfo.name}
                    </td>
                    <td className="py-2.5 px-3 text-mit-slate">{snap.studentInfo.schoolName}</td>
                    <td className="py-2.5 px-3 text-xs text-mit-muted">{snap.cycleLabel}</td>
                    <td className="py-2.5 px-3 font-bold mit-tabular text-mit-ink">
                      {snap.overallScore} / 100
                    </td>
                    <td className="py-2.5 pl-3 text-xs text-mit-slate max-w-md">
                      {snap.assessmentSummary}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="rounded-xl border border-mit-border bg-mit-canvas/50 p-4 text-xs text-mit-slate">
            No detailed illustrative assessment submissions exist for this School in the current prototype.
          </div>
        )}
      </section>
    </div>
  );
}

export default AssessmentManagement;
