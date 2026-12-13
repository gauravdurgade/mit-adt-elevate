import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Lock,
  PlayCircle,
  Sparkles,
  UserPlus,
} from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import StudentContextBar from '../../components/student/StudentContextBar';
import { useEcosystem } from '../../context/EcosystemContext';
import {
  analyzeSkillGaps,
  calculateWeightedScore,
  getCompetencyLevel,
  hasAssessmentScores,
} from '../../utils/competencyEngine';

const ROMAN_SEM = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];

function buildDefaultAnswers(prompts) {
  return Object.fromEntries(
    prompts.map((p) => [p.dimensionId, p.options?.[1]?.score ?? 60])
  );
}

function CompetencyAssessments() {
  const [searchParams] = useSearchParams();
  const takeRequested = searchParams.get('take') === '1';

  const {
    activeStudent,
    activeStudentSnapshot: snapshot,
    registeredStudents,
    setActiveStudentId,
    setActiveSemesterNumber,
    diagnosticPrompts,
    competencyConfig,
    schools,
    submitStudentAssessment,
  } = useEcosystem();

  const isRegisteredStudent = Boolean(activeStudent?.isNewRegistration);

  // Determine already-completed semesters and next sequential semester for registered student
  const completedSemesters = useMemo(() => {
    if (!activeStudent || !Array.isArray(activeStudent.semesters)) return [];
    return activeStudent.semesters
      .filter((s) => hasAssessmentScores(s.scores))
      .map((s) => s.semesterNumber)
      .sort((a, b) => a - b);
  }, [activeStudent]);

  const nextAvailableSemester = useMemo(() => {
    if (!isRegisteredStudent) return snapshot?.semesterNumber || 1;
    if (completedSemesters.length === 0) return 1;
    const highest = completedSemesters[completedSemesters.length - 1];
    return Math.min(8, highest + 1);
  }, [isRegisteredStudent, completedSemesters, snapshot?.semesterNumber]);

  const [targetSemester, setTargetSemester] = useState(nextAvailableSemester);
  const [hasInteracted, setHasInteracted] = useState(takeRequested);
  const [diagnosticAnswers, setDiagnosticAnswers] = useState(() =>
    buildDefaultAnswers(diagnosticPrompts)
  );
  const [preferredInterestSchool, setPreferredInterestSchool] = useState('SOC');
  const [submittedPreview, setSubmittedPreview] = useState(false);
  const [savedFeedback, setSavedFeedback] = useState(null);

  // Sync target semester and reset form only when switching student or re-entering take mode
  useEffect(() => {
    setTargetSemester(nextAvailableSemester);
    setHasInteracted(takeRequested);
    setSavedFeedback(null);
    setSubmittedPreview(false);
    setDiagnosticAnswers(buildDefaultAnswers(diagnosticPrompts));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeStudent?.id, takeRequested]);

  if (!snapshot) return null;

  const isTargetCompleted =
    isRegisteredStudent && completedSemesters.includes(targetSemester);

  // Clear status indicator: Completed | In Progress | Not Started
  const assessmentStatus = !isRegisteredStudent
    ? 'Completed (Illustrative)'
    : savedFeedback?.semesterNumber === targetSemester || isTargetCompleted
      ? 'Completed'
      : hasInteracted
        ? 'In Progress'
        : 'Not Started';

  const statusBadgeClass =
    assessmentStatus.startsWith('Completed')
      ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
      : assessmentStatus === 'In Progress'
        ? 'bg-amber-50 text-amber-800 border-amber-200'
        : 'bg-slate-100 text-slate-700 border-slate-200';

  const previewTargetYear = Math.ceil(targetSemester / 2);
  const diagnosticScore = calculateWeightedScore(diagnosticAnswers, competencyConfig);
  const diagnosticLevel = getCompetencyLevel(diagnosticScore, competencyConfig);
  const diagnosticGaps = analyzeSkillGaps(
    diagnosticAnswers,
    isRegisteredStudent ? previewTargetYear : 1,
    competencyConfig
  );
  const recommendedSchool =
    schools.find((s) => s.id === preferredInterestSchool) || schools[0];

  const handleOptionSelect = (dimensionId, score) => {
    setDiagnosticAnswers((prev) => ({
      ...prev,
      [dimensionId]: score,
    }));
    setHasInteracted(true);
    setSubmittedPreview(false);
    setSavedFeedback(null);
  };

  const handleSubmitOrPreview = () => {
    if (isRegisteredStudent) {
      const result = submitStudentAssessment(
        activeStudent.id,
        targetSemester,
        diagnosticAnswers
      );
      if (result.ok) {
        setSavedFeedback(result);
        setHasInteracted(false);
      }
      return;
    }
    setSubmittedPreview(true);
  };

  return (
    <div className="space-y-5">
      <StudentContextBar
        title="Competency Assessments & Initial Diagnostic"
        subtitle="Inspect semester evaluation scorecards and complete baseline or semester-wise competency assessments across all seven dimensions."
      />

      {/* Selected Semester Evaluation Summary */}
      <section className="mit-card p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-mit-ink">
              {snapshot.semesterCode} Evaluation Record — {snapshot.studentInfo.name}
            </h2>
            <p className="text-xs text-mit-muted">
              Cycle: {snapshot.cycleLabel} · SGPA {typeof snapshot.sgpa === 'number' ? snapshot.sgpa : 'Pending'} · CGPA{' '}
              {typeof snapshot.cgpa === 'number' ? snapshot.cgpa : 'Pending'}
            </p>
          </div>
          <span className={`text-xs font-semibold border rounded-full px-3 py-1 ${snapshot.overallLevel.badgeClass}`}>
            {snapshot.isAssessed
              ? `Overall: ${snapshot.overallScore}/100 (${snapshot.overallLevel.label})`
              : 'Status: Pending Assessment'}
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
                const rawBase = snapshot.initialBaseline?.scores?.[dim.dimensionId];
                const hasBase = typeof rawBase === 'number';
                const hasScore = typeof dim.score === 'number';
                const delta = hasBase && hasScore ? dim.score - rawBase : null;
                return (
                  <tr key={dim.dimensionId}>
                    <td className="py-2.5 pr-4 font-semibold text-mit-ink">{dim.name}</td>
                    <td className="py-2.5 px-3 mit-tabular text-mit-slate">
                      {hasBase ? rawBase : 'Pending'}
                    </td>
                    <td className="py-2.5 px-3 mit-tabular font-bold text-mit-ink">
                      {hasScore ? dim.score : 'Not Assessed'}
                    </td>
                    <td
                      className={`py-2.5 px-3 mit-tabular font-semibold ${
                        delta === null
                          ? 'text-mit-muted'
                          : delta > 0
                            ? 'text-emerald-700'
                            : delta < 0
                              ? 'text-rose-700'
                              : 'text-mit-muted'
                      }`}
                    >
                      {delta === null ? '—' : delta > 0 ? `+${delta}` : delta}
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

      {/* Interactive Assessment Taker / Diagnostic Simulator */}
      <section id="assessment-taker" className="mit-card p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-mit-ink flex items-center gap-2">
              <ClipboardCheck className="w-4 h-4 text-mit-violet-600" />
              {isRegisteredStudent
                ? `Take Competency Assessment — ${snapshot.studentInfo.name}`
                : 'Interactive Competency Assessment & Diagnostic Simulator'}
            </h2>
            <p className="text-xs text-mit-muted mt-0.5">
              {isRegisteredStudent
                ? 'Evaluate all seven competency dimensions below. Submitting updates your competency dashboard, charts, skill gaps, and pathway without altering earlier semester records.'
                : 'Uses all seven competency dimensions and shared scoring engine. Longitudinal case studies are locked; select or register a student profile to save live semester results.'}
            </p>
          </div>

          <span
            className={`inline-flex items-center gap-1.5 text-xs font-semibold border rounded-full px-3 py-1 shrink-0 ${statusBadgeClass}`}
          >
            {assessmentStatus.startsWith('Completed') ? (
              <CheckCircle2 className="w-3.5 h-3.5" />
            ) : assessmentStatus === 'In Progress' ? (
              <PlayCircle className="w-3.5 h-3.5" />
            ) : (
              <Clock className="w-3.5 h-3.5" />
            )}
            Status: {assessmentStatus}
          </span>
        </div>

        {/* Student-Specific Context & Sequential Semester Controls */}
        {isRegisteredStudent ? (
          <div className="rounded-xl border border-mit-violet-100 bg-mit-violet-50/40 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="text-xs text-mit-slate space-y-0.5">
                <div className="font-semibold text-mit-ink">
                  Target Assessment Cycle
                </div>
                <div>
                  {completedSemesters.length === 0
                    ? 'Take your Initial Baseline Assessment (Sem I) first. Subsequent semesters unlock in order.'
                    : `Completed semesters preserved: ${completedSemesters.map((s) => `Sem ${ROMAN_SEM[s]}`).join(', ')}.`}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {[1, 2, 3, 4, 5, 6, 7, 8].map((semNum) => {
                  const isDone = completedSemesters.includes(semNum);
                  const isNext = semNum === nextAvailableSemester;
                  const canSelect = isDone || isNext;
                  const isCurrentTarget = targetSemester === semNum;

                  return (
                    <button
                      key={semNum}
                      type="button"
                      disabled={!canSelect}
                      onClick={() => {
                        setTargetSemester(semNum);
                        setSavedFeedback(null);
                        setHasInteracted(!isDone);
                      }}
                      className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold border transition-colors ${
                        !canSelect
                          ? 'bg-slate-50 border-slate-200 text-mit-muted/50 cursor-not-allowed'
                          : isCurrentTarget
                            ? 'bg-mit-violet-600 border-mit-violet-600 text-white cursor-pointer'
                            : isDone
                              ? 'bg-emerald-50 border-emerald-200 text-emerald-800 hover:bg-emerald-100 cursor-pointer'
                              : 'bg-white border-mit-border text-mit-ink hover:bg-mit-violet-50 cursor-pointer'
                      }`}
                    >
                      {semNum === 1 ? 'Initial / Sem I' : `Sem ${ROMAN_SEM[semNum]}`}
                      {isDone ? ' ✓' : ''}
                    </button>
                  );
                })}
              </div>
            </div>

            {isTargetCompleted && (
              <div className="text-xs text-emerald-900 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2 flex flex-wrap items-center justify-between gap-2">
                <span>
                  <strong>Sem {ROMAN_SEM[targetSemester]}</strong> assessment is already completed and saved. Earlier records remain preserved; select the next available semester or retake if re-evaluating.
                </span>
                {nextAvailableSemester > targetSemester && (
                  <button
                    type="button"
                    onClick={() => {
                      setTargetSemester(nextAvailableSemester);
                      setSavedFeedback(null);
                      setHasInteracted(true);
                    }}
                    className="font-semibold text-mit-purple-800 hover:underline cursor-pointer"
                  >
                    Take Next: Sem {ROMAN_SEM[nextAvailableSemester]} →
                  </button>
                )}
              </div>
            )}
          </div>
        ) : (
          <div className="rounded-xl border border-amber-200 bg-amber-50/75 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-amber-950">
            <div className="flex items-start gap-2">
              <Lock className="w-4 h-4 text-amber-800 shrink-0 mt-0.5" />
              <div>
                <strong>Historical Case Study Protected:</strong> {snapshot.studentInfo.name}&apos;s eight-semester dataset is locked so illustrative case studies cannot be overwritten. Use the simulator below to test scoring, or switch to a registered student profile to save live semester results.
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {registeredStudents.length > 0 ? (
                <button
                  type="button"
                  onClick={() => {
                    setActiveStudentId(registeredStudents[0].id);
                    setActiveSemesterNumber(1);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-amber-900 hover:bg-amber-950 text-white font-semibold px-3 py-1.5 cursor-pointer"
                >
                  Switch to {registeredStudents[0].studentInfo.name}
                </button>
              ) : (
                <Link
                  to="/register"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-mit-violet-600 hover:bg-mit-purple-800 text-white font-semibold px-3 py-1.5"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  Register Student to Save Results
                </Link>
              )}
            </div>
          </div>
        )}

        {/* Seven Competency Dimension Rubric Prompts */}
        <div className="grid md:grid-cols-2 gap-4">
          {!isRegisteredStudent && (
            <div className="md:col-span-2">
              <label
                htmlFor="interest-school-select"
                className="block text-xs font-semibold text-mit-ink mb-1"
              >
                Primary Academic Interest Area (4 Analytics Schools)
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
          )}

          {diagnosticPrompts.map((item) => {
            const dimMeta = competencyConfig.dimensions.find((d) => d.id === item.dimensionId);
            return (
              <div key={item.id} className="rounded-xl border border-mit-border bg-mit-canvas/40 p-3.5 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-mit-purple-800">
                    {dimMeta?.name || item.dimensionId}
                  </span>
                  <span className="text-[11px] font-semibold text-mit-muted mit-tabular">
                    Selected: {diagnosticAnswers[item.dimensionId]}
                  </span>
                </div>
                <div className="text-xs font-semibold text-mit-ink">{item.prompt}</div>
                <div className="space-y-1.5">
                  {item.options.map((opt) => {
                    const checked = diagnosticAnswers[item.dimensionId] === opt.score;
                    return (
                      <label
                        key={opt.label}
                        className={`flex items-center justify-between gap-2 rounded-lg border px-2.5 py-1.5 text-xs cursor-pointer transition-colors ${
                          checked
                            ? 'bg-mit-violet-50 border-mit-violet-600 text-mit-purple-800 font-semibold'
                            : 'bg-white border-mit-border text-mit-slate hover:bg-slate-50'
                        }`}
                      >
                        <span className="flex items-center gap-2">
                          <input
                            type="radio"
                            name={item.id}
                            checked={checked}
                            onChange={() => handleOptionSelect(item.dimensionId, opt.score)}
                            className="text-mit-violet-600"
                          />
                          <span>{opt.label}</span>
                        </span>
                        <span className="text-[11px] mit-tabular text-mit-muted shrink-0">
                          {opt.score}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        {/* Submit Action */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <button
            type="button"
            onClick={handleSubmitOrPreview}
            className="inline-flex items-center gap-2 rounded-xl bg-mit-violet-600 hover:bg-mit-purple-800 text-white text-sm font-semibold px-4 py-2.5 transition-colors cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            {isRegisteredStudent
              ? `Submit ${targetSemester === 1 ? 'Initial / Sem I' : `Sem ${ROMAN_SEM[targetSemester]}`} Assessment`
              : 'Generate Illustrative Baseline Preview'}
          </button>

          {submittedPreview && !isRegisteredStudent && (
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-2">
              <CheckCircle2 className="w-4 h-4" />
              Preview Score: {diagnosticScore}/100 ({diagnosticLevel.label}) · Suggested School: {recommendedSchool.name}
            </div>
          )}

          {savedFeedback?.ok && isRegisteredStudent && (
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-2">
                <CheckCircle2 className="w-4 h-4" />
                Saved Sem {ROMAN_SEM[savedFeedback.semesterNumber]}: {savedFeedback.overallScore}/100 ({savedFeedback.level.shortLabel})
              </div>
              <Link
                to="/student/dashboard"
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold px-3.5 py-2 transition-colors"
              >
                View Updated Dashboard
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          )}
        </div>

        {submittedPreview && !isRegisteredStudent && (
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
