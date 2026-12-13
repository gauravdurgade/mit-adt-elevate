import { AlertTriangle, SlidersHorizontal, Sparkles } from 'lucide-react';
import StudentContextBar from '../../components/student/StudentContextBar';
import { useEcosystem } from '../../context/EcosystemContext';

function CompetenciesAndGaps() {
  const { activeStudentSnapshot: snapshot, competencyConfig } = useEcosystem();

  if (!snapshot) return null;

  return (
    <div className="space-y-5">
      <StudentContextBar
        title="Competency Levels & Skill-Gap Analysis"
        subtitle="Inspect current vs. year-target benchmarks using configurable mentor-pending proficiency bands."
      />

      {/* Configurable Proficiency Level Scale */}
      <section className="mit-card p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-bold text-mit-ink flex items-center gap-2">
            <SlidersHorizontal className="w-4 h-4 text-mit-violet-600" />
            Configured Proficiency Bands (Pending Mentor Approval)
          </h2>
          <span className="text-xs text-mit-muted">{competencyConfig.policyNotice}</span>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {competencyConfig.proficiencyLevels.map((lvl) => (
            <div key={lvl.id} className="rounded-xl border border-mit-border bg-white p-3 space-y-1">
              <span className={`inline-block text-xs font-semibold border rounded-full px-2.5 py-0.5 ${lvl.badgeClass}`}>
                {lvl.label}
              </span>
              <div className="text-xs text-mit-slate mit-tabular pt-1">
                Score Range: <strong>{lvl.minScore} – {lvl.maxScore}</strong>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Detailed Gap Table */}
      <section className="mit-card p-5 space-y-4">
        <div>
          <h2 className="text-base font-bold text-mit-ink">
            {snapshot.semesterCode} Skill-Gap Matrix — {snapshot.studentInfo.name}
          </h2>
          <p className="text-xs text-mit-muted">
            Sorted by largest gap against Year {snapshot.academicYear} illustrative benchmark
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm border-collapse">
            <thead>
              <tr className="border-b border-mit-border text-mit-muted">
                <th className="py-2.5 pr-4 font-semibold">Dimension</th>
                <th className="py-2.5 px-3 font-semibold">Current Score</th>
                <th className="py-2.5 px-3 font-semibold">Year {snapshot.academicYear} Target</th>
                <th className="py-2.5 px-3 font-semibold">Gap / Margin</th>
                <th className="py-2.5 px-3 font-semibold">Level (Demo)</th>
                <th className="py-2.5 pl-3 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-mit-border">
              {snapshot.gapAnalysis.map((row) => {
                const hasScore = typeof row.score === 'number';
                return (
                  <tr key={row.dimensionId}>
                    <td className="py-3 pr-4 font-semibold text-mit-ink">{row.name}</td>
                    <td className="py-3 px-3 font-bold mit-tabular text-mit-ink">
                      {hasScore ? row.score : 'Not Assessed'}
                    </td>
                    <td className="py-3 px-3 mit-tabular text-mit-slate">{row.target}</td>
                    <td
                      className={`py-3 px-3 mit-tabular font-semibold ${
                        !hasScore
                          ? 'text-mit-muted'
                          : row.deltaFromTarget < 0
                            ? 'text-rose-700'
                            : 'text-emerald-700'
                      }`}
                    >
                      {!hasScore
                        ? '—'
                        : row.deltaFromTarget >= 0
                          ? `+${row.deltaFromTarget}`
                          : row.deltaFromTarget}
                    </td>
                    <td className="py-3 px-3">
                      <span className={`inline-block text-[11px] font-semibold border rounded-full px-2.5 py-0.5 ${row.level.badgeClass}`}>
                        {row.level.label}
                      </span>
                    </td>
                    <td className="py-3 pl-3">
                      <span
                        className={`inline-block text-[11px] font-semibold rounded-full px-2.5 py-0.5 border ${
                          row.gapStatus === 'Priority Gap'
                            ? 'bg-rose-50 text-rose-800 border-rose-200'
                            : row.gapStatus === 'Developing'
                              ? 'bg-amber-50 text-amber-800 border-amber-200'
                              : row.gapStatus === 'Pending Assessment'
                                ? 'bg-slate-100 text-slate-700 border-slate-200'
                                : 'bg-emerald-50 text-emerald-800 border-emerald-200'
                        }`}
                      >
                        {row.gapStatus}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Strengths & Improvement Cards */}
      <section className="grid md:grid-cols-2 gap-5">
        <div className="mit-card p-5 space-y-3">
          <h3 className="text-sm font-bold text-mit-ink flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-emerald-700" />
            Key Strengths ({snapshot.semesterCode})
          </h3>
          {!snapshot.isAssessed ? (
            <p className="text-xs text-mit-muted">Pending Assessment — strengths will be computed after evaluation.</p>
          ) : snapshot.strengths.length > 0 ? (
            <div className="space-y-2">
              {snapshot.strengths.map((s) => (
                <div key={s.dimensionId} className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-3 flex justify-between text-xs">
                  <span className="font-semibold text-mit-ink">{s.name}</span>
                  <span className="font-bold text-emerald-800 mit-tabular">{s.score} / 100</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-mit-muted">No dimensions have reached strength threshold yet at this snapshot.</p>
          )}
        </div>

        <div className="mit-card p-5 space-y-3">
          <h3 className="text-sm font-bold text-mit-ink flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-rose-700" />
            Priority Improvement Areas ({snapshot.semesterCode})
          </h3>
          {!snapshot.isAssessed ? (
            <p className="text-xs text-mit-muted">Pending Assessment — improvement areas will appear once assessed.</p>
          ) : snapshot.improvementAreas.length > 0 ? (
            <div className="space-y-2">
              {snapshot.improvementAreas.map((area) => (
                <div key={area.dimensionId} className="rounded-xl border border-rose-200 bg-rose-50/45 p-3 flex justify-between text-xs">
                  <div>
                    <div className="font-semibold text-mit-ink">{area.name}</div>
                    <div className="text-mit-muted">Target: {area.target}</div>
                  </div>
                  <span className="font-bold text-rose-700 mit-tabular">-{area.gap} pts</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-xl p-3">
              All Year {snapshot.academicYear} targets met at {snapshot.semesterCode}.
            </p>
          )}
        </div>
      </section>
    </div>
  );
}

export default CompetenciesAndGaps;
