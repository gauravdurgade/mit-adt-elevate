import {
  AlertTriangle,
  ArrowRight,
  Briefcase,
  GraduationCap,
  Target,
  Users,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import {
  InstitutionalTrendChart,
  SchoolComparisonBarChart,
} from '../../components/charts/AdminCharts';
import TnpContextBar from '../../components/tnp/TnpContextBar';
import { useEcosystem } from '../../context/EcosystemContext';

const ROMAN_SEM = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];
const TIER_COLORS = ['#059669', '#D97706', '#E11D48'];

function TnpDashboard() {
  const { tnpSemesterNumber, tnpSummary } = useEcosystem();

  const nonZeroTiers = tnpSummary.readinessTiers.filter((t) => t.count > 0);
  const donutData = nonZeroTiers.length > 0 ? nonZeroTiers : tnpSummary.readinessTiers;

  return (
    <div className="space-y-5">
      <TnpContextBar
        title="Training & Placement Readiness Overview"
        subtitle="Cross-School employability analytics, skill-gap priorities, and training participation derived from shared illustrative student snapshots."
      />

      {/* Explicit Illustrative Indicator Disclaimer */}
      <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 px-4 py-3 text-xs text-emerald-950">
        <strong>Illustrative Readiness Notice:</strong> Readiness percentages and tiers are calculated from configurable demo weights in <code className="bg-emerald-100 px-1 rounded">competencyEngine.js</code> and do not represent official placement probabilities or guaranteed employment outcomes.
      </div>

      {/* 4 T&P KPI Cards */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="mit-card p-4">
          <div className="flex items-center justify-between text-xs text-mit-muted">
            <span>Detailed Demo Records</span>
            <Users className="w-4 h-4 text-emerald-700" />
          </div>
          <div className="mt-1.5 text-2xl font-bold text-mit-ink mit-tabular">
            {tnpSummary.totalDetailedStudents}
          </div>
          <div className="mt-1 text-[11px] text-mit-slate">
            Across {tnpSummary.configuredSchoolsCount} configured Schools
          </div>
        </div>

        <div className="mit-card p-4">
          <div className="flex items-center justify-between text-xs text-mit-muted">
            <span>Placement-Ready Tier</span>
            <Target className="w-4 h-4 text-emerald-700" />
          </div>
          <div className="mt-1.5 text-2xl font-bold text-mit-ink mit-tabular">
            {tnpSummary.placementReadyCount} / {tnpSummary.totalDetailedStudents}
          </div>
          <div className="mt-1 text-[11px] text-emerald-800 font-medium">
            Illustrative estimate at Sem {ROMAN_SEM[tnpSemesterNumber]}
          </div>
        </div>

        <div className="mit-card p-4">
          <div className="flex items-center justify-between text-xs text-mit-muted">
            <span>Requiring Training</span>
            <AlertTriangle className="w-4 h-4 text-amber-700" />
          </div>
          <div className="mt-1.5 text-2xl font-bold text-mit-ink mit-tabular">
            {tnpSummary.studentsNeedingTrainingCount}
          </div>
          <div className="mt-1 text-[11px] text-mit-slate">
            Internship-ready est.: {tnpSummary.internshipReadyCount}
          </div>
        </div>

        <div className="mit-card p-4">
          <div className="flex items-center justify-between text-xs text-mit-muted">
            <span>Training Enrollments</span>
            <GraduationCap className="w-4 h-4 text-mit-violet-600" />
          </div>
          <div className="mt-1.5 text-2xl font-bold text-mit-ink mit-tabular">
            {tnpSummary.totalProgramEnrollments}
          </div>
          <div className="mt-1 text-[11px] text-mit-slate">
            {tnpSummary.totalProgramCompletions} completed (Demo)
          </div>
        </div>
      </section>

      {/* Readiness Distribution + School Comparison */}
      <section className="grid lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5 min-w-0 mit-card p-5 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-mit-ink">
                Illustrative Readiness Distribution
              </h2>
              <p className="text-xs text-mit-muted">Sem {ROMAN_SEM[tnpSemesterNumber]} snapshot</p>
            </div>
            <Link
              to="/tnp/readiness"
              className="text-xs font-semibold text-emerald-700 hover:underline"
            >
              Details →
            </Link>
          </div>

          <div style={{ width: '100%', height: 235 }}>
            <ResponsiveContainer>
              <PieChart>
                <Pie
                  data={donutData}
                  dataKey="count"
                  nameKey="name"
                  cx="50%"
                  cy="48%"
                  innerRadius={52}
                  outerRadius={78}
                  paddingAngle={3}
                >
                  {donutData.map((entry) => {
                    const idx = tnpSummary.readinessTiers.findIndex((t) => t.id === entry.id);
                    return <Cell key={entry.id} fill={TIER_COLORS[idx % TIER_COLORS.length]} />;
                  })}
                </Pie>
                <Tooltip
                  formatter={(val, name) => [`${val} demo student(s)`, name]}
                  contentStyle={{
                    borderRadius: '0.75rem',
                    border: '1px solid #E5E7EB',
                    fontSize: '12px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-7 min-w-0 mit-card p-5 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-mit-ink">
                Students &amp; Readiness by School (Sem {ROMAN_SEM[tnpSemesterNumber]})
              </h2>
              <p className="text-xs text-mit-muted">
                Competency vs. Readiness across active demo cohorts
              </p>
            </div>
            <Link
              to="/tnp/students"
              className="text-xs font-semibold text-emerald-700 hover:underline"
            >
              Student Directory →
            </Link>
          </div>
          <SchoolComparisonBarChart
            schoolSummaries={tnpSummary.schoolSummaries}
            height={235}
          />
        </div>
      </section>

      {/* Career Development Trend + Employability Skill Gaps */}
      <section className="grid lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 min-w-0 mit-card p-5 space-y-2">
          <h2 className="text-base font-bold text-mit-ink">
            Career Development Progress (Sem I – {ROMAN_SEM[tnpSemesterNumber]})
          </h2>
          <p className="text-xs text-mit-muted">
            Illustrative mean competency &amp; readiness trajectory
          </p>
          <InstitutionalTrendChart
            semesterTrends={tnpSummary.semesterTrends}
            height={235}
          />
        </div>

        <div className="lg:col-span-5 min-w-0 mit-card p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-bold text-mit-ink">
              Top Employability Skill Gaps
            </h2>
            <Link
              to="/tnp/analytics"
              className="text-xs font-semibold text-emerald-700 hover:underline"
            >
              Needs Analysis →
            </Link>
          </div>

          {tnpSummary.commonSkillGaps.length > 0 ? (
            <div className="space-y-2">
              {tnpSummary.commonSkillGaps.slice(0, 4).map((gap) => (
                <div
                  key={gap.dimensionId}
                  className="rounded-xl border border-rose-200/80 bg-rose-50/40 px-3 py-2 flex items-center justify-between text-xs"
                >
                  <div>
                    <div className="font-semibold text-mit-ink">{gap.name}</div>
                    <div className="text-mit-muted">
                      {gap.studentsWithGap} cohort(s) below target · Avg {gap.avgScore}
                    </div>
                  </div>
                  <span className="font-bold text-rose-700 mit-tabular">-{gap.avgGap} pts</span>
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-3 text-xs text-emerald-900">
              All illustrative cohorts meet target benchmarks at Sem {ROMAN_SEM[tnpSemesterNumber]}.
            </div>
          )}

          <div className="pt-2 border-t border-mit-border flex flex-wrap gap-2">
            <Link
              to="/tnp/training"
              className="inline-flex items-center gap-1 text-xs font-semibold text-mit-ink bg-mit-canvas hover:bg-emerald-50 border border-mit-border rounded-lg px-3 py-1.5"
            >
              <GraduationCap className="w-3.5 h-3.5 text-emerald-700" />
              Manage Trainings <ArrowRight className="w-3 h-3" />
            </Link>
            <Link
              to="/tnp/opportunities"
              className="inline-flex items-center gap-1 text-xs font-semibold text-mit-ink bg-mit-canvas hover:bg-emerald-50 border border-mit-border rounded-lg px-3 py-1.5"
            >
              <Briefcase className="w-3.5 h-3.5 text-emerald-700" />
              Opportunity Match <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
        </div>
      </section>

      {/* Training Participation & 6-School Coverage */}
      <section className="mit-card p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-bold text-mit-ink">
            Training Program Participation Summary (Demo)
          </h2>
          <Link
            to="/tnp/training"
            className="text-xs font-semibold text-emerald-700 hover:underline"
          >
            Open Training Catalog →
          </Link>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {tnpSummary.programParticipation.slice(0, 6).map((prog) => (
            <div
              key={prog.id}
              className="rounded-xl border border-mit-border bg-mit-canvas/40 p-3 space-y-1 text-xs"
            >
              <div className="font-bold text-mit-ink">{prog.title}</div>
              <div className="text-mit-muted">{prog.schedule}</div>
              <div className="pt-1 flex items-center justify-between">
                <span className="font-semibold text-emerald-800">
                  {prog.enrolledCount} enrolled ({prog.completedCount} completed)
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

export default TnpDashboard;
