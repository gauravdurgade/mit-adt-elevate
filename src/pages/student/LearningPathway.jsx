import { BookOpen, CheckCircle2, PlusCircle, Route } from 'lucide-react';
import RecommendedFacultySessions from '../../components/shared/RecommendedFacultySessions';
import StudentContextBar from '../../components/student/StudentContextBar';
import { useEcosystem } from '../../context/EcosystemContext';

function LearningPathway() {
  const {
    activeStudentId,
    activeStudentSnapshot: snapshot,
    activeStudentActivities,
    pathwayCatalog,
    enrollInActivity,
    toggleActivityCompletion,
  } = useEcosystem();

  if (!snapshot) return null;

  const schoolCatalog = snapshot.studentInfo.schoolId
    ? pathwayCatalog.filter((item) =>
        item.applicableSchools.includes(snapshot.studentInfo.schoolId)
      )
    : pathwayCatalog;

  const getActivityRecord = (id) =>
    activeStudentActivities.find((item) => item.id === id);

  return (
    <div className="space-y-5">
      <StudentContextBar
        title="Personalized Development Pathway & Training"
        subtitle="Enroll in illustrative skill-gap interventions, track activity completion, and inspect historical milestones."
      />

      {/* Active Personalized Recommendations */}
      <section className="mit-card p-5 space-y-4">
        <div>
          <h2 className="text-base font-bold text-mit-ink flex items-center gap-2">
            <Route className="w-4 h-4 text-mit-violet-600" />
            Recommended Interventions for {snapshot.semesterCode} Skill Gaps
          </h2>
          <p className="text-xs text-mit-muted mt-0.5">{snapshot.pathwayUpdate}</p>
        </div>

        <div className="grid md:grid-cols-2 gap-3.5">
          {!snapshot.isAssessed ? (
            <div className="md:col-span-2 rounded-xl border border-dashed border-mit-border bg-mit-canvas/50 p-4 text-xs sm:text-sm text-mit-slate">
              <strong>Pending Assessment:</strong> Personalized skill-gap recommendations will appear once an initial or semester assessment is recorded. You can still browse and enroll in general modules from the catalog below.
            </div>
          ) : (
            snapshot.recommendedInterventions.map((rec) => {
            const enrolled = getActivityRecord(rec.id);
            const isCompleted = enrolled?.status === 'Completed (Demo)';

            return (
              <div
                key={rec.id}
                className="rounded-xl border border-mit-border bg-white p-4 flex flex-col justify-between gap-3"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold text-mit-purple-800 bg-mit-violet-50 border border-mit-violet-100 rounded-full px-2.5 py-0.5">
                      Targets {rec.linkedDimensionName}
                    </span>
                    <span className="text-[11px] text-mit-muted">{rec.duration}</span>
                  </div>
                  <div className="text-sm font-bold text-mit-ink">{rec.title}</div>
                  <div className="text-xs text-mit-slate">
                    {rec.format}
                    {rec.linkedGapPoints > 0 && ` · Priority Gap: -${rec.linkedGapPoints} pts`}
                  </div>
                </div>

                <div>
                  {!enrolled ? (
                    <button
                      type="button"
                      onClick={() =>
                        enrollInActivity(activeStudentId, rec, snapshot.semesterNumber)
                      }
                      className="inline-flex items-center gap-1.5 rounded-lg bg-mit-violet-600 hover:bg-mit-purple-800 text-white text-xs font-semibold px-3 py-1.5 transition-colors cursor-pointer"
                    >
                      <PlusCircle className="w-3.5 h-3.5" />
                      Enroll in Activity (Demo)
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
                      {isCompleted ? 'Completed (Demo) — Toggle' : 'Enrolled · Mark Completed'}
                    </button>
                  )}
                </div>
              </div>
            );
            })
          )}
        </div>

        <RecommendedFacultySessions sessions={snapshot.recommendedFacultySessions} />
      </section>

      {/* Interactive Demo Enrollments */}
      <section className="mit-card p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-bold text-mit-ink">
            Active Demo Enrollments ({snapshot.studentInfo.name})
          </h2>
          <span className="text-xs text-mit-muted">
            Saved locally in this browser session
          </span>
        </div>

        {activeStudentActivities.length > 0 ? (
          <div className="space-y-2">
            {activeStudentActivities.map((act) => {
              const isCompleted = act.status === 'Completed (Demo)';
              return (
                <div
                  key={act.id}
                  className="rounded-xl border border-mit-border bg-mit-canvas/40 p-3 flex flex-wrap items-center justify-between gap-3"
                >
                  <div>
                    <div className="text-sm font-semibold text-mit-ink">{act.title}</div>
                    <div className="text-xs text-mit-muted">
                      {act.format} · {act.duration} · Enrolled at Sem {act.enrolledAtSemester}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleActivityCompletion(activeStudentId, act.id)}
                    className={`inline-flex items-center gap-1.5 rounded-lg border text-xs font-semibold px-3 py-1.5 transition-colors cursor-pointer ${
                      isCompleted
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                        : 'bg-white border-mit-violet-200 text-mit-purple-800 hover:bg-mit-violet-50'
                    }`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {act.status}
                  </button>
                </div>
              );
            })}
          </div>
        ) : (
          <p className="text-xs text-mit-muted">
            No interactive demo enrollments yet. Click &ldquo;Enroll in Activity (Demo)&rdquo; above or in the catalog below.
          </p>
        )}
      </section>

      {/* Historical Completed Interventions (Strict Semester Slice) + School Catalog */}
      <section className="grid lg:grid-cols-2 gap-5">
        <div className="mit-card p-5 space-y-3">
          <h2 className="text-base font-bold text-mit-ink">
            Historical Interventions Completed (Sem I – {snapshot.semesterCode})
          </h2>
          <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
            {snapshot.cumulativeInterventions.length > 0 ? (
              [...snapshot.cumulativeInterventions].reverse().map((item, idx) => (
                <div
                  key={`${item.semesterCode}-${idx}`}
                  className="rounded-xl border border-mit-border bg-white p-3 flex items-start justify-between gap-2 text-xs"
                >
                  <span className="text-mit-ink font-medium">{item.title}</span>
                  <span className="shrink-0 font-semibold text-mit-purple-800 bg-mit-violet-50 border border-mit-violet-100 rounded-full px-2 py-0.5">
                    {item.semesterCode}
                  </span>
                </div>
              ))
            ) : (
              <div className="rounded-xl border border-dashed border-mit-border bg-mit-canvas/40 p-4 text-xs text-mit-muted">
                No completed interventions recorded yet.
              </div>
            )}
          </div>
        </div>

        <div className="mit-card p-5 space-y-3">
          <h2 className="text-base font-bold text-mit-ink flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-mit-violet-600" />
            {snapshot.studentInfo.schoolId
              ? `${snapshot.studentInfo.schoolName} Learning Catalog`
              : 'General University Learning Catalog'}
          </h2>
          <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
            {schoolCatalog.map((item) => {
              const enrolled = getActivityRecord(item.id);
              return (
                <div
                  key={item.id}
                  className="rounded-xl border border-mit-border bg-white p-3 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="text-xs sm:text-sm font-semibold text-mit-ink truncate">
                      {item.title}
                    </div>
                    <div className="text-[11px] text-mit-muted">
                      {item.format} · {item.duration}
                    </div>
                  </div>
                  {!enrolled ? (
                    <button
                      type="button"
                      onClick={() =>
                        enrollInActivity(activeStudentId, item, snapshot.semesterNumber)
                      }
                      className="shrink-0 rounded-lg border border-mit-violet-200 bg-mit-violet-50 hover:bg-mit-violet-600 text-mit-purple-800 hover:text-white text-xs font-semibold px-2.5 py-1 transition-colors cursor-pointer"
                    >
                      Enroll
                    </button>
                  ) : (
                    <span className="shrink-0 text-[11px] font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-full px-2.5 py-0.5">
                      {enrolled.status}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}

export default LearningPathway;
