import {
  AlertTriangle,
  ArrowRight,
  Building2,
  ClipboardCheck,
  SlidersHorizontal,
  TrendingUp,
  Users,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import AdminContextBar from '../../components/admin/AdminContextBar';
import {
  InstitutionalTrendChart,
  ProficiencyDonutChart,
  SchoolComparisonBarChart,
} from '../../components/charts/AdminCharts';
import { useEcosystem } from '../../context/EcosystemContext';
import { getCompetencyLevel } from '../../utils/competencyEngine';

const ROMAN_SEM = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];

function AdminDashboard() {
  const { adminSemesterNumber, institutionalSummary, competencyConfig } = useEcosystem();

  const meanLevel = getCompetencyLevel(
    institutionalSummary.avgOverallScore,
    competencyConfig
  );

  return (
    <div className="space-y-5">
      <AdminContextBar
        title="University Administration Overview"
        subtitle="Institutional competency aggregates computed live from the illustrative longitudinal student records and configurable framework rules."
      />

      {/* 4 Institutional KPI Cards */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="mit-card p-4">
          <div className="flex items-center justify-between text-xs text-mit-muted">
            <span>Detailed Demo Records</span>
            <Users className="w-4 h-4 text-blue-700" />
          </div>
          <div className="mt-1.5 text-2xl font-bold text-mit-ink mit-tabular">
            {institutionalSummary.totalDetailedStudents}
          </div>
          <div className="mt-1 text-[11px] text-mit-slate">
            Longitudinal cohorts (8 sems each)
          </div>
        </div>

        <div className="mit-card p-4">
          <div className="flex items-center justify-between text-xs text-mit-muted">
            <span>Configured Schools</span>
            <Building2 className="w-4 h-4 text-mit-violet-600" />
          </div>
          <div className="mt-1.5 text-2xl font-bold text-mit-ink mit-tabular">
            {institutionalSummary.configuredSchoolsCount}
          </div>
          <div className="mt-1 text-[11px] text-mit-slate">
            All {institutionalSummary.configuredSchoolsCount} analytics Schools covered
          </div>
        </div>

        <div className="mit-card p-4">
          <div className="flex items-center justify-between text-xs text-mit-muted">
            <span>Mean Score (Sem {ROMAN_SEM[adminSemesterNumber]})</span>
            <TrendingUp className="w-4 h-4 text-emerald-700" />
          </div>
          <div className="mt-1.5 flex items-baseline gap-1.5">
            <span className="text-2xl font-bold text-mit-ink mit-tabular">
              {institutionalSummary.avgOverallScore}
            </span>
            <span className="text-xs text-mit-muted">/ 100</span>
          </div>
          <span className={`mt-1 inline-block text-[10px] font-semibold border rounded-full px-2 py-0.2 ${meanLevel.badgeClass}`}>
            {meanLevel.label}
          </span>
        </div>

        <div className="mit-card p-4">
          <div className="flex items-center justify-between text-xs text-mit-muted">
            <span>Assessment Coverage</span>
            <ClipboardCheck className="w-4 h-4 text-amber-700" />
          </div>
          <div className="mt-1.5 text-2xl font-bold text-mit-ink mit-tabular">
            100%
          </div>
          <div className="mt-1 text-[11px] text-mit-slate">
            {institutionalSummary.totalDetailedStudents}/{institutionalSummary.totalDetailedStudents} illustrative records at Sem {ROMAN_SEM[adminSemesterNumber]}
          </div>
        </div>
      </section>

      {/* School Comparison Chart + 6-School Overview List */}
      <section className="grid lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 min-w-0 mit-card p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-mit-ink">
                School-wise Competency Comparison (Sem {ROMAN_SEM[adminSemesterNumber]})
              </h2>
              <p className="text-xs text-mit-muted">
                Illustrative cohort averages across the {institutionalSummary.configuredSchoolsCount} analytics Schools
              </p>
            </div>
            <Link
              to="/admin/schools"
              className="text-xs font-semibold text-blue-700 hover:underline"
            >
              All {institutionalSummary.configuredSchoolsCount} Schools →
            </Link>
          </div>
          <SchoolComparisonBarChart
            schoolSummaries={institutionalSummary.schoolSummaries}
            height={255}
          />
        </div>

        <div className="lg:col-span-5 min-w-0 mit-card p-5 space-y-3">
          <h2 className="text-base font-bold text-mit-ink">Four-School Analytics Status</h2>
          <div className="space-y-2">
            {institutionalSummary.schoolSummaries.map((school) => (
              <div
                key={school.id}
                className="rounded-xl border border-mit-border bg-mit-canvas/45 px-3 py-2 flex items-center justify-between gap-2 text-xs"
              >
                <div className="min-w-0">
                  <div className="font-semibold text-mit-ink truncate">{school.name}</div>
                  <div className="text-[11px] text-mit-muted">
                    {school.detailedRecordCount > 0
                      ? `${school.detailedRecordCount} detailed demo record · Readiness ${school.avgReadiness}%`
                      : 'Configured School · 0 detailed demo records'}
                  </div>
                </div>
                <span
                  className={`shrink-0 font-bold mit-tabular rounded-full px-2.5 py-0.5 border text-[11px] ${
                    school.avgScore !== null
                      ? 'bg-blue-50 text-blue-800 border-blue-200'
                      : 'bg-slate-100 text-slate-600 border-slate-200'
                  }`}
                >
                  {school.avgScore !== null ? `${school.avgScore}/100` : 'No Record'}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Distribution Donut + Semester Trend Line */}
      <section className="grid lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5 min-w-0 mit-card p-5 space-y-2">
          <h2 className="text-base font-bold text-mit-ink">
            Competency Level Distribution (Sem {ROMAN_SEM[adminSemesterNumber]})
          </h2>
          <p className="text-xs text-mit-muted">
            Recomputes automatically when proficiency thresholds change
          </p>
          <ProficiencyDonutChart
            proficiencyDistribution={institutionalSummary.proficiencyDistribution}
            height={235}
          />
        </div>

        <div className="lg:col-span-7 min-w-0 mit-card p-5 space-y-2">
          <h2 className="text-base font-bold text-mit-ink">
            Semester-wise Institutional Development Trend (Sem I – {ROMAN_SEM[adminSemesterNumber]})
          </h2>
          <p className="text-xs text-mit-muted">
            Illustrative mean competency and readiness progression across cohorts
          </p>
          <InstitutionalTrendChart
            semesterTrends={institutionalSummary.semesterTrends}
            height={235}
          />
        </div>
      </section>

      {/* Common Skill Gaps + Training Requirements + Quick Links */}
      <section className="grid lg:grid-cols-12 gap-5">
        <div className="lg:col-span-6 min-w-0 mit-card p-5 space-y-3">
          <h2 className="text-base font-bold text-mit-ink flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-rose-700" />
            Most Common Institutional Skill Gaps (Sem {ROMAN_SEM[adminSemesterNumber]})
          </h2>
          {institutionalSummary.commonSkillGaps.length > 0 ? (
            <div className="space-y-2">
              {institutionalSummary.commonSkillGaps.map((gap) => (
                <div
                  key={gap.dimensionId}
                  className="rounded-xl border border-rose-200/80 bg-rose-50/40 px-3.5 py-2.5 flex items-center justify-between text-xs"
                >
                  <div>
                    <div className="font-semibold text-mit-ink">{gap.name}</div>
                    <div className="text-mit-muted">
                      {gap.studentsWithGap} of {institutionalSummary.totalDetailedStudents} demo cohorts below target (Avg score {gap.avgScore})
                    </div>
                  </div>
                  <span className="font-bold text-rose-700 mit-tabular">-{gap.avgGap} avg gap</span>
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-3.5 text-xs text-emerald-900">
              All illustrative cohorts meet or exceed configured benchmarks at Sem {ROMAN_SEM[adminSemesterNumber]}.
            </div>
          )}
        </div>

        <div className="lg:col-span-6 min-w-0 mit-card p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-bold text-mit-ink">
              Training &amp; Intervention Requirements
            </h2>
            <Link
              to="/admin/framework"
              className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:underline"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              Edit Framework
            </Link>
          </div>

          {institutionalSummary.interventionDemand.length > 0 ? (
            <div className="space-y-2">
              {institutionalSummary.interventionDemand.slice(0, 4).map((item) => (
                <div
                  key={item.id}
                  className="rounded-xl border border-mit-border bg-white px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs"
                >
                  <div>
                    <div className="font-semibold text-mit-ink">{item.title}</div>
                    <div className="text-mit-muted">
                      {item.format} · {item.duration}
                    </div>
                  </div>
                  <span className="shrink-0 font-semibold text-blue-800 bg-blue-50 border border-blue-200 rounded-full px-2.5 py-0.5">
                    {item.affectedDemoStudents} cohort(s)
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-mit-muted">
              No active gap-triggered intervention demand at Sem {ROMAN_SEM[adminSemesterNumber]}. Switch to an earlier semester (e.g., Sem II) to inspect remediation demand.
            </p>
          )}

          <div className="pt-2 border-t border-mit-border flex flex-wrap gap-2">
            <Link
              to="/admin/students"
              className="inline-flex items-center gap-1 text-xs font-semibold text-mit-ink bg-mit-canvas hover:bg-blue-50 border border-mit-border rounded-lg px-3 py-1.5"
            >
              Student Directory <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <Link
              to="/admin/analytics"
              className="inline-flex items-center gap-1 text-xs font-semibold text-mit-ink bg-mit-canvas hover:bg-blue-50 border border-mit-border rounded-lg px-3 py-1.5"
            >
              Institutional Reports <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

export default AdminDashboard;
