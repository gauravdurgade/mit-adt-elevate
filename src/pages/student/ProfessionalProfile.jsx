import { Award, GraduationCap, Printer, ShieldAlert } from 'lucide-react';
import StudentContextBar from '../../components/student/StudentContextBar';
import { useEcosystem } from '../../context/EcosystemContext';

function ProfessionalProfile() {
  const { activeStudentSnapshot: snapshot, setActiveSemesterNumber } = useEcosystem();

  if (!snapshot) return null;

  return (
    <div className="space-y-5">
      <div className="print:hidden">
        <StudentContextBar
          title="Professional Competency Profile"
          subtitle="Consolidated academic and competency summary up to the selected semester."
        />
      </div>

      {!snapshot.isFinalProfileAvailable && (
        <div className="rounded-xl border border-mit-violet-100 bg-mit-violet-50/70 p-4 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm text-mit-ink print:hidden">
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-mit-violet-600 shrink-0" />
            <span>
              Currently previewing <strong>{snapshot.semesterCode}</strong> (in-progress). Jump to{' '}
              <strong>Sem VIII</strong> to inspect the final-year graduation profile.
            </span>
          </div>
          <button
            type="button"
            onClick={() => setActiveSemesterNumber(8)}
            className="rounded-lg bg-mit-violet-600 hover:bg-mit-purple-800 text-white text-xs font-semibold px-3 py-1.5 transition-colors cursor-pointer"
          >
            Jump to Sem VIII Final Profile
          </button>
        </div>
      )}

      <article className="mit-card p-6 sm:p-8 space-y-6 bg-white">
        {/* Profile Header */}
        <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-mit-border">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-mit-purple-800 bg-mit-violet-50 border border-mit-violet-100 rounded-full px-3 py-0.5">
              <GraduationCap className="w-3.5 h-3.5" />
              MIT-ADT ELEVATE · Illustrative Competency Profile
            </div>
            <h2 className="text-2xl font-bold text-mit-ink pt-1">
              {snapshot.studentInfo.name}
            </h2>
            <p className="text-sm font-medium text-mit-slate">
              {snapshot.studentInfo.program} · {snapshot.studentInfo.schoolName}
            </p>
            <p className="text-xs text-mit-muted">
              Demo Enrollment: {snapshot.studentInfo.enrollmentNo} · {snapshot.studentInfo.cohort} ·{' '}
              {snapshot.studentInfo.mentorLabel}
            </p>
          </div>

          <div className="flex flex-col items-end gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="print:hidden inline-flex items-center gap-1.5 rounded-lg border border-mit-border bg-white hover:bg-slate-50 text-mit-ink text-xs font-semibold px-3 py-1.5 transition-colors cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              Print Profile
            </button>
            <div className="text-right">
              <div className="text-xs text-mit-muted">Snapshot Standing</div>
              <div className="text-sm font-bold text-mit-ink">
                {snapshot.yearLabel} ({snapshot.semesterCode}) · CGPA {snapshot.cgpa} (Demo)
              </div>
            </div>
          </div>
        </div>

        {/* Competency Summary Grid */}
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-base font-bold text-mit-ink">
              Competency Assessment Summary ({snapshot.semesterCode})
            </h3>
            <span className="text-xs font-semibold text-mit-purple-800">
              Overall: {snapshot.overallScore}/100 ({snapshot.overallLevel.label}) · Readiness:{' '}
              {snapshot.readiness.score}% (Illustrative)
            </span>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {snapshot.gapAnalysis.map((dim) => (
              <div key={dim.dimensionId} className="rounded-xl border border-mit-border p-3 space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-mit-ink">{dim.name}</span>
                  <span className="font-bold text-mit-purple-800 mit-tabular">{dim.score}/100</span>
                </div>
                <span className={`inline-block text-[10px] font-semibold border rounded-full px-2 py-0.5 ${dim.level.badgeClass}`}>
                  {dim.level.label}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Verified Demo Projects & Internships */}
        <div className="space-y-3">
          <h3 className="text-base font-bold text-mit-ink flex items-center gap-2">
            <Award className="w-4 h-4 text-mit-violet-600" />
            Projects, Internships &amp; Milestones (Sem I – {snapshot.semesterCode})
          </h3>
          <div className="space-y-2">
            {snapshot.cumulativeProjectsAndAchievements.map((item) => (
              <div
                key={item.id}
                className="rounded-xl border border-mit-border bg-mit-canvas/35 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs"
              >
                <div>
                  <span className="font-semibold text-mit-ink">{item.title}</span>
                  <span className="text-mit-muted"> — {item.outcome}</span>
                </div>
                <span className="font-semibold text-mit-purple-800">
                  {item.type} · {item.semesterCode}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Final Note */}
        <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3.5 text-xs text-amber-950">
          <strong>Illustrative Prototype Notice:</strong> {snapshot.finalProfileSummary?.careerReadinessNote || snapshot.readiness.note} All scores, competency levels, and career outcomes are fictional demo records pending mentor-approved university criteria.
        </div>
      </article>
    </div>
  );
}

export default ProfessionalProfile;
