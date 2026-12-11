import { Download, Printer } from 'lucide-react';
import AdminContextBar from '../../components/admin/AdminContextBar';
import {
  InstitutionalTrendChart,
  ProficiencyDonutChart,
  SchoolComparisonBarChart,
} from '../../components/charts/AdminCharts';
import { useEcosystem } from '../../context/EcosystemContext';

const ROMAN_SEM = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];

function InstitutionalAnalytics() {
  const { adminSemesterNumber, institutionalSummary } = useEcosystem();

  const handleExportCsv = () => {
    const header = [
      'Student (Illustrative)',
      'Enrollment ID',
      'School',
      'Semester',
      'Overall Score',
      'Level',
      'Readiness %',
      'SGPA',
      'CGPA',
    ];
    const rows = institutionalSummary.snapshots.map((s) => [
      s.studentInfo.name,
      s.studentInfo.enrollmentNo,
      s.studentInfo.schoolName,
      s.semesterCode,
      s.overallScore,
      s.overallLevel.shortLabel,
      s.readiness.score,
      s.sgpa,
      s.cgpa,
    ]);
    const csv = [header, ...rows]
      .map((r) => r.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
      .join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `mit-adt-elevate-illustrative-report-sem-${adminSemesterNumber}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      <div className="print:hidden">
        <AdminContextBar
          title="Institutional Analytics & Illustrative Reports"
          subtitle="Cross-School competency comparisons, dimension averages, skill-gap demand, and exportable demo summaries."
        />
      </div>

      {/* Report Export Actions */}
      <section className="mit-card p-4 flex flex-wrap items-center justify-between gap-3 print:hidden">
        <div className="text-xs sm:text-sm text-mit-slate">
          Report Scope: <strong>Sem I – Sem {ROMAN_SEM[adminSemesterNumber]}</strong> ·{' '}
          <strong>{institutionalSummary.totalDetailedStudents} Illustrative Cohorts</strong> across{' '}
          <strong>{institutionalSummary.configuredSchoolsCount} Configured Schools</strong>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 rounded-xl border border-mit-border bg-white hover:bg-slate-50 text-mit-ink text-xs font-semibold px-3.5 py-2 transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Export Illustrative CSV
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold px-3.5 py-2 transition-colors cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            Print Report
          </button>
        </div>
      </section>

      {/* Charts */}
      <section className="grid lg:grid-cols-12 gap-5">
        <div className="lg:col-span-6 min-w-0 mit-card p-5 space-y-2">
          <h2 className="text-base font-bold text-mit-ink">
            School-wise Competency vs. Readiness (Sem {ROMAN_SEM[adminSemesterNumber]})
          </h2>
          <SchoolComparisonBarChart
            schoolSummaries={institutionalSummary.schoolSummaries}
            height={250}
          />
        </div>

        <div className="lg:col-span-6 min-w-0 mit-card p-5 space-y-2">
          <h2 className="text-base font-bold text-mit-ink">
            Semester-on-Semester Cohort Trajectory
          </h2>
          <InstitutionalTrendChart
            semesterTrends={institutionalSummary.semesterTrends}
            height={250}
          />
        </div>
      </section>

      {/* Dimension Averages + Proficiency Distribution */}
      <section className="grid lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 min-w-0 mit-card p-5 space-y-3">
          <h2 className="text-base font-bold text-mit-ink">
            Dimension Averages &amp; Skill-Gap Counts (Sem {ROMAN_SEM[adminSemesterNumber]})
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm border-collapse">
              <thead>
                <tr className="border-b border-mit-border text-mit-muted">
                  <th className="py-2 pr-4 font-semibold">Dimension</th>
                  <th className="py-2 px-3 font-semibold">Cohort Mean</th>
                  <th className="py-2 px-3 font-semibold">Mean Gap</th>
                  <th className="py-2 pl-3 font-semibold">Cohorts Below Target</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-mit-border">
                {institutionalSummary.dimensionSummary.map((dim) => (
                  <tr key={dim.dimensionId}>
                    <td className="py-2.5 pr-4 font-semibold text-mit-ink">{dim.name}</td>
                    <td className="py-2.5 px-3 mit-tabular font-bold text-mit-ink">
                      {dim.avgScore} / 100
                    </td>
                    <td className="py-2.5 px-3 mit-tabular text-rose-700 font-semibold">
                      {dim.avgGap > 0 ? `-${dim.avgGap}` : '0'}
                    </td>
                    <td className="py-2.5 pl-3 mit-tabular text-mit-slate">
                      {dim.studentsWithGap} / {institutionalSummary.totalDetailedStudents}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="lg:col-span-5 min-w-0 mit-card p-5 space-y-2">
          <h2 className="text-base font-bold text-mit-ink">Proficiency Level Distribution</h2>
          <ProficiencyDonutChart
            proficiencyDistribution={institutionalSummary.proficiencyDistribution}
            height={230}
          />
        </div>
      </section>
    </div>
  );
}

export default InstitutionalAnalytics;
