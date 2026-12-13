import { useState } from 'react';
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  ClipboardCheck,
  FileText,
  GraduationCap,
  Pencil,
  PlusCircle,
  Route,
  Sparkles,
  Target,
  TrendingUp,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  CompetencyRadarChart,
  SemesterProgressChart,
} from '../../components/charts/CompetencyCharts';
import CareerAlignmentSection from '../../components/shared/CareerAlignmentSection';
import RecommendedFacultySessions from '../../components/shared/RecommendedFacultySessions';
import StudentContextBar from '../../components/student/StudentContextBar';
import StudentJourneyTimeline from '../../components/student/StudentJourneyTimeline';
import { useEcosystem } from '../../context/EcosystemContext';

function StudentDashboard() {
  const {
    activeStudentId,
    activeStudentSnapshot: snapshot,
    activeStudentActivities,
    enrollInActivity,
    toggleActivityCompletion,
  } = useEcosystem();

  const [compareBaseline, setCompareBaseline] = useState(false);

  if (!snapshot) return null;

  const priorityGaps = snapshot.gapAnalysis.filter((g) => g.gapStatus === 'Priority Gap');

  const getActivityRecord = (id) =>
    activeStudentActivities.find((item) => item.id === id);

  return (
    <div className="space-y-5">
      <StudentContextBar
        title="Student Competency Dashboard"
        subtitle="Select an illustrative student and historical semester to inspect competencies, skill gaps, pathway interventions, and achievements."
      />

      {/* Profile Header Card + 4 KPI Cards */}
      <section className="mit-card p-5 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-4 border-b border-mit-border">
          <div className="flex items-start gap-3.5">
            <div className="w-12 h-12 rounded-xl bg-mit-violet-50 border border-mit-violet-100 text-mit-purple-800 flex items-center justify-center font-bold text-lg shrink-0">
              {snapshot.studentInfo.name
                .split(' ')
                .map((n) => n[0])
                .join('')}
            </div>
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg font-bold text-mit-ink">{snapshot.studentInfo.name}</h2>
                {snapshot.isNewRegistration && (
                  <span className="text-xs font-semibold text-amber-800 bg-amber-50 border border-amber-200 rounded-full px-2.5 py-0.5">
                    New Student (Fresher)
                  </span>
                )}
                <span className="text-xs font-semibold text-mit-purple-800 bg-mit-violet-50 border border-mit-violet-100 rounded-full px-2.5 py-0.5">
                  {snapshot.studentInfo.schoolName}
                </span>
                <span className="text-[11px] font-mono text-mit-muted bg-slate-100 rounded px-2 py-0.5">
                  {snapshot.studentInfo.enrollmentNo}
                </span>
              </div>
              <p className="text-xs sm:text-sm text-mit-slate">
                {snapshot.studentInfo.program}
                {snapshot.studentInfo.department ? ` · ${snapshot.studentInfo.department}` : ''}
                {' · '}
                {snapshot.studentInfo.mentorLabel}
              </p>
              <div className="flex flex-wrap items-center gap-3 text-xs text-mit-muted">
                <span>
                  Snapshot: <strong className="text-mit-ink">{snapshot.yearLabel} ({snapshot.semesterCode})</strong>
                </span>
                <span>·</span>
                <span>
                  SGPA:{' '}
                  <strong className="text-mit-ink mit-tabular">
                    {typeof snapshot.sgpa === 'number' ? snapshot.sgpa : 'Pending'}
                  </strong>{' '}
                  | CGPA:{' '}
                  <strong className="text-mit-ink mit-tabular">
                    {typeof snapshot.cgpa === 'number' ? snapshot.cgpa : 'Pending'}
                  </strong>
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <Link
              to="/student/assessments?take=1"
              className="inline-flex items-center gap-1.5 rounded-xl bg-mit-violet-600 hover:bg-mit-purple-800 text-white text-xs font-semibold px-3.5 py-1.5 transition-colors shadow-xs"
            >
              <ClipboardCheck className="w-3.5 h-3.5" />
              Take Competency Assessment
            </Link>
            {snapshot.isNewRegistration && (
              <Link
                to="/student/edit-profile"
                className="inline-flex items-center gap-1.5 rounded-xl border border-mit-violet-200 bg-white hover:bg-mit-violet-50 text-mit-purple-800 text-xs font-semibold px-3 py-1.5 transition-colors"
              >
                <Pencil className="w-3.5 h-3.5" />
                Edit Freshers Profile
              </Link>
            )}
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-mit-purple-800 bg-mit-violet-50 border border-mit-violet-100 rounded-xl px-3 py-1.5">
              <GraduationCap className="w-4 h-4" />
              Stage: {snapshot.journeyStage}
            </span>
            <span
              className={`inline-flex items-center text-xs font-semibold border rounded-xl px-3 py-1.5 ${
                snapshot.assessmentStatus === 'Completed'
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                  : 'bg-slate-100 text-slate-700 border-slate-200'
              }`}
            >
              Assessment: {snapshot.assessmentStatus}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
          <div className="rounded-xl border border-mit-border bg-mit-canvas/50 p-3.5">
            <div className="flex items-center justify-between text-xs text-mit-muted">
              <span>Overall Competency</span>
              <Target className="w-4 h-4 text-mit-violet-600" />
            </div>
            <div className="mt-1.5 flex items-baseline gap-2">
              {snapshot.isAssessed ? (
                <>
                  <span className="text-2xl font-bold text-mit-ink mit-tabular">
                    {snapshot.overallScore}
                  </span>
                  <span className="text-xs text-mit-muted">/ 100</span>
                </>
              ) : (
                <span className="text-lg font-bold text-mit-ink">Not Assessed</span>
              )}
            </div>
            <span className={`mt-1.5 inline-block text-[11px] font-semibold border rounded-full px-2 py-0.5 ${snapshot.overallLevel.badgeClass}`}>
              {snapshot.overallLevel.label}
            </span>
          </div>

          <div className="rounded-xl border border-mit-border bg-emerald-50/40 p-3.5">
            <div className="flex items-center justify-between text-xs text-mit-muted">
              <span>Readiness Estimate</span>
              <TrendingUp className="w-4 h-4 text-emerald-700" />
            </div>
            <div className="mt-1.5 flex items-baseline gap-2">
              <span className="text-2xl font-bold text-mit-ink mit-tabular">
                {snapshot.isAssessed ? `${snapshot.readiness.score}%` : 'Pending'}
              </span>
            </div>
            <div className="mt-1 text-[11px] font-medium text-emerald-800">
              {snapshot.readiness.tierLabel}
            </div>
          </div>

          <div className="rounded-xl border border-mit-border bg-rose-50/35 p-3.5">
            <div className="flex items-center justify-between text-xs text-mit-muted">
              <span>Priority Skill Gaps</span>
              <AlertTriangle className="w-4 h-4 text-rose-700" />
            </div>
            <div className="mt-1.5 text-2xl font-bold text-mit-ink mit-tabular">
              {snapshot.isAssessed ? priorityGaps.length : 'Pending'}
            </div>
            <div className="mt-1 text-[11px] text-mit-slate">
              {snapshot.isAssessed
                ? `vs. Year ${snapshot.academicYear} configurable target`
                : 'Awaiting initial assessment'}
            </div>
          </div>

          <div className="rounded-xl border border-mit-border bg-blue-50/40 p-3.5">
            <div className="flex items-center justify-between text-xs text-mit-muted">
              <span>Cumulative Milestones</span>
              <Award className="w-4 h-4 text-blue-700" />
            </div>
            <div className="mt-1.5 text-2xl font-bold text-mit-ink mit-tabular">
              {snapshot.cumulativeProjectsAndAchievements.length}
            </div>
            <div className="mt-1 text-[11px] text-mit-slate">
              Earned through {snapshot.semesterCode}
            </div>
          </div>
        </div>
      </section>

      {/* Competency Radar + Score Breakdown */}
      <section className="grid lg:grid-cols-12 gap-5">
        <div className="lg:col-span-6 mit-card p-5 flex flex-col justify-between">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
            <div>
              <h2 className="text-base font-bold text-mit-ink">Competency Profile Radar</h2>
              <p className="text-xs text-mit-muted">
                {snapshot.semesterCode} scores vs. Year {snapshot.academicYear} configurable benchmark
              </p>
            </div>
            <label className="inline-flex items-center gap-1.5 text-xs font-medium text-mit-slate cursor-pointer select-none">
              <input
                type="checkbox"
                checked={compareBaseline}
                onChange={(e) => setCompareBaseline(e.target.checked)}
                className="rounded border-mit-border text-mit-violet-600 focus:ring-mit-violet-500"
              />
              Overlay Baseline
            </label>
          </div>

          <CompetencyRadarChart
            gapAnalysis={snapshot.gapAnalysis}
            baselineScores={snapshot.initialBaseline?.scores}
            showBaseline={compareBaseline && Boolean(snapshot.initialBaseline?.scores)}
            height={290}
          />
        </div>

        <div className="lg:col-span-6 mit-card p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-mit-ink">Competency Score Breakdown</h2>
              <p className="text-xs text-mit-muted">
                {snapshot.isAssessed
                  ? `Illustrative scores out of 100 for ${snapshot.semesterCode}`
                  : 'Pending initial or first-semester assessment'}
              </p>
            </div>
            <Link
              to="/student/competencies"
              className="text-xs font-semibold text-mit-violet-600 hover:text-mit-purple-800"
            >
              Full Gap Table →
            </Link>
          </div>

          <div className="space-y-3">
            {snapshot.gapAnalysis.map((dim) => {
              const hasScore = typeof dim.score === 'number';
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
                      <strong className="text-mit-ink">{hasScore ? dim.score : 'Not Assessed'}</strong>
                      <span className="text-mit-muted"> / Target {dim.target}</span>
                    </div>
                  </div>
                  <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        !hasScore
                          ? 'bg-slate-200'
                          : dim.gap >= 5
                            ? 'bg-rose-500'
                            : dim.gap > 0
                              ? 'bg-amber-500'
                              : 'bg-mit-violet-600'
                      }`}
                      style={{ width: `${hasScore ? dim.score : 0}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Freshers Profile Summary Card (Visible for Newly Registered Freshers) */}
      {snapshot.isNewRegistration && (
        <section className="mit-card p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-mit-ink">
                Freshers Profile &amp; Submitted Details
              </h2>
              <p className="text-xs text-mit-muted">
                All optional personal, academic, entrance, and document metadata recorded in this browser.
              </p>
            </div>
            <Link
              to="/student/edit-profile"
              className="inline-flex items-center gap-1.5 rounded-lg border border-mit-violet-200 bg-mit-violet-50 hover:bg-mit-violet-100 text-mit-purple-800 text-xs font-semibold px-3 py-1.5"
            >
              <Pencil className="w-3.5 h-3.5" />
              Edit Freshers Profile
            </Link>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
            <div className="rounded-xl border border-mit-border bg-mit-canvas/40 p-3 space-y-1">
              <div className="font-bold text-mit-ink">Contact &amp; Personal</div>
              <div className="text-mit-slate">
                Email: {snapshot.registrationData?.email || 'Not provided'}
              </div>
              <div className="text-mit-slate">
                Phone: {snapshot.registrationData?.phone || 'Not provided'}
              </div>
              <div className="text-mit-slate">
                City/State: {snapshot.freshersProfile?.cityState || 'Not provided'}
              </div>
            </div>

            <div className="rounded-xl border border-mit-border bg-mit-canvas/40 p-3 space-y-1">
              <div className="font-bold text-mit-ink">10th &amp; 12th Academics</div>
              <div className="text-mit-slate">
                10th: {snapshot.freshersProfile?.tenthScore || 'Not provided'}
                {snapshot.freshersProfile?.tenthBoard ? ` (${snapshot.freshersProfile.tenthBoard})` : ''}
              </div>
              <div className="text-mit-slate">
                12th: {snapshot.freshersProfile?.twelfthScore || 'Not provided'}
                {snapshot.freshersProfile?.twelfthBoard ? ` (${snapshot.freshersProfile.twelfthBoard})` : ''}
              </div>
            </div>

            <div className="rounded-xl border border-mit-border bg-mit-canvas/40 p-3 space-y-1">
              <div className="font-bold text-mit-ink">Entrance &amp; Admission</div>
              <div className="text-mit-slate">
                JEE: {snapshot.freshersProfile?.jeeScore || 'Not provided'}
              </div>
              <div className="text-mit-slate">
                CET: {snapshot.freshersProfile?.cetScore || 'Not provided'}
              </div>
              <div className="text-mit-slate">
                Mode: {snapshot.freshersProfile?.admissionMode || 'Not provided'}
              </div>
            </div>

            <div className="rounded-xl border border-mit-border bg-mit-canvas/40 p-3 space-y-1">
              <div className="font-bold text-mit-ink flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5 text-mit-violet-600" />
                Attached Documents ({snapshot.freshersProfile?.documents?.length || 0})
              </div>
              {(snapshot.freshersProfile?.documents || []).length > 0 ? (
                <ul className="space-y-0.5 text-mit-slate">
                  {snapshot.freshersProfile.documents.slice(0, 3).map((d) => (
                    <li key={d.id} className="truncate">
                      • {d.docType}: {d.fileName}
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="text-mit-muted">No documents attached</div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* Strengths / Improvement Areas + Personalized Pathway Recommendations */}
      <section className="grid lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5 mit-card p-5 space-y-4">
          <h2 className="text-base font-bold text-mit-ink">Strengths &amp; Skill-Gap Summary</h2>

          <div className="space-y-2">
            <div className="text-xs font-semibold uppercase tracking-wider text-emerald-800 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              Observed Strengths ({snapshot.semesterCode})
            </div>
            {!snapshot.isAssessed ? (
              <p className="text-xs text-mit-muted">
                Pending Assessment — strengths will be identified after initial evaluation.
              </p>
            ) : snapshot.strengths.length > 0 ? (
              <ul className="space-y-1.5">
                {snapshot.strengths.map((item) => (
                  <li
                    key={item.dimensionId}
                    className="rounded-xl border border-emerald-200/80 bg-emerald-50/60 px-3 py-2 flex items-center justify-between text-xs"
                  >
                    <span className="font-semibold text-mit-ink">{item.name}</span>
                    <span className="font-bold text-emerald-800 mit-tabular">{item.score} / 100</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-mit-muted">Building foundational scores in Year 1.</p>
            )}
          </div>

          <div className="space-y-2 pt-2 border-t border-mit-border">
            <div className="text-xs font-semibold uppercase tracking-wider text-rose-800 flex items-center gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5" />
              Areas Requiring Improvement
            </div>
            {!snapshot.isAssessed ? (
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs text-mit-slate">
                Pending Assessment — skill-gap analysis requires baseline or semester scores.
              </div>
            ) : snapshot.improvementAreas.length > 0 ? (
              <ul className="space-y-1.5">
                {snapshot.improvementAreas.map((item) => (
                  <li
                    key={item.dimensionId}
                    className="rounded-xl border border-rose-200/80 bg-rose-50/50 px-3 py-2 flex items-center justify-between text-xs"
                  >
                    <div>
                      <span className="font-semibold text-mit-ink">{item.name}</span>
                      <span className="block text-[11px] text-mit-muted">
                        Score {item.score} vs. Target {item.target}
                      </span>
                    </div>
                    <span className="font-bold text-rose-700 mit-tabular">-{item.gap} pts</span>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-3 text-xs text-emerald-900">
                All seven dimensions meet or exceed Year {snapshot.academicYear} target benchmarks.
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-7 mit-card p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-mit-ink flex items-center gap-2">
                <Route className="w-4 h-4 text-mit-violet-600" />
                Personalized Development Pathway (Recommended)
              </h2>
              <p className="text-xs text-mit-muted mt-0.5">{snapshot.pathwayUpdate}</p>
            </div>
            <Link
              to="/student/pathway"
              className="text-xs font-semibold text-mit-violet-600 hover:text-mit-purple-800"
            >
              Manage Pathway →
            </Link>
          </div>

          <div className="space-y-2.5">
            {!snapshot.isAssessed ? (
              <div className="rounded-xl border border-dashed border-mit-border bg-mit-canvas/50 p-4 text-xs text-mit-slate space-y-2">
                <p>
                  No skill-gap pathway has been generated yet because this fresher profile has not completed an assessment.
                </p>
                <Link
                  to="/student/assessments?take=1"
                  className="inline-flex items-center gap-1.5 font-semibold text-mit-violet-600 hover:underline"
                >
                  Take Competency Assessment →
                </Link>
              </div>
            ) : (
              <>
                {snapshot.recommendedInterventions.map((rec) => {
                  const enrolled = getActivityRecord(rec.id);
                  const isCompleted = enrolled?.status === 'Completed (Demo)';

                  return (
                    <div
                      key={rec.id}
                      className="rounded-xl border border-mit-border bg-white p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-semibold text-mit-ink">{rec.title}</span>
                          <span className="text-[11px] font-medium text-mit-purple-800 bg-mit-violet-50 border border-mit-violet-100 rounded-full px-2 py-0.5">
                            Targets {rec.linkedDimensionName}
                          </span>
                        </div>
                        <div className="text-xs text-mit-muted">
                          {rec.format} · {rec.duration}
                          {rec.linkedGapPoints > 0 && ` · Addresses -${rec.linkedGapPoints} pt gap`}
                        </div>
                      </div>

                      <div className="shrink-0">
                        {!enrolled ? (
                          <button
                            type="button"
                            onClick={() =>
                              enrollInActivity(activeStudentId, rec, snapshot.semesterNumber)
                            }
                            className="inline-flex items-center gap-1.5 rounded-lg bg-mit-violet-600 hover:bg-mit-purple-800 text-white text-xs font-semibold px-3 py-1.5 transition-colors cursor-pointer"
                          >
                            <PlusCircle className="w-3.5 h-3.5" />
                            Enroll (Demo)
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => toggleActivityCompletion(activeStudentId, rec.id)}
                            className={`inline-flex items-center gap-1.5 rounded-lg border text-xs font-semibold px-3 py-1.5 transition-colors cursor-pointer ${
                              isCompleted
                                ? 'bg-emerald-50 border-emerald-200 text-emerald-800 hover:bg-emerald-100'
                                : 'bg-mit-violet-50 border-mit-violet-200 text-mit-purple-800 hover:bg-mit-violet-100'
                            }`}
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            {isCompleted ? 'Completed (Demo)' : 'Mark Completed'}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
                <RecommendedFacultySessions sessions={snapshot.recommendedFacultySessions} />
              </>
            )}
          </div>
        </div>
      </section>

      {/* Semester-Wise Development Progress + Historical Projects/Achievements */}
      <section className="grid lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 mit-card p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-mit-ink">
                Semester-wise Development Progress (Sem I – {snapshot.semesterCode})
              </h2>
              <p className="text-xs text-mit-muted">
                Historical curve sliced strictly up to selected semester
              </p>
            </div>
            <Link
              to="/student/journey"
              className="text-xs font-semibold text-mit-violet-600 hover:text-mit-purple-800"
            >
              Journey Log →
            </Link>
          </div>
          <SemesterProgressChart timelineSemesters={snapshot.timelineSemesters} height={240} />
        </div>

        <div className="lg:col-span-5 mit-card p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-mit-ink">
                Projects, Internships &amp; Achievements
              </h2>
              <p className="text-xs text-mit-muted">
                Verified demo records earned up to {snapshot.semesterCode}
              </p>
            </div>
          </div>

          <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
            {snapshot.cumulativeProjectsAndAchievements.length > 0 ? (
              [...snapshot.cumulativeProjectsAndAchievements].reverse().map((item) => (
                <div
                  key={item.id}
                  className="rounded-xl border border-mit-border bg-mit-canvas/40 p-3 space-y-1"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold text-mit-purple-800 bg-mit-violet-50 border border-mit-violet-100 rounded-full px-2 py-0.5">
                      {item.type}
                    </span>
                    <span className="text-[11px] font-semibold text-mit-muted">
                      {item.semesterCode}
                    </span>
                  </div>
                  <div className="text-xs sm:text-sm font-semibold text-mit-ink">{item.title}</div>
                  <div className="text-xs text-mit-slate">{item.outcome}</div>
                </div>
              ))
            ) : (
              <div className="rounded-xl border border-dashed border-mit-border bg-mit-canvas/40 p-4 text-xs text-mit-muted">
                No projects, internships, or achievements recorded yet.
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Explainable Competency-to-Career Alignment & Sports Evidence */}
      <CareerAlignmentSection snapshot={snapshot} />

      {/* 10-Stage Student Journey Timeline */}
      <StudentJourneyTimeline semesterNumber={snapshot.semesterNumber} />
    </div>
  );
}

export default StudentDashboard;
