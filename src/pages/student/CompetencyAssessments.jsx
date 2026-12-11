import { useState } from 'react';
import { CheckCircle2, ClipboardCheck, Sparkles } from 'lucide-react';
import StudentContextBar from '../../components/student/StudentContextBar';
import { useEcosystem } from '../../context/EcosystemContext';
import { analyzeSkillGaps, calculateWeightedScore, getCompetencyLevel } from '../../utils/competencyEngine';

function CompetencyAssessments() {
  const {
    activeStudentSnapshot: snapshot,
    diagnosticPrompts,
    competencyConfig,
    schools,
  } = useEcosystem();

  const [diagnosticAnswers, setDiagnosticAnswers] = useState({
    technical: 62,
    communication: 62,
    problemSolving: 64,
    leadership: 60,
    domainKnowledge: 64,
    globalReadiness: 58,
  });
  const [preferredInterestSchool, setPreferredInterestSchool] = useState('SOC');
  const [submittedPreview, setSubmittedPreview] = useState(false);

  if (!snapshot) return null;

  const diagnosticScore = calculateWeightedScore(diagnosticAnswers, competencyConfig);
  const diagnosticLevel = getCompetencyLevel(diagnosticScore, competencyConfig);
  const diagnosticGaps = analyzeSkillGaps(diagnosticAnswers, 1, competencyConfig);
  const recommendedSchool =
    schools.find((s) => s.id === preferredInterestSchool) || schools[0];

  return (
    <div className="space-y-5">
      <StudentContextBar
        title="Competency Assessments & Initial Diagnostic"
        subtitle="Inspect semester evaluation scorecards and test the interactive initial diagnostic flow."
      />

      {/* Selected Semester Evaluation Summary */}
      <section className="mit-card p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-mit-ink">
              {snapshot.semesterCode} Evaluation Record — {snapshot.studentInfo.name}
            </h2>
            <p className="text-xs text-mit-muted">
              Cycle: {snapshot.cycleLabel} · SGPA {snapshot.sgpa} · CGPA {snapshot.cgpa} (Demo)
            </p>
          </div>
          <span className={`text-xs font-semibold border rounded-full px-3 py-1 ${snapshot.overallLevel.badgeClass}`}>
            Overall: {snapshot.overallScore}/100 ({snapshot.overallLevel.label})
          </span>
        </div>

        <div className="rounded-xl border border-mit-border bg-mit-canvas/60 p-4 text-sm text-mit-slate">
          <strong className="text-mit-ink">Assessment Note:</strong> {snapshot.assessmentSummary}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm border-collapse">
            <thead>
              <tr className="border-b border-mit-border text-mit-muted">
                <th className="py-2.5 pr-4 font-semibold">Competency Dimension</th>
                <th className="py-2.5 px-3 font-semibold">Initial Baseline</th>
                <th className="py-2.5 px-3 font-semibold">{snapshot.semesterCode} Score</th>
                <th className="py-2.5 px-3 font-semibold">Net Change</th>
                <th className="py-2.5 pl-3 font-semibold">Configured Level</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-mit-border">
              {snapshot.gapAnalysis.map((dim) => {
                const base = Number(snapshot.initialBaseline.scores[dim.dimensionId] ?? 0);
                const delta = dim.score - base;
                return (
                  <tr key={dim.dimensionId}>
                    <td className="py-2.5 pr-4 font-semibold text-mit-ink">{dim.name}</td>
                    <td className="py-2.5 px-3 mit-tabular text-mit-slate">{base}</td>
                    <td className="py-2.5 px-3 mit-tabular font-bold text-mit-ink">{dim.score}</td>
                    <td
                      className={`py-2.5 px-3 mit-tabular font-semibold ${
                        delta > 0 ? 'text-emerald-700' : delta < 0 ? 'text-rose-700' : 'text-mit-muted'
                      }`}
                    >
                      {delta > 0 ? `+${delta}` : delta}
                    </td>
                    <td className="py-2.5 pl-3">
                      <span className={`inline-block text-[11px] font-semibold border rounded-full px-2.5 py-0.5 ${dim.level.badgeClass}`}>
                        {dim.level.label}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Interactive Initial Diagnostic & School Recommendation Sandbox */}
      <section className="mit-card p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-mit-ink flex items-center gap-2">
              <ClipboardCheck className="w-4 h-4 text-mit-violet-600" />
              Interactive Initial Diagnostic Simulator (Demo Journey Step 2–4)
            </h2>
            <p className="text-xs text-mit-muted mt-0.5">
              Try adjusting responses to see how an incoming student&apos;s Baseline Competency Profile and School recommendation are computed using the shared engine.
            </p>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          <div className="md:col-span-2">
            <label
              htmlFor="interest-school-select"
              className="block text-xs font-semibold text-mit-ink mb-1"
            >
              Primary Academic Interest Area (6 Confirmed MIT-ADT Schools)
            </label>
            <select
              id="interest-school-select"
              value={preferredInterestSchool}
              onChange={(e) => {
                setPreferredInterestSchool(e.target.value);
                setSubmittedPreview(false);
              }}
              className="w-full sm:w-96 rounded-xl border border-mit-border bg-white px-3 py-2 text-sm font-medium text-mit-ink"
            >
              {schools.map((school) => (
                <option key={school.id} value={school.id}>
                  {school.name} ({school.code})
                </option>
              ))}
            </select>
          </div>

          {diagnosticPrompts.map((item) => (
            <div key={item.id} className="rounded-xl border border-mit-border bg-mit-canvas/40 p-3.5 space-y-2">
              <div className="text-xs font-semibold text-mit-ink">{item.prompt}</div>
              <div className="space-y-1.5">
                {item.options.map((opt) => {
                  const checked = diagnosticAnswers[item.dimensionId] === opt.score;
                  return (
                    <label
                      key={opt.label}
                      className={`flex items-center gap-2 rounded-lg border px-2.5 py-1.5 text-xs cursor-pointer transition-colors ${
                        checked
                          ? 'bg-mit-violet-50 border-mit-violet-600 text-mit-purple-800 font-semibold'
                          : 'bg-white border-mit-border text-mit-slate hover:bg-slate-50'
                      }`}
                    >
                      <input
                        type="radio"
                        name={item.id}
                        checked={checked}
                        onChange={() => {
                          setDiagnosticAnswers((prev) => ({
                            ...prev,
                            [item.dimensionId]: opt.score,
                          }));
                          setSubmittedPreview(false);
                        }}
                        className="text-mit-violet-600"
                      />
                      <span>{opt.label}</span>
                    </label>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <button
            type="button"
            onClick={() => setSubmittedPreview(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-mit-violet-600 hover:bg-mit-purple-800 text-white text-sm font-semibold px-4 py-2.5 transition-colors cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            Generate Illustrative Baseline Preview
          </button>

          {submittedPreview && (
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-2">
              <CheckCircle2 className="w-4 h-4" />
              Baseline Score: {diagnosticScore}/100 ({diagnosticLevel.label}) · Recommended School: {recommendedSchool.name}
            </div>
          )}
        </div>

        {submittedPreview && (
          <div className="rounded-xl border border-mit-violet-100 bg-mit-violet-50/50 p-4 text-xs text-mit-slate space-y-1">
            <div className="font-semibold text-mit-ink">
              Illustrative Diagnostic Result (Configurable Demo Logic):
            </div>
            <div>
              Top Year-1 priority areas detected:{' '}
              <strong>
                {diagnosticGaps
                  .filter((g) => g.gap > 0)
                  .slice(0, 2)
                  .map((g) => `${g.name} (-${g.gap} pts)`)
                  .join(', ') || 'All Year-1 baseline targets met'}
              </strong>
              . Suggested track: <strong>{recommendedSchool.samplePrograms[0]}</strong>.
            </div>
          </div>
        )}
      </section>
    </div>
  );
}

export default CompetencyAssessments;
