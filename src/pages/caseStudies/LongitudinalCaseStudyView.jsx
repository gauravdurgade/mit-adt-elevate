import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowUpRight,
  Award,
  BookOpenCheck,
  CheckCircle2,
  FolderKanban,
  GraduationCap,
  Route,
  Sparkles,
  Target,
  TrendingUp,
} from 'lucide-react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  BaselineVsCurrentBarChart,
  CompetencyRadarChart,
  SemesterProgressChart,
} from '../../components/charts/CompetencyCharts';
import AppTopBar from '../../components/layout/AppTopBar';
import CareerAlignmentSection from '../../components/shared/CareerAlignmentSection';
import RecommendedFacultySessions from '../../components/shared/RecommendedFacultySessions';
import StudentJourneyTimeline from '../../components/student/StudentJourneyTimeline';
import { useEcosystem } from '../../context/EcosystemContext';
import { compareSnapshots, getHistoricalSnapshot } from '../../utils/competencyEngine';

const YEAR_GROUPS = [
  { year: 1, label: 'Year 1', sub: 'Sem I–II', semesters: [1, 2] },
  { year: 2, label: 'Year 2', sub: 'Sem III–IV', semesters: [3, 4] },
  { year: 3, label: 'Year 3', sub: 'Sem V–VI', semesters: [5, 6] },
  { year: 4, label: 'Year 4', sub: 'Sem VII–VIII', semesters: [7, 8] },
];

const ROMAN_SEM = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];

