import { useState } from 'react';
import { AlertTriangle, BookOpen, Building2, TrendingUp } from 'lucide-react';
import { Link } from 'react-router-dom';
import AdminContextBar from '../../components/admin/AdminContextBar';
import { SemesterProgressChart } from '../../components/charts/CompetencyCharts';
import { useEcosystem } from '../../context/EcosystemContext';

const ROMAN_SEM = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];

function SchoolsManagement() {
  const { adminSemesterNumber, institutionalSummary } = useEcosystem();
  const [selectedSchoolId, setSelectedSchoolId] = useState('SOC');

  const selectedSchool =
    institutionalSummary.schoolSummaries.find((s) => s.id === selectedSchoolId) ||
    institutionalSummary.schoolSummaries[0];

  const primarySnapshot = selectedSchool?.snapshots?.[0] || null;

  return (
    <div className="space-y-5">
      <AdminContextBar
        title="Schools Management (Six Confirmed MIT-ADT Schools)"
        subtitle="Inspect demo student counts, competency averages, skill gaps, semester progression, and training catalog per School."
      />

      {/* 6 Confirmed Schools Selector Grid */}
      <section className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {institutionalSummary.schoolSummaries.map((school) => {
          const isSelected = school.id === selectedSchool.id;
          return (
            <button
              key={school.id}
              type="button"
              onClick={() => setSelectedSchoolId(school.id)}
              className={`text-left rounded-2xl border p-4 transition-colors cursor-pointer ${
                isSelected
                  ? 'bg-blue-50/70 border-blue-700 shadow-xs'
                  : 'bg-white border-mit-border hover:bg-slate-50'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-blue-800 bg-blue-100/80 rounded-md px-2 py-0.5">
                  {school.code}
                </span>
                <span className="text-[11px] font-semibold text-mit-muted">
                  {school.detailedRecordCount} demo record(s)
                </span>
              </div>
              <h2 className="text-sm font-bold text-mit-ink mt-2">{school.name}</h2>
              <div className="mt-2 flex items-center justify-between text-xs text-mit-slate">
                <span>
                  {school.avgScore !== null
                    ? `Avg Score: ${school.avgScore}/100`
                    : 'Framework Configured'}
                </span>
                {school.hasCaseStudy && (
                  <span className="text-[11px] font-semibold text-mit-purple-800">
                    Case Study Active
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </section>

      {/* Selected School Detail Panel */}
      <section className="mit-card p-6 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-mit-border">
          <div>
            <div className="flex items-center gap-2">
              <Building2 className="w-5 h-5 text-blue-700" />
              <h2 className="text-lg font-bold text-mit-ink">{selectedSchool.name}</h2>
              <span className="text-xs font-mono bg-slate-100 text-mit-muted rounded px-2 py-0.5">
                {selectedSchool.code}
              </span>
            </div>
            <p className="text-xs sm:text-sm text-mit-slate mt-1">
              Program Track: {selectedSchool.samplePrograms[0]}
            </p>
          </div>

          {selectedSchool.caseStudyStudentId && (
            <Link
              to={`/case-studies/${selectedSchool.caseStudyStudentId}?sem=${adminSemesterNumber}`}
              className="rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold px-3.5 py-2 transition-colors"
            >
              Open Longitudinal Case Study →
            </Link>
          )}
        </div>

        {primarySnapshot ? (
          <div className="grid lg:grid-cols-12 gap-5">
            <div className="lg:col-span-6 space-y-3">
              <h3 className="text-sm font-bold text-mit-ink flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-blue-700" />
                Semester-wise Progress (Sem I – {ROMAN_SEM[adminSemesterNumber]})
              </h3>
              <SemesterProgressChart
                timelineSemesters={selectedSchool.semesterHistory}
                height={235}
              />
            </div>

            <div className="lg:col-span-6 space-y-3">
              <h3 className="text-sm font-bold text-mit-ink flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-rose-700" />
                Skill-Gap Distribution ({primarySnapshot.studentInfo.name}, Sem {ROMAN_SEM[adminSemesterNumber]})
              </h3>
              <div className="space-y-2">
                {primarySnapshot.gapAnalysis.map((dim) => (
                  <div
                    key={dim.dimensionId}
                    className="rounded-xl border border-mit-border bg-mit-canvas/40 px-3 py-2 flex items-center justify-between text-xs"
                  >
                    <span className="font-semibold text-mit-ink">{dim.name}</span>
                    <div className="mit-tabular flex items-center gap-2">
                      <span className="text-mit-slate">
                        {dim.score} / {dim.target}
                      </span>
                      <span
                        className={`font-semibold rounded-full px-2 py-0.5 border text-[10px] ${
                          dim.gap >= 5
                            ? 'bg-rose-50 text-rose-800 border-rose-200'
                            : dim.gap > 0
                              ? 'bg-amber-50 text-amber-800 border-amber-200'
                              : 'bg-emerald-50 text-emerald-800 border-emerald-200'
                        }`}
                      >
                        {dim.gap > 0 ? `-${dim.gap} gap` : 'On Track'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-4 text-xs sm:text-sm text-amber-950">
            <strong>Configured University School (No Detailed Longitudinal Student Record in Prototype):</strong>{' '}
            Per project scope, detailed 8-semester case studies are currently limited to Computing, Civil Engineering, Biotechnology, and Design. No fabricated enrolment numbers are invented here.
          </div>
        )}

        {/* Applicable Training Catalog */}
        <div className="space-y-2.5 pt-2 border-t border-mit-border">
          <h3 className="text-sm font-bold text-mit-ink flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-blue-700" />
            Configured Training &amp; Pathway Modules for {selectedSchool.shortName} (Demo)
          </h3>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {selectedSchool.trainingRequirements.map((item) => (
              <div
                key={item.id}
                className="rounded-xl border border-mit-border bg-white p-3 space-y-1 text-xs"
              >
                <div className="font-semibold text-mit-ink">{item.title}</div>
                <div className="text-mit-muted">
                  {item.format} · {item.duration}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

export default SchoolsManagement;
