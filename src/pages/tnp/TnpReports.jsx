import { useState } from 'react';
import { Download, Printer } from 'lucide-react';
import TnpContextBar from '../../components/tnp/TnpContextBar';
import { useEcosystem } from '../../context/EcosystemContext';

const ROMAN_SEM = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];

const REPORT_TABS = [
  { id: 'school', label: 'School Competency' },
  { id: 'training', label: 'Training Requirements' },
  { id: 'readiness', label: 'Internship & Readiness' },
  { id: 'pathways', label: 'Student Development & Pathways' },
];

function TnpReports() {
  const { schools, tnpSemesterNumber, tnpSummary } = useEcosystem();
  const [activeTab, setActiveTab] = useState('school');
  const [schoolFilter, setSchoolFilter] = useState('ALL');

  const filteredSnapshots = tnpSummary.snapshots.filter(
    (s) => schoolFilter === 'ALL' || s.studentInfo.schoolId === schoolFilter
  );

  const filteredSchools = tnpSummary.schoolSummaries.filter(
    (s) => schoolFilter === 'ALL' || s.id === schoolFilter
  );

  const handleExportCsv = () => {
    let header = [];
    let rows = [];

    if (activeTab === 'school') {
      header = ['School Code', 'School Name', 'Demo Records', 'Avg Competency', 'Avg Readiness %'];
      rows = filteredSchools.map((s) => [
        s.code,
        s.name,
        s.detailedRecordCount,
        s.avgScore ?? 'N/A',
        s.avgReadiness ?? 'N/A',
      ]);
    } else if (activeTab === 'training') {
      header = ['Program Title (Demo)', 'Target Schools', 'Duration', 'Enrolled', 'Completed'];
      rows = tnpSummary.programParticipation.map((p) => [
        p.title,
        p.targetSchools.join('/'),
        p.duration,
        p.enrolledCount,
        p.completedCount,
      ]);
    } else {
      header = [
        'Student (Demo)',
        'School',
        'Semester',
        'Overall Score',
        'Readiness % (Illustrative)',
        'Tier',
        'Pathway Update',
      ];
      rows = filteredSnapshots.map((s) => [
        s.studentInfo.name,
        s.studentInfo.schoolName,
        s.semesterCode,
        s.overallScore,
        s.readiness.score,
        s.readiness.tierLabel,
        s.pathwayUpdate,
      ]);
    }

    const csv = [header, ...rows]
      .map((r) => r.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
      .join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `mit-adt-elevate-tnp-${activeTab}-sem-${tnpSemesterNumber}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      <div className="print:hidden">
        <TnpContextBar
          title="T&P Reports & Illustrative Exports"
          subtitle="Generate filtered School competency, training requirement, internship readiness, and career pathway summaries."
        />
      </div>

      {/* Controls */}
      <section className="mit-card p-4 space-y-3 print:hidden">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5">
            {REPORT_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`rounded-xl px-3 py-1.5 text-xs font-semibold border transition-colors cursor-pointer ${
                  activeTab === tab.id
                    ? 'bg-emerald-700 text-white border-emerald-700'
                    : 'bg-white text-mit-slate border-mit-border hover:bg-emerald-50'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={schoolFilter}
              onChange={(e) => setSchoolFilter(e.target.value)}
              aria-label="Filter report by School"
              className="rounded-xl border border-mit-border bg-white px-3 py-1.5 text-xs font-medium text-mit-ink"
            >
              <option value="ALL">All Six Schools</option>
              {schools.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.code})
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-1.5 rounded-xl border border-mit-border bg-white hover:bg-slate-50 text-mit-ink text-xs font-semibold px-3 py-1.5 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Export CSV (Demo)
            </button>

            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold px-3 py-1.5 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              Print Report
            </button>
          </div>
        </div>
      </section>

      {/* Active Report Table */}
      <section className="mit-card p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-bold text-mit-ink">
            {REPORT_TABS.find((t) => t.id === activeTab)?.label} Report — Sem {ROMAN_SEM[tnpSemesterNumber]} (Illustrative)
          </h2>
          <span className="text-xs text-mit-muted">All metrics are illustrative prototype data</span>
        </div>

        <div className="overflow-x-auto">
          {activeTab === 'school' && (
            <table className="w-full text-left text-xs sm:text-sm border-collapse">
              <thead>
                <tr className="border-b border-mit-border text-mit-muted">
                  <th className="py-2 pr-4 font-semibold">School</th>
                  <th className="py-2 px-3 font-semibold">Demo Records</th>
                  <th className="py-2 px-3 font-semibold">Avg Competency</th>
                  <th className="py-2 pl-3 font-semibold">Avg Readiness (Illustrative)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-mit-border">
                {filteredSchools.map((s) => (
                  <tr key={s.id}>
                    <td className="py-2.5 pr-4 font-semibold text-mit-ink">{s.name}</td>
                    <td className="py-2.5 px-3 mit-tabular">{s.detailedRecordCount}</td>
                    <td className="py-2.5 px-3 mit-tabular">
                      {s.avgScore !== null ? `${s.avgScore} / 100` : 'No Demo Record'}
                    </td>
                    <td className="py-2.5 pl-3 mit-tabular">
                      {s.avgReadiness !== null ? `${s.avgReadiness}%` : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {activeTab === 'training' && (
            <table className="w-full text-left text-xs sm:text-sm border-collapse">
              <thead>
                <tr className="border-b border-mit-border text-mit-muted">
                  <th className="py-2 pr-4 font-semibold">Training Program (Demo)</th>
                  <th className="py-2 px-3 font-semibold">Schools</th>
                  <th className="py-2 px-3 font-semibold">Enrolled</th>
                  <th className="py-2 pl-3 font-semibold">Completed</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-mit-border">
                {tnpSummary.programParticipation.map((p) => (
                  <tr key={p.id}>
                    <td className="py-2.5 pr-4 font-semibold text-mit-ink">{p.title}</td>
                    <td className="py-2.5 px-3 text-mit-slate">{p.targetSchools.join(', ')}</td>
                    <td className="py-2.5 px-3 mit-tabular">{p.enrolledCount}</td>
                    <td className="py-2.5 pl-3 mit-tabular font-semibold text-emerald-800">
                      {p.completedCount}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {(activeTab === 'readiness' || activeTab === 'pathways') && (
            <table className="w-full text-left text-xs sm:text-sm border-collapse">
              <thead>
                <tr className="border-b border-mit-border text-mit-muted">
                  <th className="py-2 pr-4 font-semibold">Student (Demo)</th>
                  <th className="py-2 px-3 font-semibold">School</th>
                  <th className="py-2 px-3 font-semibold">Score / Readiness</th>
                  <th className="py-2 pl-3 font-semibold">
                    {activeTab === 'readiness' ? 'Readiness Tier' : 'Development Pathway Update'}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-mit-border">
                {filteredSnapshots.map((s) => (
                  <tr key={s.studentInfo.enrollmentNo}>
                    <td className="py-2.5 pr-4 font-semibold text-mit-ink">{s.studentInfo.name}</td>
                    <td className="py-2.5 px-3 text-mit-slate">{s.studentInfo.schoolName}</td>
                    <td className="py-2.5 px-3 mit-tabular font-semibold">
                      {s.overallScore}/100 · {s.readiness.score}%
                    </td>
                    <td className="py-2.5 pl-3 text-xs text-mit-slate">
                      {activeTab === 'readiness' ? s.readiness.tierLabel : s.pathwayUpdate}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </section>
    </div>
  );
}

export default TnpReports;
