import {
  ArrowRight,
  BookOpenCheck,
  Briefcase,
  CheckCircle2,
  GraduationCap,
  ShieldCheck,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import BrandLockup from '../../components/common/BrandLockup';
import DemoDataBanner from '../../components/common/DemoDataBanner';
import { CASE_STUDY_COHORTS_PREVIEW, ROLE_IDS, ROLE_META, ROLE_NAVIGATION } from '../../config/navigationConfig';
import { useRoleAuth } from '../../context/RoleAuthContext';

const ROLE_CARD_CONFIG = [
  {
    id: ROLE_IDS.STUDENT,
    icon: GraduationCap,
    surfaceTint: 'bg-mit-violet-50/60 border-mit-violet-100',
    iconBox: 'bg-mit-violet-100 text-mit-purple-800',
    ctaLabel: 'Continue as Student',
  },
  {
    id: ROLE_IDS.ADMIN,
    icon: ShieldCheck,
    surfaceTint: 'bg-blue-50/60 border-blue-200',
    iconBox: 'bg-blue-100 text-blue-800',
    ctaLabel: 'Continue as Admin',
  },
  {
    id: ROLE_IDS.TNP,
    icon: Briefcase,
    surfaceTint: 'bg-emerald-50/60 border-emerald-200',
    iconBox: 'bg-emerald-100 text-emerald-800',
    ctaLabel: 'Continue as T&P',
  },
];

function RolePortalLanding() {
  const { selectRole } = useRoleAuth();
  const navigate = useNavigate();

  const handleEnterRole = (roleId) => {
    selectRole(roleId);
    navigate(ROLE_META[roleId].defaultRoute);
  };

  return (
    <div className="min-h-screen bg-mit-canvas flex flex-col">
      {/* Top University Header */}
      <header className="bg-white border-b border-mit-border sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-18 flex items-center justify-between gap-4">
          <BrandLockup variant="light" showSubtitle to="/" />
          <div className="flex items-center gap-2.5 shrink-0">
            <Link
              to="/case-studies"
              className="inline-flex items-center gap-1.5 rounded-lg border border-mit-violet-100 bg-mit-violet-50 hover:bg-mit-violet-100 text-mit-purple-800 text-xs sm:text-sm font-semibold px-3.5 py-2 transition-colors"
            >
              <BookOpenCheck className="w-4 h-4" />
              <span className="hidden sm:inline">Longitudinal</span> Case Studies
            </Link>
          </div>
        </div>
      </header>

      <DemoDataBanner />

      <main className="max-w-7xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-10 flex-1 space-y-8">
        {/* Hero Banner */}
        <section className="mit-card p-6 sm:p-8 bg-white">
          <div className="max-w-3xl space-y-3">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-mit-purple-800 bg-mit-violet-50 border border-mit-violet-100 rounded-full px-3 py-1">
              MIT-ADT University · Pune · Academic Ecosystem Prototype
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-mit-ink tracking-tight leading-snug">
              Discover Potential. Develop Skills.{' '}
              <span className="text-mit-violet-600">Elevate Futures.</span>
            </h1>
            <p className="text-sm sm:text-base text-mit-slate leading-relaxed">
              <strong>MIT-ADT ELEVATE</strong> is an integrated student competency assessment and development prototype. Select a role below to explore the portal architecture, or inspect our four-year longitudinal student case-study entry point.
            </p>
            <div className="pt-1 flex flex-wrap items-center gap-3 text-xs text-mit-muted">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-mit-violet-600" />
                Role-based dashboards (simulated demo access)
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-mit-violet-600" />
                Configurable competency framework pending mentor confirmation
              </span>
            </div>
          </div>
        </section>

        {/* Three Role Selection Cards */}
        <section aria-labelledby="role-selection-heading" className="space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <h2 id="role-selection-heading" className="text-lg font-bold text-mit-ink">
                Select Portal Experience
              </h2>
              <p className="text-xs sm:text-sm text-mit-slate">
                Each role opens an independent layout shell with tailored navigation and responsibilities.
              </p>
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-5">
            {ROLE_CARD_CONFIG.map((card) => {
              const meta = ROLE_META[card.id];
              const navItems = ROLE_NAVIGATION[card.id] || [];
              const IconComponent = card.icon;

              return (
                <article
                  key={card.id}
                  className={`rounded-2xl border p-6 flex flex-col justify-between shadow-xs bg-white ${card.surfaceTint}`}
                >
                  <div className="space-y-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${card.iconBox}`}>
                        <IconComponent className="w-5 h-5" />
                      </div>
                      <span className={`text-[11px] font-semibold border rounded-full px-2.5 py-0.5 ${meta.badgeClass}`}>
                        {meta.plannedPhase} Full Module
                      </span>
                    </div>

                    <div>
                      <h3 className="text-lg font-bold text-mit-ink">{meta.label}</h3>
                      <p className="text-xs font-medium text-mit-muted mt-0.5">{meta.portalTitle}</p>
                      <p className="text-sm text-mit-slate mt-2.5 leading-relaxed">{meta.description}</p>
                    </div>

                    <div className="bg-white/90 rounded-xl border border-mit-border p-3">
                      <div className="text-[11px] font-semibold uppercase tracking-wider text-mit-muted mb-2">
                        Sidebar Modules
                      </div>
                      <ul className="space-y-1 text-xs text-mit-slate">
                        {navItems.map((item) => (
                          <li key={item.path} className="flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-mit-purple-700/60 shrink-0" />
                            <span>{item.label}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleEnterRole(card.id)}
                    className={`mt-5 w-full inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors cursor-pointer ${meta.buttonClass}`}
                  >
                    <span>{card.ctaLabel}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </article>
              );
            })}
          </div>
        </section>

        {/* Longitudinal Case Studies Entry Section */}
        <section aria-labelledby="case-studies-entry-heading" className="mit-card p-6">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
            <div className="space-y-2 max-w-2xl">
              <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-mit-purple-800 bg-mit-violet-50 border border-mit-violet-100 rounded-full px-2.5 py-0.5">
                4-Year Historical Journey Showcase (Phase 5)
              </div>
              <h2 id="case-studies-entry-heading" className="text-lg font-bold text-mit-ink">
                Longitudinal Student Case Studies (Semesters I–VIII)
              </h2>
              <p className="text-sm text-mit-slate leading-relaxed">
                Inspect how individual student competencies, skill gaps, trainings, projects, and career readiness evolve across four academic years for four illustrative cohorts.
              </p>
              <div className="grid sm:grid-cols-2 gap-2 pt-2">
                {CASE_STUDY_COHORTS_PREVIEW.map((cohort) => (
                  <div
                    key={cohort.id}
                    className="rounded-lg border border-mit-border bg-mit-canvas/60 px-3 py-2 text-xs"
                  >
                    <div className="font-semibold text-mit-ink">{cohort.studentName}</div>
                    <div className="text-mit-muted">{cohort.school}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="shrink-0">
              <Link
                to="/case-studies"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-mit-violet-600 bg-mit-violet-50 hover:bg-mit-violet-600 text-mit-purple-800 hover:text-white text-sm font-semibold px-5 py-3 transition-colors"
              >
                <BookOpenCheck className="w-4 h-4" />
                Open Case Studies Entry
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-white border-t border-mit-border py-4 px-4 sm:px-6 text-xs text-mit-muted">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <span>MIT-ADT University · Rajbaug Campus, Loni Kalbhor, Pune</span>
          <span>MIT-ADT ELEVATE Prototype · Phase 2 Shell &amp; Navigation</span>
        </div>
      </footer>
    </div>
  );
}

export default RolePortalLanding;
