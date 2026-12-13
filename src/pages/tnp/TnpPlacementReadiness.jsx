import { useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, Target } from 'lucide-react';
import {
  InstitutionalTrendChart,
  SchoolComparisonBarChart,
} from '../../components/charts/AdminCharts';
import TnpContextBar from '../../components/tnp/TnpContextBar';
import { useEcosystem } from '../../context/EcosystemContext';
import { getHistoricalSnapshot } from '../../utils/competencyEngine';

const ROMAN_SEM = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];

function TnpPlacementReadiness() {
  const {
    students,
    tnpSemesterNumber,
    tnpSummary,
    competencyConfig,
    pathwayCatalog,
  } = useEcosystem();
  const [selectedStudentId, setSelectedStudentId] = useState('kabir-desai');

  const selectedStudentObj = useMemo(
    () => students.find((s) => s.id === selectedStudentId) || students[0],
    [students, selectedStudentId]
  );

  const selectedSnapshot = useMemo(() => {
    const targetName = selectedStudentObj?.studentInfo.name || '';
    return (
      tnpSummary.snapshots.find((s) => s.studentInfo.name === targetName) ||
      tnpSummary.snapshots[0]
    );
  }, [selectedStudentObj, tnpSummary.snapshots]);

  const historicalReadinessTrend = useMemo(() => {
    if (!selectedSnapshot || !selectedStudentObj) return [];
    return selectedSnapshot.timelineSemesters.map((t) => {
      const semSnap = getHistoricalSnapshot(
        selectedStudentObj,
        t.semesterNumber,
        competencyConfig,
        pathwayCatalog
      );
      return {
        semesterCode: t.semesterCode,
        avgOverallScore: t.overallScore,
        avgReadinessScore: semSnap?.readiness?.score ?? 0,
      };
    });
  }, [selectedSnapshot, selectedStudentObj, competencyConfig, pathwayCatalog]);

  const readyThreshold = competencyConfig.rules?.readinessReadyThreshold ?? 75;

  return (
    <div className="space-y-5">
      <TnpContextBar
        title="Placement Readiness Analysis (Illustrative Indicators)"
        subtitle="Student-wise and School-wise readiness breakdown powered by competencyEngine.js."
      />

      <div className="rounded-xl border border-amber-200 bg-amber-50/85 px-4 py-3 text-xs text-amber-950">
        <strong>Important Clarification:</strong> Placement readiness scores and tier labels are illustrative indicators computed against configurable thresholds (currently Ready ≥ {readyThreshold}%). They are <strong>not</strong> placement probabilities or guaranteed employment outcomes.
      </div>

      {/* School-Wise Comparison + Student Readiness Table */}
      <section className="grid lg:grid-cols-12 gap-5">
        <div className="lg:col-span-6 min-w-0 mit-card p-5 space-y-2">
          <h2 className="text-base font-bold text-mit-ink">
            School-wise Readiness Comparison (Sem {ROMAN_SEM[tnpSemesterNumber]})
          </h2>
          <SchoolComparisonBarChart schoolSummaries={tnpSummary.schoolSummaries} height={240} />
        </div>

        <div className="lg:col-span-6 min-w-0 mit-card p-5 space-y-3">
          <h2 className="text-base font-bold text-mit-ink">
            Student-wise Readiness Estimates (Sem {ROMAN_SEM[tnpSemesterNumber]})
          </h2>
          <div className="space-y-2">
            {tnpSummary.snapshots.map((snap) => {
              const sid = snap.studentId || snap.studentInfo.name.toLowerCase().replace(/\s+/g, '-');
              const isSelected = selectedSnapshot?.studentInfo.name === snap.studentInfo.name;
              return (
                <button
                  key={snap.studentInfo.enrollmentNo}
                  type="button"
                  onClick={() => setSelectedStudentId(sid)}
                  className={`w-full text-left rounded-xl border p-3 flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-emerald-50/70 border-emerald-700'
                      : 'bg-white border-mit-border hover:bg-slate-50'
                  }`}
                >
                  <div>
                    <div className="text-sm font-bold text-mit-ink">{snap.studentInfo.name}</div>
                    <div className="text-xs text-mit-muted">{snap.studentInfo.schoolName}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-base font-bold text-emerald-800 mit-tabular">
                      {snap.readiness.score}%
                    </div>
                    <div className="text-[11px] text-mit-slate">{snap.readiness.tierLabel}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Selected Student Breakdown & Historical Readiness Progression */}
      {selectedSnapshot && (
        <section className="grid lg:grid-cols-12 gap-5">
          <div className="lg:col-span-6 min-w-0 mit-card p-5 space-y-3">
            <h2 className="text-base font-bold text-mit-ink flex items-center gap-2">
              <Target className="w-4 h-4 text-emerald-700" />
              Readiness Breakdown — {selectedSnapshot.studentInfo.name} ({selectedSnapshot.semesterCode})
            </h2>

            <div className="space-y-2">
              {selectedSnapshot.gapAnalysis.map((dim) => (
                <div key={dim.dimensionId} className="space-y-1 text-xs">
                  <div className="flex justify-between">
                    <span className="font-semibold text-mit-ink">{dim.name}</span>
                    <span className="mit-tabular text-mit-slate">
                      {dim.score} / Target {dim.target}
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        dim.gap >= 5 ? 'bg-rose-500' : dim.gap > 0 ? 'bg-amber-500' : 'bg-emerald-600'
                      }`}
                      style={{ width: `${dim.score}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-2 border-t border-mit-border space-y-2 text-xs">
              {selectedSnapshot.improvementAreas.length > 0 ? (
                <div className="rounded-xl border border-rose-200 bg-rose-50/45 p-3 space-y-1">
                  <div className="font-bold text-rose-800 flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    Missing Skills &amp; Pre-Application Training
                  </div>
                  <div className="text-mit-slate">
                    Gaps:{' '}
                    {selectedSnapshot.improvementAreas
                      .map((g) => `${g.name} (-${g.gap} pts)`)
                      .join(', ')}
                  </div>
                  <div className="font-medium text-mit-ink">
                    Recommended:{' '}
                    {selectedSnapshot.recommendedInterventions
                      .slice(0, 2)
                      .map((r) => r.title)
                      .join(' · ')}
                  </div>
                </div>
              ) : (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-3 flex items-center gap-2 text-emerald-900">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>
                    All Year {selectedSnapshot.academicYear} competency benchmarks met at {selectedSnapshot.semesterCode}.
                  </span>
                </div>
              )}
            </div>
          </div>

          <div className="lg:col-span-6 min-w-0 mit-card p-5 space-y-2">
            <h2 className="text-base font-bold text-mit-ink">
              Historical Readiness Progression ({selectedSnapshot.studentInfo.name})
            </h2>
            <p className="text-xs text-mit-muted">
              Competency &amp; illustrative readiness trend across Sem I – {selectedSnapshot.semesterCode}
            </p>
            <InstitutionalTrendChart semesterTrends={historicalReadinessTrend} height={265} />
          </div>
        </section>
      )}
    </div>
  );
}

export default TnpPlacementReadiness;
