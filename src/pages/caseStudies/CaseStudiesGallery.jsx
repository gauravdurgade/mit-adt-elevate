import { ArrowLeft, ArrowRight, Award, BookOpenCheck, CalendarRange, TrendingUp } from 'lucide-react';
import { Link } from 'react-router-dom';
import AppTopBar from '../../components/layout/AppTopBar';
import { useEcosystem } from '../../context/EcosystemContext';
import { compareSnapshots, getHistoricalSnapshot } from '../../utils/competencyEngine';

function CaseStudiesGallery() {
  const { students, competencyConfig, pathwayCatalog } = useEcosystem();

  return (
    <div className="min-h-screen bg-mit-canvas flex flex-col">
      <AppTopBar showMenuToggle={false} />

      <main className="max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 flex-1 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-mit-purple-800 hover:text-mit-violet-600 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Role Selection Portal
          </Link>

          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-mit-purple-800 bg-mit-violet-50 border border-mit-violet-100 rounded-full px-3 py-1">
            <BookOpenCheck className="w-3.5 h-3.5" />
            {students.length} Illustrative Cohorts · 8 Semesters Each
          </span>
        </div>

        <section className="mit-card p-6 space-y-2.5">
          <h1 className="text-xl sm:text-2xl font-bold text-mit-ink">
            Longitudinal Student Case Studies (Year 1 – Year 4)
          </h1>
          <p className="text-sm text-mit-slate max-w-4xl leading-relaxed">
            Inspect how {students.length} illustrative STUDENTPULSE students across four analytics Schools evolve across eight semesters and seven competency dimensions using the same underlying datasets and <code className="text-xs bg-slate-100 px-1.5 py-0.5 rounded">getHistoricalSnapshot()</code> engine as the Student Dashboard. All names, scores, interventions, and career outcomes are fictional demo records pending mentor-approved competency rules.
          </p>
        </section>

        <section className="grid md:grid-cols-2 gap-5">
          {students.map((student) => {
            const sem1 = getHistoricalSnapshot(student, 1, competencyConfig, pathwayCatalog);
            const sem8 = getHistoricalSnapshot(student, 8, competencyConfig, pathwayCatalog);
            const growth = compareSnapshots(sem1, sem8, competencyConfig);

            return (
              <article
                key={student.id}
                className="mit-card p-6 flex flex-col justify-between gap-5 bg-white"
              >
                <div className="space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="inline-block text-[11px] font-semibold text-mit-purple-800 bg-mit-violet-50 border border-mit-violet-100 rounded-full px-2.5 py-0.5">
                          {student.studentInfo.schoolName}
                        </span>
                        {student.isAlternativeJourney && (
                          <span className="inline-block text-[11px] font-semibold text-amber-900 bg-amber-50 border border-amber-200 rounded-full px-2.5 py-0.5">
                            Alternative Career Strengths (CSE)
                          </span>
                        )}
                      </div>
                      <h2 className="text-lg font-bold text-mit-ink mt-2">
                        {student.studentInfo.name}
                      </h2>
                      <p className="text-xs text-mit-slate mt-0.5">
                        {student.studentInfo.program}
                      </p>
                    </div>
                    <span className="text-[11px] font-mono text-mit-muted bg-slate-100 rounded px-2 py-0.5">
                      {student.studentInfo.enrollmentNo}
                    </span>
                  </div>

                  <p className="text-xs text-mit-slate leading-relaxed">
                    <strong className="text-mit-ink">Career Track:</strong>{' '}
                    {student.studentInfo.careerTrack}
                    <span className="block mt-1 text-mit-muted">
                      {student.initialBaseline.diagnosticSummary}
                    </span>
                  </p>

                  {/* Year 1 vs Year 4 Computed Summary */}
                  <div className="grid grid-cols-3 gap-2.5">
                    <div className="rounded-xl border border-mit-border bg-mit-canvas/50 p-2.5">
                      <div className="text-[11px] text-mit-muted">Sem I → VIII Score</div>
                      <div className="text-sm font-bold text-mit-ink mit-tabular mt-0.5">
                        {sem1.overallScore} → {sem8.overallScore}
                      </div>
                      <div className="text-[11px] font-semibold text-emerald-700 mit-tabular">
                        +{growth.overallDelta} pts (Demo)
                      </div>
                    </div>

                    <div className="rounded-xl border border-mit-border bg-emerald-50/40 p-2.5">
                      <div className="text-[11px] text-mit-muted">Readiness Est.</div>
                      <div className="text-sm font-bold text-mit-ink mit-tabular mt-0.5">
                        {sem1.readiness.score}% → {sem8.readiness.score}%
                      </div>
                      <div className="text-[11px] font-semibold text-emerald-800 inline-flex items-center gap-1">
                        <TrendingUp className="w-3 h-3" />+{growth.readinessDelta}%
                      </div>
                    </div>

                    <div className="rounded-xl border border-mit-border bg-blue-50/40 p-2.5">
                      <div className="text-[11px] text-mit-muted">Milestones</div>
                      <div className="text-sm font-bold text-mit-ink mit-tabular mt-0.5">
                        {sem8.cumulativeProjectsAndAchievements.length} Total
                      </div>
                      <div className="text-[11px] text-mit-slate inline-flex items-center gap-1">
                        <Award className="w-3 h-3 text-blue-700" />8 Semesters
                      </div>
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-mit-border flex flex-wrap items-center justify-between gap-2.5">
                  <div className="flex items-center gap-1.5 text-xs">
                    <CalendarRange className="w-3.5 h-3.5 text-mit-muted" />
                    <span className="text-mit-muted mr-1">Jump:</span>
                    {[1, 4, 8].map((sem) => (
                      <Link
                        key={sem}
                        to={`/case-studies/${student.id}?sem=${sem}`}
                        className="rounded-lg border border-mit-border bg-white hover:bg-mit-violet-50 hover:border-mit-violet-200 px-2 py-1 text-[11px] font-semibold text-mit-ink transition-colors"
                      >
                        Sem {sem === 1 ? 'I' : sem === 4 ? 'IV' : 'VIII'}
                      </Link>
                    ))}
                  </div>

                  <Link
                    to={`/case-studies/${student.id}?sem=1`}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-mit-violet-600 hover:bg-mit-purple-800 text-white text-xs sm:text-sm font-semibold px-4 py-2 transition-colors"
                  >
                    Open 4-Year Case Study
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </article>
            );
          })}
        </section>
      </main>
    </div>
  );
}

export default CaseStudiesGallery;
