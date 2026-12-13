import {
  ArrowRight,
  BookOpenCheck,
  Briefcase,
  GraduationCap,
  ShieldCheck,
  UserPlus,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import BrandLockup from '../../components/common/BrandLockup';
import {
  CASE_STUDY_COHORTS_PREVIEW,
  ROLE_IDS,
  ROLE_META,
  ROLE_NAVIGATION,
} from '../../config/navigationConfig';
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
        <div className="max-w-7xl mx-auto px-3 sm:px-6 min-h-16 py-2.5 flex items-center justify-between gap-2 sm:gap-3">
          <BrandLockup variant="light" showSubtitle to="/" />
          <div className="flex items-center gap-2 shrink-0">
            <Link
              to="/case-studies"
              className="inline-flex items-center gap-1.5 rounded-lg border border-mit-violet-100 bg-mit-violet-50 hover:bg-mit-violet-100 text-mit-purple-800 text-xs sm:text-sm font-semibold px-2.5 sm:px-3.5 py-1.5 sm:py-2 transition-colors whitespace-nowrap"
            >
              <BookOpenCheck className="w-4 h-4 shrink-0" />
              <span className="hidden sm:inline">Longitudinal</span> Case Studies
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-7xl w-full mx-auto px-4 sm:px-6 py-7 sm:py-10 flex-1 space-y-8">
        {/* Hero Banner */}
        <section className="mit-card p-6 sm:p-8 bg-white">
          <div className="max-w-3xl space-y-3">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-mit-purple-800 bg-mit-violet-50 border border-mit-violet-100 rounded-full px-3 py-1">
              MIT-ADT University · Pune
            </div>

            <div className="space-y-0.5">
              <div className="text-sm sm:text-base font-extrabold tracking-wide text-mit-violet-600">
                STUDENTPULSE
              </div>
              <div className="text-xs sm:text-sm font-semibold text-mit-slate">
                Measuring Growth. Enabling Excellence.
              </div>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-mit-ink tracking-tight leading-snug pt-1">
              Measure Competencies. Develop Skills.{' '}
              <span className="text-mit-violet-600">Track Growth.</span>
            </h1>

            <p className="text-sm sm:text-base text-mit-slate leading-relaxed">
              STUDENTPULSE is an integrated student competency assessment and skills development ecosystem designed to assess competencies, identify skill gaps, recommend development pathways and track student growth throughout their academic journey.
            </p>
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

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {ROLE_CARD_CONFIG.map((card) => {
              const meta = ROLE_META[card.id];
              const navItems = ROLE_NAVIGATION[card.id] || [];
              const IconComponent = card.icon;

              return (
                <article
                  key={card.id}
                  className={`rounded-2xl border p-5 flex flex-col justify-between shadow-xs bg-white ${card.surfaceTint}`}
                >
                  <div className="space-y-3.5">
                    <div className="flex items-start justify-between gap-2">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${card.iconBox}`}>
                        <IconComponent className="w-5 h-5" />
                      </div>
                      <span className={`text-[10px] font-semibold border rounded-full px-2 py-0.5 ${meta.badgeClass}`}>
                        {meta.portalTitle}
                      </span>
                    </div>

                    <div>
                      <h3 className="text-base font-bold text-mit-ink">{meta.label}</h3>
                      <p className="text-xs sm:text-sm text-mit-slate mt-2 leading-relaxed">{meta.description}</p>
                    </div>

                    <div className="bg-white/90 rounded-xl border border-mit-border p-3">
                      <div className="text-[11px] font-semibold uppercase tracking-wider text-mit-muted mb-1.5">
                        Portal Modules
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

            {/* Fourth Card: New Student Registration */}
            <article className="rounded-2xl border p-5 flex flex-col justify-between shadow-xs bg-amber-50/45 border-amber-200">
              <div className="space-y-3.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-amber-100 text-amber-800">
                    <UserPlus className="w-5 h-5" />
                  </div>
                  <span className="text-[10px] font-semibold border rounded-full px-2 py-0.5 bg-amber-50 text-amber-800 border-amber-200">
                    Freshers Onboarding
                  </span>
                </div>

                <div>
                  <h3 className="text-base font-bold text-mit-ink">New Student Registration</h3>
                  <p className="text-xs sm:text-sm text-mit-slate mt-2 leading-relaxed">
                    Register as a new fresher with basic details and an optional Freshers Profile, then open the Student Dashboard immediately.
                  </p>
                </div>

                <div className="bg-white/90 rounded-xl border border-mit-border p-3">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-mit-muted mb-1.5">
                    Onboarding Flow
                  </div>
                  <ul className="space-y-1 text-xs text-mit-slate">
                    <li className="flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-600/70 shrink-0" />
                      <span>Basic Name &amp; Contact</span>
                    </li>
                    <li className="flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-600/70 shrink-0" />
                      <span>Optional Freshers Profile</span>
                    </li>
                    <li className="flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-600/70 shrink-0" />
                      <span>Optional Document Uploads</span>
                    </li>
                    <li className="flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-600/70 shrink-0" />
                      <span>Direct Student Dashboard</span>
                    </li>
                  </ul>
                </div>
              </div>

              <Link
                to="/register"
                className="mt-5 w-full inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors bg-amber-600 hover:bg-amber-700 text-white"
              >
                <span>Register as New Student</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </article>
          </div>
        </section>

        {/* Longitudinal Case Studies Entry Section */}
        <section aria-labelledby="case-studies-entry-heading" className="mit-card p-6">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
            <div className="space-y-2 max-w-2xl">
              <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-mit-purple-800 bg-mit-violet-50 border border-mit-violet-100 rounded-full px-2.5 py-0.5">
                4-Year Historical Journey Showcase
              </div>
              <h2 id="case-studies-entry-heading" className="text-lg font-bold text-mit-ink">
                Longitudinal Student Case Studies (Semesters I–VIII)
              </h2>
              <p className="text-sm text-mit-slate leading-relaxed">
                Inspect how individual student competencies, skill gaps, trainings, projects, and career alignment evolve across four academic years for five illustrative cohorts across four Schools.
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
                Open Case Studies
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-white border-t border-mit-border py-4 px-4 sm:px-6 text-xs text-mit-muted">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <span>MIT-ADT University · Rajbaug Campus, Loni Kalbhor, Pune</span>
          <span>STUDENTPULSE · Measuring Growth. Enabling Excellence.</span>
        </div>
      </footer>
    </div>
  );
}

export default RolePortalLanding;
