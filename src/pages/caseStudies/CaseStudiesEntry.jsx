import { ArrowLeft, BookOpenCheck, CalendarRange, Layers } from 'lucide-react';
import { Link } from 'react-router-dom';
import DemoDataBanner from '../../components/common/DemoDataBanner';
import AppTopBar from '../../components/layout/AppTopBar';
import { CASE_STUDY_COHORTS_PREVIEW, ROLE_META } from '../../config/navigationConfig';

function CaseStudiesEntry() {
  return (
    <div className="min-h-screen bg-mit-canvas flex flex-col">
      <AppTopBar showMenuToggle={false} />
      <DemoDataBanner compact />

      <main className="max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 flex-1 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-mit-purple-800 hover:text-mit-violet-600 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Role Selection Portal
          </Link>

          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-mit-purple-800 bg-mit-violet-50 border border-mit-violet-100 rounded-full px-3 py-1">
            <Layers className="w-3.5 h-3.5" />
            Entry Point Ready · Full Case Studies in Phase 5
          </span>
        </div>

        <section className="mit-card p-6 sm:p-8 space-y-3">
          <div className="flex items-center gap-2.5 text-mit-purple-800">
            <BookOpenCheck className="w-5 h-5" />
            <h1 className="text-xl sm:text-2xl font-bold text-mit-ink">
              Longitudinal Student Case Studies
            </h1>
          </div>
          <p className="text-sm text-mit-slate max-w-3xl leading-relaxed">
            This entry route is connected to the Phase 2 router and header navigation. In <strong>Phase 5</strong>, each card below will open an interactive historical dashboard allowing Year 1–4 and Semester I–VIII switching across the same student&apos;s four-year progression.
          </p>
        </section>

        <section className="grid md:grid-cols-2 gap-5">
          {CASE_STUDY_COHORTS_PREVIEW.map((cohort, index) => (
            <article key={cohort.id} className="mit-card p-5 flex flex-col justify-between gap-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-mit-purple-800 bg-mit-violet-50 border border-mit-violet-100 rounded-full px-2.5 py-0.5">
                    Case Study 0{index + 1} · Illustrative Demo
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs text-mit-muted">
                    <CalendarRange className="w-3.5 h-3.5" />
                    {cohort.span}
                  </span>
                </div>
                <h2 className="text-lg font-bold text-mit-ink">{cohort.studentName}</h2>
                <div className="text-sm font-medium text-mit-violet-600">{cohort.school}</div>
                <p className="text-xs sm:text-sm text-mit-slate">{cohort.focus}</p>
              </div>

              <div className="pt-3 border-t border-mit-border flex items-center justify-between text-xs text-mit-muted">
                <span>8 distinct semester snapshots planned</span>
                <span className="font-semibold text-mit-purple-800">Scheduled: Phase 5</span>
              </div>
            </article>
          ))}
        </section>

        <section className="mit-card p-5 flex flex-wrap items-center justify-between gap-3">
          <div className="text-sm text-mit-slate">
            Continue exploring the Phase 2 role-specific navigation shells:
          </div>
          <div className="flex flex-wrap gap-2">
            {Object.values(ROLE_META).map((meta) => (
              <Link
                key={meta.id}
                to={meta.defaultRoute}
                className="rounded-lg border border-mit-border bg-white hover:bg-mit-violet-50 text-mit-ink text-xs font-semibold px-3 py-1.5 transition-colors"
              >
                {meta.label} Shell →
              </Link>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}

export default CaseStudiesEntry;
