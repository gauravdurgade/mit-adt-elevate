import { useMemo, useState } from 'react';
import { ArrowUpRight, BookOpenCheck, Search, UserCheck } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import TnpContextBar from '../../components/tnp/TnpContextBar';
import { useEcosystem } from '../../context/EcosystemContext';

const ROMAN_SEM = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];

function TnpStudentAnalytics() {
  const navigate = useNavigate();
  const {
    schools,
    tnpSemesterNumber,
    tnpSummary,
    setActiveStudentId,
    setActiveSemesterNumber,
  } = useEcosystem();

  const [searchQuery, setSearchQuery] = useState('');
  const [schoolFilter, setSchoolFilter] = useState('ALL');
  const [selectedEnrollmentNo, setSelectedEnrollmentNo] = useState('DEMO-SOC-2023-01');

  const filteredSnapshots = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return tnpSummary.snapshots.filter((snap) => {
      const matchesSchool =
        schoolFilter === 'ALL' || snap.studentInfo.schoolId === schoolFilter;
      const matchesQuery =
        !q ||
        snap.studentInfo.name.toLowerCase().includes(q) ||
        snap.studentInfo.enrollmentNo.toLowerCase().includes(q) ||
        snap.studentInfo.schoolName.toLowerCase().includes(q);
      return matchesSchool && matchesQuery;
    });
  }, [tnpSummary.snapshots, searchQuery, schoolFilter]);

  const inspected =
    filteredSnapshots.find((s) => s.studentInfo.enrollmentNo === selectedEnrollmentNo) ||
    filteredSnapshots[0] ||
    null;

  const getStudentId = (snap) =>
    snap.studentId || snap.studentInfo.name.toLowerCase().replace(/\s+/g, '-');

  return (
    <div className="space-y-5">
      <TnpContextBar
        title="Student Competency Analytics"
        subtitle="Cross-School visibility into the five longitudinal student cohorts using shared competencyEngine.js calculations."
      />

      {/* Search & School Filters */}
      <section className="mit-card p-4 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-mit-muted absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by student name, demo ID, or School..."
            aria-label="Search T&P student analytics"
            className="w-full rounded-xl border border-mit-border bg-white pl-9 pr-3 py-2 text-xs sm:text-sm text-mit-ink"
          />
        </div>

        <div className="sm:w-72">
          <select
            value={schoolFilter}
            onChange={(e) => setSchoolFilter(e.target.value)}
            aria-label="Filter T&P students by School"
            className="w-full rounded-xl border border-mit-border bg-white px-3 py-2 text-xs sm:text-sm font-medium text-mit-ink"
          >
            <option value="ALL">All Four Analytics Schools</option>
            {schools.map((school) => (
              <option key={school.id} value={school.id}>
                {school.name} ({school.code})
              </option>
            ))}
          </select>
        </div>
      </section>

      {/* Cross-School Table */}
      <section className="mit-card p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-mit-ink">
            Cohort Competency &amp; Readiness Table (Sem {ROMAN_SEM[tnpSemesterNumber]})
          </h2>
          <span className="text-xs text-mit-muted">
            {filteredSnapshots.length} of {tnpSummary.totalDetailedStudents} illustrative record(s)
          </span>
        </div>

        {filteredSnapshots.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm border-collapse">
              <thead>
                <tr className="border-b border-mit-border text-mit-muted">
                  <th className="py-2.5 pr-4 font-semibold">Student</th>
                  <th className="py-2.5 px-3 font-semibold">School</th>
                  <th className="py-2.5 px-3 font-semibold">Competency / Level</th>
                  <th className="py-2.5 px-3 font-semibold">Readiness (Illustrative)</th>
                  <th className="py-2.5 px-3 font-semibold">Skill Gaps</th>
                  <th className="py-2.5 pl-3 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-mit-border">
                {filteredSnapshots.map((snap) => {
                  const sid = getStudentId(snap);
                  const isActive = inspected?.studentInfo.enrollmentNo === snap.studentInfo.enrollmentNo;

                  return (
                    <tr
                      key={snap.studentInfo.enrollmentNo}
                      className={isActive ? 'bg-emerald-50/40' : ''}
                    >
                      <td className="py-3 pr-4">
                        <div className="font-semibold text-mit-ink">{snap.studentInfo.name}</div>
                        <div className="text-[11px] font-mono text-mit-muted">
                          {snap.studentInfo.enrollmentNo}
                        </div>
                      </td>
                      <td className="py-3 px-3 text-mit-slate">{snap.studentInfo.schoolName}</td>
                      <td className="py-3 px-3">
                        <span className="font-bold mit-tabular text-mit-ink mr-1.5">
                          {snap.overallScore}
                        </span>
                        <span className={`inline-block text-[10px] font-semibold border rounded-full px-2 py-0.2 ${snap.overallLevel.badgeClass}`}>
                          {snap.overallLevel.shortLabel}
                        </span>
                      </td>
                      <td className="py-3 px-3">
                        <span className="font-bold mit-tabular text-emerald-800">
                          {snap.readiness.score}%
                        </span>
                        <span className="block text-[10px] text-mit-muted">
                          {snap.readiness.tierLabel}
                        </span>
                      </td>
                      <td className="py-3 px-3 mit-tabular font-semibold text-mit-ink">
                        {snap.improvementAreas.length} area(s)
                      </td>
                      <td className="py-3 pl-3 text-right space-x-2 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => setSelectedEnrollmentNo(snap.studentInfo.enrollmentNo)}
                          className="rounded-lg border border-mit-border bg-white hover:bg-emerald-50 text-xs font-semibold text-mit-ink px-2.5 py-1 cursor-pointer"
                        >
                          Inspect
                        </button>
                        <Link
                          to={`/case-studies/${sid}?sem=${tnpSemesterNumber}`}
                          className="inline-flex items-center gap-1 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold px-2.5 py-1"
                        >
                          Case Study
                          <ArrowUpRight className="w-3 h-3" />
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="rounded-xl border border-mit-border bg-mit-canvas/50 p-4 text-xs text-mit-slate">
            No detailed longitudinal student records match the current filter.
          </div>
        )}
      </section>

      {/* Detailed Student Competency Inspection */}
      {inspected && (
        <section className="mit-card p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-mit-border">
            <div className="flex items-center gap-2.5">
              <UserCheck className="w-5 h-5 text-emerald-700" />
              <div>
                <h2 className="text-base font-bold text-mit-ink">
                  {inspected.studentInfo.name} — {inspected.yearLabel} ({inspected.semesterCode})
                </h2>
                <p className="text-xs text-mit-muted">
                  {inspected.studentInfo.program} · CGPA {inspected.cgpa} (Demo) · Track: {inspected.studentInfo.careerTrack}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  setActiveStudentId(getStudentId(inspected));
                  setActiveSemesterNumber(tnpSemesterNumber);
                  navigate('/student/dashboard');
                }}
                className="rounded-lg border border-mit-border bg-white hover:bg-mit-violet-50 text-xs font-semibold text-mit-ink px-3 py-1.5 cursor-pointer"
              >
                Open Student Dashboard
              </button>
              <Link
                to={`/case-studies/${getStudentId(inspected)}?sem=${tnpSemesterNumber}`}
                className="inline-flex items-center gap-1 rounded-lg bg-mit-violet-600 hover:bg-mit-purple-800 text-white text-xs font-semibold px-3 py-1.5"
              >
                <BookOpenCheck className="w-3.5 h-3.5" />
                Open Case Study
              </Link>
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-4 text-xs">
            <div className="rounded-xl border border-mit-border p-3.5 space-y-2">
              <div className="font-bold text-mit-ink">Seven-Dimension Breakdown</div>
              {inspected.gapAnalysis.map((d) => (
                <div key={d.dimensionId} className="flex justify-between">
                  <span className="text-mit-slate">{d.name}</span>
                  <span className="font-semibold mit-tabular text-mit-ink">
                    {d.score} ({d.level.shortLabel})
                  </span>
                </div>
              ))}
            </div>

            <div className="rounded-xl border border-mit-border p-3.5 space-y-2">
              <div className="font-bold text-mit-ink">Strengths &amp; Skill Gaps</div>
              <div className="text-emerald-800 font-semibold">
                Strengths:{' '}
                {inspected.strengths.map((s) => s.shortName).join(', ') || 'Developing baseline'}
              </div>
              <div className="text-rose-700 font-semibold">
                Gaps:{' '}
                {inspected.improvementAreas
                  .map((g) => `${g.shortName} (-${g.gap})`)
                  .join(', ') || 'All targets met'}
              </div>
              <p className="text-mit-slate pt-1">{inspected.pathwayUpdate}</p>
            </div>

            <div className="rounded-xl border border-mit-border p-3.5 space-y-2">
              <div className="font-bold text-mit-ink">
                Development History (Sem I – {inspected.semesterCode})
              </div>
              <div className="space-y-1 max-h-40 overflow-y-auto">
                {inspected.timelineSemesters.map((sem) => (
                  <div key={sem.semesterNumber} className="flex justify-between">
                    <span className="text-mit-slate">{sem.semesterCode}</span>
                    <span className="mit-tabular font-semibold text-mit-ink">
                      Score {sem.overallScore} · SGPA {sem.sgpa}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}

export default TnpStudentAnalytics;
