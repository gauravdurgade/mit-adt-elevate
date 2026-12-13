import { AlertTriangle, Building2, Route, Target } from 'lucide-react';
import { Link } from 'react-router-dom';
import TnpContextBar from '../../components/tnp/TnpContextBar';
import { useEcosystem } from '../../context/EcosystemContext';

const ROMAN_SEM = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];

function TnpSkillGaps() {
  const { tnpSemesterNumber, tnpSummary, competencyConfig } = useEcosystem();
  const academicYear = Math.ceil(tnpSemesterNumber / 2);
  const yearTargets = competencyConfig.yearTargets[academicYear] || competencyConfig.yearTargets[1];

  return (
    <div className="space-y-5">
      <TnpContextBar
        title="Skill-Gap & Training Needs Analysis"
        subtitle="Identify employability skill gaps, affected demo students, School-wise training requirements, and gap-linked interventions."
      />

      {/* Common Competency Gaps & Affected Students */}
      <section className="mit-card p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-bold text-mit-ink flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-rose-700" />
            Employability Skill Gaps &amp; Affected Cohorts (Sem {ROMAN_SEM[tnpSemesterNumber]})
          </h2>
          <span className="text-xs text-mit-muted">
            Compared against configurable Year {academicYear} targets
          </span>
        </div>

        {tnpSummary.commonSkillGaps.length > 0 ? (
          <div className="grid md:grid-cols-2 gap-3.5">
            {tnpSummary.commonSkillGaps.map((gap) => {
              const affectedStudents = tnpSummary.snapshots.filter((s) => {
                const entry = s.gapAnalysis.find((g) => g.dimensionId === gap.dimensionId);
                return entry && entry.gap > 0;
              });

              return (
                <div
                  key={gap.dimensionId}
                  className="rounded-xl border border-rose-200/80 bg-rose-50/35 p-4 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold text-mit-ink">{gap.name}</span>
                    <span className="text-xs font-bold text-rose-700 mit-tabular">
                      Target: {yearTargets[gap.dimensionId]} · Avg Gap: -{gap.avgGap}
                    </span>
                  </div>
                  <div className="text-xs text-mit-slate">
                    Affected cohorts ({affectedStudents.length}):{' '}
                    <strong>
                      {affectedStudents
                        .map((s) => `${s.studentInfo.name} (${s.studentInfo.schoolId})`)
                        .join(', ')}
                    </strong>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-4 text-xs sm:text-sm text-emerald-900">
            All five illustrative cohorts meet or exceed Year {academicYear} targets at Sem {ROMAN_SEM[tnpSemesterNumber]}. Select an earlier semester (e.g., Sem II or Sem IV) to inspect active remediation demand.
          </div>
        )}
      </section>

      {/* Gap-Linked Suggested Interventions + Competency Targets */}
      <section className="grid lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 min-w-0 mit-card p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-bold text-mit-ink flex items-center gap-2">
              <Route className="w-4 h-4 text-emerald-700" />
              Priority Training Categories &amp; Suggested Interventions
            </h2>
            <Link
              to="/tnp/training"
              className="text-xs font-semibold text-emerald-700 hover:underline"
            >
              Enroll Cohorts →
            </Link>
          </div>

          {tnpSummary.interventionDemand.length > 0 ? (
            <div className="space-y-2.5">
              {tnpSummary.interventionDemand.map((item) => (
                <div
                  key={item.id}
                  className="rounded-xl border border-mit-border bg-white p-3.5 flex items-center justify-between gap-3 text-xs"
                >
                  <div>
                    <div className="font-bold text-mit-ink">{item.title}</div>
                    <div className="text-mit-muted mt-0.5">
                      Dimension: <strong>{item.dimensionId}</strong> · {item.format} · {item.duration}
                    </div>
                  </div>
                  <span className="shrink-0 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 font-semibold px-2.5 py-0.5">
                    {item.affectedDemoStudents} cohort(s)
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-mit-muted">
              No gap-triggered training demand at Sem {ROMAN_SEM[tnpSemesterNumber]}. Use T&amp;P Training Programs for advanced career preparation.
            </p>
          )}
        </div>

        <div className="lg:col-span-5 min-w-0 mit-card p-5 space-y-3">
          <h2 className="text-base font-bold text-mit-ink flex items-center gap-2">
            <Target className="w-4 h-4 text-emerald-700" />
            Configured Year {academicYear} Targets
          </h2>
          <div className="space-y-2">
            {competencyConfig.dimensions.map((dim) => (
              <div
                key={dim.id}
                className="rounded-xl border border-mit-border bg-mit-canvas/40 px-3 py-2 flex items-center justify-between text-xs"
              >
                <span className="font-semibold text-mit-ink">{dim.name}</span>
                <span className="font-bold mit-tabular text-emerald-800">
                  Target: {yearTargets[dim.id]} / 100
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* School-wise Training Requirements (All 4 Analytics Schools) */}
      <section className="mit-card p-5 space-y-3">
        <h2 className="text-base font-bold text-mit-ink flex items-center gap-2">
          <Building2 className="w-4 h-4 text-emerald-700" />
          School-wise Training Requirements (Four Analytics Schools)
        </h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {tnpSummary.schoolSummaries.map((school) => (
            <div
              key={school.id}
              className="rounded-xl border border-mit-border bg-white p-3.5 space-y-1.5 text-xs"
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-mit-ink">{school.name}</span>
                <span className="font-mono text-[11px] bg-slate-100 px-1.5 py-0.5 rounded">
                  {school.code}
                </span>
              </div>
              <div className="text-mit-slate">
                {school.topGap
                  ? `Top Gap: ${school.topGap.name} (-${school.topGap.gap} pts)`
                  : school.detailedRecordCount > 0
                    ? 'All Year targets met at selected semester'
                    : 'Configured School (no detailed student record in demo)'}
              </div>
              <div className="text-[11px] text-emerald-800 font-semibold">
                {school.trainingRequirements.length} catalog module(s) mapped
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

export default TnpSkillGaps;
