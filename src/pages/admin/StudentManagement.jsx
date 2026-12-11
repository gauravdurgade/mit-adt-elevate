import { useMemo, useState } from 'react';
import { ArrowUpRight, BookOpenCheck, Search, UserCheck } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import AdminContextBar from '../../components/admin/AdminContextBar';
import { useEcosystem } from '../../context/EcosystemContext';

const ROMAN_SEM = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];

function StudentManagement() {
  const navigate = useNavigate();
  const {
    schools,
    adminSemesterNumber,
    institutionalSummary,
    setActiveStudentId,
    setActiveSemesterNumber,
  } = useEcosystem();

  const [searchQuery, setSearchQuery] = useState('');
  const [schoolFilter, setSchoolFilter] = useState('ALL');
  const [inspectedStudentId, setInspectedStudentId] = useState('aarav-sharma');

  const filteredSnapshots = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return institutionalSummary.snapshots.filter((snap) => {
      const matchesSchool =
        schoolFilter === 'ALL' || snap.studentInfo.schoolId === schoolFilter;
      const matchesQuery =
        !q ||
        snap.studentInfo.name.toLowerCase().includes(q) ||
        snap.studentInfo.enrollmentNo.toLowerCase().includes(q) ||
        snap.studentInfo.schoolName.toLowerCase().includes(q);
      return matchesSchool && matchesQuery;
    });
  }, [institutionalSummary.snapshots, searchQuery, schoolFilter]);

  const inspectedSnapshot =
    filteredSnapshots.find((s) => s.studentInfo.name && s.studentInfo.enrollmentNo && s) &&
    (institutionalSummary.snapshots.find(
      (s) =>
        s.studentInfo.enrollmentNo ===
          filteredSnapshots.find((f) =>
            f.studentInfo.name.toLowerCase().includes(inspectedStudentId.split('-')[0])
          )?.studentInfo.enrollmentNo ||
        s.studentInfo.name.toLowerCase().replace(' ', '-') === inspectedStudentId
    ) ||
      filteredSnapshots[0]);

  const getStudentIdFromSnapshot = (snap) =>
    snap.studentInfo.name.toLowerCase().replace(/\s+/g, '-');

  const activeInspected =
    filteredSnapshots.find((s) => getStudentIdFromSnapshot(s) === inspectedStudentId) ||
    filteredSnapshots[0] ||
    null;

  return (
    <div className="space-y-5">
      <AdminContextBar
        title="Student Directory & Record Inspection"
        subtitle="Search and filter the four illustrative longitudinal student records by School and semester."
      />

      {/* Search & School Filters */}
      <section className="mit-card p-4 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-mit-muted absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by student name, demo enrollment ID, or School..."
            aria-label="Search student directory"
            className="w-full rounded-xl border border-mit-border bg-white pl-9 pr-3 py-2 text-xs sm:text-sm text-mit-ink focus:outline-none focus:ring-2 focus:ring-blue-500/25 focus:border-blue-700"
          />
        </div>

        <div className="sm:w-72">
          <select
            value={schoolFilter}
            onChange={(e) => setSchoolFilter(e.target.value)}
            aria-label="Filter by School"
            className="w-full rounded-xl border border-mit-border bg-white px-3 py-2 text-xs sm:text-sm font-medium text-mit-ink"
          >
            <option value="ALL">All Six Configured Schools</option>
            {schools.map((school) => (
              <option key={school.id} value={school.id}>
                {school.name} ({school.code})
              </option>
            ))}
          </select>
        </div>
      </section>

      {/* Directory Table */}
      <section className="mit-card p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-mit-ink">
            Illustrative Student Records (Sem {ROMAN_SEM[adminSemesterNumber]})
          </h2>
          <span className="text-xs text-mit-muted">
            Showing {filteredSnapshots.length} of {institutionalSummary.totalDetailedStudents} detailed record(s)
          </span>
        </div>

        {filteredSnapshots.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm border-collapse">
              <thead>
                <tr className="border-b border-mit-border text-mit-muted">
                  <th className="py-2.5 pr-4 font-semibold">Student</th>
                  <th className="py-2.5 px-3 font-semibold">School</th>
                  <th className="py-2.5 px-3 font-semibold">Score / Level</th>
                  <th className="py-2.5 px-3 font-semibold">Priority Gaps</th>
                  <th className="py-2.5 px-3 font-semibold">Readiness (Demo)</th>
                  <th className="py-2.5 pl-3 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-mit-border">
                {filteredSnapshots.map((snap) => {
                  const sid = getStudentIdFromSnapshot(snap);
                  const gapsCount = snap.gapAnalysis.filter(
                    (g) => g.gapStatus === 'Priority Gap'
                  ).length;
                  const isSelected = activeInspected && getStudentIdFromSnapshot(activeInspected) === sid;

                  return (
                    <tr
                      key={snap.studentInfo.enrollmentNo}
                      className={isSelected ? 'bg-blue-50/40' : ''}
                    >
                      <td className="py-3 pr-4">
                        <div className="font-semibold text-mit-ink">{snap.studentInfo.name}</div>
                        <div className="text-[11px] font-mono text-mit-muted">
                          {snap.studentInfo.enrollmentNo}
                        </div>
                      </td>
                      <td className="py-3 px-3 text-mit-slate">{snap.studentInfo.schoolName}</td>
                      <td className="py-3 px-3">
                        <span className="font-bold text-mit-ink mit-tabular mr-1.5">
                          {snap.overallScore}
                        </span>
                        <span className={`inline-block text-[10px] font-semibold border rounded-full px-2 py-0.2 ${snap.overallLevel.badgeClass}`}>
                          {snap.overallLevel.shortLabel}
                        </span>
                      </td>
                      <td className="py-3 px-3 mit-tabular font-semibold text-mit-ink">
                        {gapsCount}
                      </td>
                      <td className="py-3 px-3 mit-tabular font-semibold text-emerald-800">
                        {snap.readiness.score}%
                      </td>
                      <td className="py-3 pl-3 text-right space-x-2 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => setInspectedStudentId(sid)}
                          className="rounded-lg border border-mit-border bg-white hover:bg-blue-50 text-xs font-semibold text-mit-ink px-2.5 py-1 cursor-pointer"
                        >
                          Inspect
                        </button>
                        <Link
                          to={`/case-studies/${sid}?sem=${adminSemesterNumber}`}
                          className="inline-flex items-center gap-1 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold px-2.5 py-1"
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
          <div className="rounded-xl border border-mit-border bg-mit-canvas/50 p-4 text-xs sm:text-sm text-mit-slate">
            No detailed longitudinal student records match the current filter. (Note: Engineering Sciences and Business &amp; Management are configured university-wide Schools without detailed longitudinal case-study records in this prototype.)
          </div>
        )}
      </section>

      {/* Detailed Record Inspection Panel */}
      {activeInspected && (
        <section className="mit-card p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-mit-border">
            <div className="flex items-center gap-2.5">
              <UserCheck className="w-5 h-5 text-blue-700" />
              <div>
                <h2 className="text-base font-bold text-mit-ink">
                  Record Detail: {activeInspected.studentInfo.name} ({activeInspected.semesterCode})
                </h2>
                <p className="text-xs text-mit-muted">
                  {activeInspected.studentInfo.program} · CGPA {activeInspected.cgpa} (Demo) ·{' '}
                  {activeInspected.studentInfo.mentorLabel}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  setActiveStudentId(getStudentIdFromSnapshot(activeInspected));
                  setActiveSemesterNumber(adminSemesterNumber);
                  navigate('/student/dashboard');
                }}
                className="rounded-lg border border-mit-border bg-white hover:bg-mit-violet-50 text-xs font-semibold text-mit-ink px-3 py-1.5 cursor-pointer"
              >
                Open in Student View
              </button>
              <Link
                to={`/case-studies/${getStudentIdFromSnapshot(activeInspected)}?sem=${adminSemesterNumber}`}
                className="inline-flex items-center gap-1 rounded-lg bg-mit-violet-600 hover:bg-mit-purple-800 text-white text-xs font-semibold px-3 py-1.5"
              >
                <BookOpenCheck className="w-3.5 h-3.5" />
                Full 4-Year Case Study
              </Link>
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-4 text-xs">
            <div className="rounded-xl border border-mit-border p-3.5 space-y-2">
              <div className="font-bold text-mit-ink">Competency Summary</div>
              {activeInspected.gapAnalysis.map((dim) => (
                <div key={dim.dimensionId} className="flex justify-between">
                  <span className="text-mit-slate">{dim.shortName}</span>
                  <span className="font-semibold mit-tabular text-mit-ink">
                    {dim.score} / {dim.target}
                  </span>
                </div>
              ))}
            </div>

            <div className="rounded-xl border border-mit-border p-3.5 space-y-2">
              <div className="font-bold text-mit-ink">Assessment History (Sem I – {activeInspected.semesterCode})</div>
              <div className="space-y-1 max-h-40 overflow-y-auto">
                {activeInspected.timelineSemesters.map((t) => (
                  <div key={t.semesterNumber} className="flex justify-between">
                    <span className="text-mit-slate">{t.semesterCode}</span>
                    <span className="mit-tabular font-medium text-mit-ink">
                      Score {t.overallScore} · SGPA {t.sgpa}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-mit-border p-3.5 space-y-2">
              <div className="font-bold text-mit-ink">Recommended Pathway &amp; Gaps</div>
              <p className="text-mit-slate">{activeInspected.pathwayUpdate}</p>
              <ul className="space-y-1 pt-1">
                {activeInspected.recommendedInterventions.slice(0, 3).map((rec) => (
                  <li key={rec.id} className="text-blue-800 font-medium">
                    • {rec.title}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}

export default StudentManagement;