function LongitudinalCaseStudyView() {
  const { studentId } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const {
    students,
    competencyConfig,
    pathwayCatalog,
    setActiveStudentId,
    setActiveSemesterNumber,
  } = useEcosystem();

  const student = useMemo(
    () => students.find((s) => s.id === studentId) || students[0],
    [students, studentId]
  );

  const rawSemParam = Number(searchParams.get('sem'));
  const selectedSemester =
    Number.isInteger(rawSemParam) && rawSemParam >= 1 && rawSemParam <= 8
      ? rawSemParam
      : 1;

  const [showBaselineRadar, setShowBaselineRadar] = useState(true);
  const [scopeTab, setScopeTab] = useState('semester'); // 'semester' | 'cumulative'

  const snapshot = useMemo(
    () =>
      getHistoricalSnapshot(
        student,
        selectedSemester,
        competencyConfig,
        pathwayCatalog
      ),
    [student, selectedSemester, competencyConfig, pathwayCatalog]
  );

  const sem1Snapshot = useMemo(
    () => getHistoricalSnapshot(student, 1, competencyConfig, pathwayCatalog),
    [student, competencyConfig, pathwayCatalog]
  );

  const growthFromSem1 = useMemo(
    () => compareSnapshots(sem1Snapshot, snapshot, competencyConfig),
    [sem1Snapshot, snapshot, competencyConfig]
  );

  if (!snapshot) return null;

  const handleSelectSemester = (semNum) => {
    setSearchParams({ sem: String(semNum) });
  };

  const handleSwitchStudent = (nextStudentId) => {
    navigate(`/case-studies/${nextStudentId}?sem=${selectedSemester}`);
  };

  const handleInspectInStudentDashboard = () => {
    setActiveStudentId(student.id);
    setActiveSemesterNumber(selectedSemester);
    navigate('/student/dashboard');
  };

  const priorityGaps = snapshot.gapAnalysis.filter(
    (g) => g.gapStatus === 'Priority Gap'
  );

  const visibleInterventions =
    scopeTab === 'semester'
      ? snapshot.semesterInterventions.map((title) => ({
          semesterCode: snapshot.semesterCode,
          title,
        }))
      : [...snapshot.cumulativeInterventions].reverse();

  const visibleProjects =
    scopeTab === 'semester'
      ? snapshot.semesterProjectsAndAchievements.map((item) => ({
          ...item,
          semesterCode: snapshot.semesterCode,
        }))
      : [...snapshot.cumulativeProjectsAndAchievements].reverse();

  return (
    <div className="min-h-screen bg-mit-canvas flex flex-col">
      <AppTopBar showMenuToggle={false} />

      <main className="max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 flex-1 space-y-5">
        {/* Breadcrumb + Student Switcher */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            to="/case-studies"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-mit-purple-800 hover:text-mit-violet-600 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            All Case Studies
          </Link>

          <div className="flex flex-wrap items-center gap-1.5">
            {students.map((s) => {
              const isCurrent = s.id === student.id;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => handleSwitchStudent(s.id)}
                  className={`rounded-xl px-3 py-1.5 text-xs font-semibold border transition-colors cursor-pointer ${
                    isCurrent
                      ? 'bg-mit-violet-600 text-white border-mit-violet-600 shadow-xs'
                      : 'bg-white text-mit-slate border-mit-border hover:bg-mit-violet-50 hover:text-mit-purple-800'
                  }`}
                >
                  {s.studentInfo.name}
                </button>
              );
            })}
          </div>
        </div>

        {/* Historical Case Study Header & Year 1–4 / Sem I–VIII Selector */}
        <section className="mit-card p-5 space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 pb-4 border-b border-mit-border">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-mit-purple-800 bg-mit-violet-50 border border-mit-violet-100 rounded-full px-2.5 py-0.5">
                  <BookOpenCheck className="w-3 h-3" />
                  Longitudinal Case Study · Illustrative Demo Data
                </span>
                {student.isAlternativeJourney && (
                  <span className="inline-flex items-center text-[11px] font-semibold text-amber-900 bg-amber-50 border border-amber-200 rounded-full px-2.5 py-0.5">
                    Alternative Career Strengths (CSE)
                  </span>
                )}
                <span className="text-[11px] font-mono text-mit-muted bg-slate-100 rounded px-2 py-0.5">
                  {snapshot.studentInfo.enrollmentNo}
                </span>
              </div>
              <h1 className="text-xl sm:text-2xl font-bold text-mit-ink">
                {snapshot.studentInfo.name} — {snapshot.studentInfo.schoolName}
              </h1>
              <p className="text-xs sm:text-sm text-mit-slate">
                {snapshot.studentInfo.program} · {snapshot.studentInfo.mentorLabel} ·{' '}
                <strong className="text-mit-ink">Track:</strong> {snapshot.studentInfo.careerTrack}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleInspectInStudentDashboard}
                className="inline-flex items-center gap-1.5 rounded-xl border border-mit-violet-200 bg-mit-violet-50 hover:bg-mit-violet-600 text-mit-purple-800 hover:text-white text-xs font-semibold px-3.5 py-2 transition-colors cursor-pointer"
              >
                Inspect Same Snapshot in Student Dashboard
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* 4-Year / 8-Semester Historical Stepper */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-mit-muted">
                Select Academic Year &amp; Semester Snapshot
              </span>
              <span className="text-xs font-semibold text-mit-purple-800">
                Viewing: {snapshot.yearLabel} · {snapshot.semesterCode} ({snapshot.cycleLabel})
              </span>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
              {YEAR_GROUPS.map((group) => {
                const isActiveYear = snapshot.academicYear === group.year;
                const isPastYear = snapshot.academicYear > group.year;
                return (
                  <div
                    key={group.year}
                    className={`rounded-xl border p-2.5 transition-colors ${
                      isActiveYear
                        ? 'bg-mit-violet-50/80 border-mit-violet-600'
                        : isPastYear
                          ? 'bg-emerald-50/40 border-emerald-200'
                          : 'bg-white border-mit-border'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs mb-2">
                      <span className="font-bold text-mit-ink">{group.label}</span>
                      <span className="text-[11px] text-mit-muted">{group.sub}</span>
                    </div>
                    <div className="grid grid-cols-2 gap-1.5">
                      {group.semesters.map((semNum) => {
                        const isSelected = selectedSemester === semNum;
                        return (
                          <button
                            key={semNum}
                            type="button"
                            onClick={() => handleSelectSemester(semNum)}
                            className={`rounded-lg py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                              isSelected
                                ? 'bg-mit-violet-600 text-white shadow-xs'
                                : 'bg-white border border-mit-border text-mit-slate hover:bg-mit-violet-50 hover:text-mit-purple-800'
                            }`}
                          >
                            Sem {ROMAN_SEM[semNum]}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* KPI Strip for Selected Historical Snapshot */}
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 pt-1">
            <div className="rounded-xl border border-mit-border bg-mit-canvas/50 p-3">
              <div className="text-[11px] text-mit-muted flex items-center justify-between">
                <span>Overall Score</span>
                <Target className="w-3.5 h-3.5 text-mit-violet-600" />
              </div>
              <div className="mt-1 flex items-baseline gap-1.5">
                <span className="text-xl font-bold text-mit-ink mit-tabular">
                  {snapshot.overallScore}
                </span>
                <span className="text-xs text-mit-muted">/ 100</span>
                {selectedSemester > 1 && (
                  <span className="text-[11px] font-semibold text-emerald-700 mit-tabular">
                    ({growthFromSem1.overallDelta >= 0 ? '+' : ''}
                    {growthFromSem1.overallDelta} vs Sem I)
                  </span>
                )}
              </div>
              <span className={`mt-1 inline-block text-[10px] font-semibold border rounded-full px-2 py-0.2 ${snapshot.overallLevel.badgeClass}`}>
                {snapshot.overallLevel.label}
              </span>
            </div>

            <div className="rounded-xl border border-mit-border bg-emerald-50/40 p-3">
              <div className="text-[11px] text-mit-muted flex items-center justify-between">
                <span>Readiness Est.</span>
                <TrendingUp className="w-3.5 h-3.5 text-emerald-700" />
              </div>
              <div className="mt-1 flex items-baseline gap-1.5">
                <span className="text-xl font-bold text-mit-ink mit-tabular">
                  {snapshot.readiness.score}%
                </span>
                {selectedSemester > 1 && (
                  <span className="text-[11px] font-semibold text-emerald-800 mit-tabular">
                    (+{growthFromSem1.readinessDelta}%)
                  </span>
                )}
              </div>
              <div className="mt-1 text-[10px] text-emerald-900 font-medium truncate">
                {snapshot.readiness.tierLabel}
              </div>
            </div>

            <div className="rounded-xl border border-mit-border bg-white p-3">
              <div className="text-[11px] text-mit-muted">Academic Standing</div>
              <div className="mt-1 text-lg font-bold text-mit-ink mit-tabular">
                SGPA {snapshot.sgpa}
              </div>
              <div className="mt-0.5 text-[11px] text-mit-slate mit-tabular">
                Cumulative CGPA: <strong>{snapshot.cgpa}</strong> (Demo)
              </div>
            </div>

            <div className="rounded-xl border border-mit-border bg-rose-50/35 p-3">
              <div className="text-[11px] text-mit-muted flex items-center justify-between">
                <span>Priority Skill Gaps</span>
                <AlertTriangle className="w-3.5 h-3.5 text-rose-700" />
              </div>
              <div className="mt-1 text-xl font-bold text-mit-ink mit-tabular">
                {priorityGaps.length}
              </div>
              <div className="mt-0.5 text-[11px] text-mit-slate">
                vs. Year {snapshot.academicYear} target
              </div>
            </div>

            <div className="rounded-xl border border-mit-border bg-blue-50/40 p-3 col-span-2 lg:col-span-1">
              <div className="text-[11px] text-mit-muted flex items-center justify-between">
                <span>Journey Stage</span>
                <GraduationCap className="w-3.5 h-3.5 text-blue-700" />
              </div>
              <div className="mt-1 text-sm font-bold text-mit-ink">
                {snapshot.journeyStage}
              </div>
              <div className="mt-0.5 text-[11px] text-mit-slate">
                {snapshot.cumulativeProjectsAndAchievements.length} cumulative milestone(s)
              </div>
            </div>
          </div>
        </section>

        {/* Radar + 6-Dimension Breakdown */}
        <section className="grid lg:grid-cols-12 gap-5">
          <div className="lg:col-span-6 mit-card p-5 flex flex-col justify-between">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
              <div>
                <h2 className="text-base font-bold text-mit-ink">
                  Competency Radar ({snapshot.semesterCode})
                </h2>
                <p className="text-xs text-mit-muted">
                  Visualizes expansion from Initial Baseline against Year {snapshot.academicYear} target
                </p>
              </div>
              <label className="inline-flex items-center gap-1.5 text-xs font-medium text-mit-slate cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={showBaselineRadar}
                  onChange={(e) => setShowBaselineRadar(e.target.checked)}
                  className="rounded border-mit-border text-mit-violet-600"
                />
                Show Initial Baseline
              </label>
            </div>

            <CompetencyRadarChart
              gapAnalysis={snapshot.gapAnalysis}
              baselineScores={snapshot.initialBaseline.scores}
              showBaseline={showBaselineRadar}
              height={295}
            />
          </div>

          <div className="lg:col-span-6 mit-card p-5 space-y-4">
            <div>
              <h2 className="text-base font-bold text-mit-ink">
                Seven-Dimension Competency Breakdown ({snapshot.semesterCode})
              </h2>
              <p className="text-xs text-mit-muted">
                Illustrative scores, configurable levels &amp; net change since Sem I
              </p>
            </div>

            <div className="space-y-3">
              {snapshot.gapAnalysis.map((dim) => {
                const delta = growthFromSem1.dimensionDeltas.find(
                  (d) => d.dimensionId === dim.dimensionId
                )?.delta;

                return (
                  <div key={dim.dimensionId} className="space-y-1">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="font-semibold text-mit-ink truncate">{dim.name}</span>
                        <span className={`text-[10px] font-semibold border rounded-full px-2 py-0.2 ${dim.level.badgeClass}`}>
                          {dim.level.shortLabel}
                        </span>
                      </div>
                      <div className="shrink-0 mit-tabular text-mit-slate">
                        <strong className="text-mit-ink">{dim.score}</strong>
                        <span className="text-mit-muted"> / Target {dim.target}</span>
                        {selectedSemester > 1 && typeof delta === 'number' && (
                          <span
                            className={`ml-1.5 font-semibold ${
                              delta > 0
                                ? 'text-emerald-700'
                                : delta < 0
                                  ? 'text-rose-700'
                                  : 'text-mit-muted'
                            }`}
                          >
                            ({delta > 0 ? `+${delta}` : delta})
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          dim.gap >= 5
                            ? 'bg-rose-500'
                            : dim.gap > 0
                              ? 'bg-amber-500'
                              : 'bg-mit-violet-600'
                        }`}
                        style={{ width: `${dim.score}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Longitudinal Progress Chart + Baseline vs Current Bar Chart */}
        <section className="grid lg:grid-cols-12 gap-5">
          <div className="lg:col-span-6 mit-card p-5 space-y-3">
            <div>
              <h2 className="text-base font-bold text-mit-ink">
                Historical Trajectory (Sem I – {snapshot.semesterCode})
              </h2>
              <p className="text-xs text-mit-muted">
                Only semesters up to {snapshot.semesterCode} are plotted (no future leakage)
              </p>
            </div>
            <SemesterProgressChart timelineSemesters={snapshot.timelineSemesters} height={255} />
          </div>

          <div className="lg:col-span-6 mit-card p-5 space-y-3">
            <div>
              <h2 className="text-base font-bold text-mit-ink">
                Baseline vs. {snapshot.semesterCode} vs. Year {snapshot.academicYear} Target
              </h2>
              <p className="text-xs text-mit-muted">
                Side-by-side competency comparison across all seven dimensions
              </p>
            </div>
            <BaselineVsCurrentBarChart
              gapAnalysis={snapshot.gapAnalysis}
              baselineScores={snapshot.initialBaseline.scores}
              currentLabel={snapshot.semesterCode}
              height={255}
            />
          </div>
        </section>

        {/* Strengths / Skill Gaps + Assessment & Pathway Update */}
        <section className="grid lg:grid-cols-12 gap-5">
          <div className="lg:col-span-5 mit-card p-5 space-y-4">
            <h2 className="text-base font-bold text-mit-ink">
              Strengths &amp; Skill Gaps ({snapshot.semesterCode})
            </h2>

            <div className="space-y-2">
              <div className="text-xs font-semibold uppercase tracking-wider text-emerald-800 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                Observed Strengths
              </div>
              {snapshot.strengths.length > 0 ? (
                <ul className="space-y-1.5">
                  {snapshot.strengths.map((s) => (
                    <li
                      key={s.dimensionId}
                      className="rounded-xl border border-emerald-200 bg-emerald-50/55 px-3 py-2 flex justify-between text-xs"
                    >
                      <span className="font-semibold text-mit-ink">{s.name}</span>
                      <span className="font-bold text-emerald-800 mit-tabular">{s.score} / 100</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs text-mit-muted">Foundational stage — building baseline strengths.</p>
              )}
            </div>

            <div className="space-y-2 pt-2 border-t border-mit-border">
              <div className="text-xs font-semibold uppercase tracking-wider text-rose-800 flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5" />
                Skill Gaps vs. Year {snapshot.academicYear} Target
              </div>
              {snapshot.improvementAreas.length > 0 ? (
                <ul className="space-y-1.5">
                  {snapshot.improvementAreas.map((area) => (
                    <li
                      key={area.dimensionId}
                      className="rounded-xl border border-rose-200 bg-rose-50/50 px-3 py-2 flex justify-between text-xs"
                    >
                      <span>
                        <strong className="text-mit-ink">{area.name}</strong>{' '}
                        <span className="text-mit-muted">({area.score} vs {area.target})</span>
                      </span>
                      <span className="font-bold text-rose-700 mit-tabular">-{area.gap} pts</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-3 text-xs text-emerald-900">
                  All dimensions meet or exceed Year {snapshot.academicYear} benchmarks.
                </div>
              )}
            </div>
          </div>

          <div className="lg:col-span-7 mit-card p-5 space-y-4">
            <h2 className="text-base font-bold text-mit-ink flex items-center gap-2">
              <Route className="w-4 h-4 text-mit-violet-600" />
              Semester Evaluation &amp; Development Pathway Update
            </h2>

            <div className="rounded-xl border border-mit-border bg-mit-canvas/55 p-3.5 space-y-2 text-xs sm:text-sm text-mit-slate">
              <div>
                <strong className="text-mit-ink">{snapshot.semesterCode} Evaluation Note:</strong>{' '}
                {snapshot.assessmentSummary}
              </div>
              <div className="pt-2 border-t border-mit-border">
                <strong className="text-mit-ink">Pathway Update:</strong> {snapshot.pathwayUpdate}
              </div>
            </div>

            <div className="space-y-2">
              <div className="text-xs font-semibold uppercase tracking-wider text-mit-muted">
                Gap-Matched Recommended Interventions (Configurable Engine)
              </div>
              <div className="grid sm:grid-cols-2 gap-2.5">
                {snapshot.recommendedInterventions.map((rec) => (
                  <div
                    key={rec.id}
                    className="rounded-xl border border-mit-border bg-white p-3 space-y-1"
                  >
                    <div className="text-xs font-bold text-mit-ink">{rec.title}</div>
                    <div className="text-[11px] text-mit-purple-800 font-medium">
                      Targets {rec.linkedDimensionName}
                      {rec.linkedGapPoints > 0 ? ` (-${rec.linkedGapPoints} pt gap)` : ''}
                    </div>
                    <div className="text-[11px] text-mit-muted">
                      {rec.format} · {rec.duration}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <RecommendedFacultySessions sessions={snapshot.recommendedFacultySessions} />
          </div>
        </section>

        {/* Historical Interventions & Projects/Achievements (Strict Snapshot Isolation) */}
        <section className="mit-card p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-mit-ink flex items-center gap-2">
                <FolderKanban className="w-4 h-4 text-mit-violet-600" />
                Interventions, Projects, Internships &amp; Achievements
              </h2>
              <p className="text-xs text-mit-muted">
                Toggle between {snapshot.semesterCode} alone or cumulative history through {snapshot.semesterCode}
              </p>
            </div>

            <div className="inline-flex rounded-xl border border-mit-border bg-mit-canvas/70 p-0.5 gap-0.5">
              <button
                type="button"
                onClick={() => setScopeTab('semester')}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                  scopeTab === 'semester'
                    ? 'bg-mit-violet-600 text-white'
                    : 'text-mit-slate hover:text-mit-ink'
                }`}
              >
                {snapshot.semesterCode} Only
              </button>
              <button
                type="button"
                onClick={() => setScopeTab('cumulative')}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                  scopeTab === 'cumulative'
                    ? 'bg-mit-violet-600 text-white'
                    : 'text-mit-slate hover:text-mit-ink'
                }`}
              >
                Cumulative (Sem I – {snapshot.semesterCode})
              </button>
            </div>
          </div>

          <div className="grid lg:grid-cols-2 gap-5">
            <div className="space-y-2.5">
              <div className="text-xs font-semibold uppercase tracking-wider text-mit-muted">
                Completed Interventions &amp; Training ({visibleInterventions.length})
              </div>
              <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                {visibleInterventions.map((item, idx) => (
                  <div
                    key={`${item.semesterCode}-${idx}`}
                    className="rounded-xl border border-mit-border bg-white p-3 flex items-start justify-between gap-2 text-xs"
                  >
                    <div className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span className="font-medium text-mit-ink">{item.title}</span>
                    </div>
                    <span className="shrink-0 font-semibold text-mit-purple-800 bg-mit-violet-50 border border-mit-violet-100 rounded-full px-2 py-0.5">
                      {item.semesterCode}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-2.5">
              <div className="text-xs font-semibold uppercase tracking-wider text-mit-muted">
                Projects, Internships &amp; Achievements ({visibleProjects.length})
              </div>
              <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                {visibleProjects.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-xl border border-mit-border bg-mit-canvas/40 p-3 space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-mit-purple-800 bg-mit-violet-50 border border-mit-violet-100 rounded-full px-2 py-0.5">
                        <Award className="w-3 h-3" />
                        {item.type}
                      </span>
                      <span className="text-[11px] font-semibold text-mit-muted">
                        {item.semesterCode}
                      </span>
                    </div>
                    <div className="text-xs sm:text-sm font-semibold text-mit-ink">{item.title}</div>
                    <div className="text-xs text-mit-slate">{item.outcome}</div>
                  </div>
                ))}
              </div>
            </div>

            <RecommendedFacultySessions sessions={snapshot.recommendedFacultySessions} />
          </div>
        </section>

        {/* Explainable Competency-to-Career Alignment & Sports Evidence */}
        <CareerAlignmentSection snapshot={snapshot} />

        {/* 10-Stage Student Journey Timeline */}
        <StudentJourneyTimeline semesterNumber={snapshot.semesterNumber} />

        {/* Year-4 Final Professional Profile Callout */}
        <section className="mit-card p-5">
          {snapshot.isFinalProfileAvailable ? (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-full px-2.5 py-0.5">
                    Sem VIII Culmination · Illustrative Final Profile
                  </span>
                  <h2 className="text-lg font-bold text-mit-ink mt-1.5">
                    {snapshot.finalProfileSummary?.headline}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setActiveStudentId(student.id);
                    setActiveSemesterNumber(8);
                    navigate('/student/profile');
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-mit-violet-600 hover:bg-mit-purple-800 text-white text-xs font-semibold px-4 py-2 transition-colors cursor-pointer"
                >
                  Open Print-Ready Profile
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>
              <p className="text-sm text-mit-slate">
                {snapshot.finalProfileSummary?.careerReadinessNote}
              </p>
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="text-xs sm:text-sm text-mit-slate">
                <strong className="text-mit-ink">Final-Year Professional Profile:</strong> Currently inspecting{' '}
                <strong>{snapshot.semesterCode}</strong>. Select <strong>Sem VIII</strong> to inspect the full 4-year graduation profile and illustrative career-readiness culmination.
              </div>
              <button
                type="button"
                onClick={() => handleSelectSemester(8)}
                className="rounded-xl bg-mit-violet-600 hover:bg-mit-purple-800 text-white text-xs font-semibold px-4 py-2 transition-colors cursor-pointer shrink-0"
              >
                Jump to Sem VIII Profile
              </button>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default LongitudinalCaseStudyView;
