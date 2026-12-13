import { RotateCcw, SlidersHorizontal, UserCheck } from 'lucide-react';
import { useEcosystem } from '../../context/EcosystemContext';

const SEMESTER_GROUPS = [
  { year: 1, label: 'Y1', sems: [1, 2] },
  { year: 2, label: 'Y2', sems: [3, 4] },
  { year: 3, label: 'Y3', sems: [5, 6] },
  { year: 4, label: 'Y4', sems: [7, 8] },
];

const ROMAN_SEM = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];

function StudentContextBar({ title, subtitle }) {
  const {
    students,
    registeredStudents,
    activeStudent,
    activeStudentId,
    activeSemesterNumber,
    setActiveStudentId,
    setActiveSemesterNumber,
    resetAllDemoData,
  } = useEcosystem();

  const maxSemesters = activeStudent?.semesters?.length || 1;
  const effectiveSemester = Math.min(activeSemesterNumber, maxSemesters);

  return (
    <section className="mit-card p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-lg sm:text-xl font-bold text-mit-ink">{title}</h1>
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-mit-purple-800 bg-mit-violet-50 border border-mit-violet-100 rounded-full px-2.5 py-0.5">
              <SlidersHorizontal className="w-3 h-3" />
              Illustrative &amp; Configurable (Pending Mentor Approval)
            </span>
          </div>
          {subtitle && <p className="text-xs sm:text-sm text-mit-slate mt-1">{subtitle}</p>}
        </div>

        <button
          type="button"
          onClick={resetAllDemoData}
          className="inline-flex items-center gap-1.5 rounded-lg border border-mit-border bg-white hover:bg-slate-50 text-mit-slate hover:text-mit-ink text-xs font-semibold px-3 py-1.5 transition-colors cursor-pointer shrink-0"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset Demo Data
        </button>
      </div>

      {/* Controls: Student Selector + Historical Semester Selector */}
      <div className="grid lg:grid-cols-12 gap-3 pt-2 border-t border-mit-border items-center">
        <div className="lg:col-span-5">
          <label
            htmlFor="demo-student-select"
            className="block text-[11px] font-semibold uppercase tracking-wider text-mit-muted mb-1"
          >
            Student Profile
          </label>
          <div className="relative flex items-center">
            <UserCheck className="w-4 h-4 text-mit-violet-600 absolute left-3 pointer-events-none" />
            <select
              id="demo-student-select"
              value={activeStudentId}
              onChange={(e) => setActiveStudentId(e.target.value)}
              className="w-full rounded-xl border border-mit-border bg-white pl-9 pr-3 py-2 text-xs sm:text-sm font-semibold text-mit-ink focus:outline-none focus:ring-2 focus:ring-mit-violet-500/30 focus:border-mit-violet-600 cursor-pointer"
            >
              {registeredStudents.length > 0 && (
                <optgroup label="New Student Registrations (Local Session)">
                  {registeredStudents.map((student) => (
                    <option key={student.id} value={student.id}>
                      {student.studentInfo.name} ({student.studentInfo.enrollmentNo}) — New Fresher
                    </option>
                  ))}
                </optgroup>
              )}
              <optgroup label="Longitudinal Case Studies (Demo)">
                {students.map((student) => (
                  <option key={student.id} value={student.id}>
                    {student.studentInfo.name} — {student.studentInfo.schoolName}
                  </option>
                ))}
              </optgroup>
            </select>
          </div>
        </div>

        <div className="lg:col-span-7">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-mit-muted mb-1">
            Historical Year &amp; Semester Snapshot
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {SEMESTER_GROUPS.map((group) => (
              <div
                key={group.year}
                className="inline-flex items-center rounded-xl border border-mit-border bg-mit-canvas/60 p-0.5 gap-0.5"
              >
                <span className="text-[10px] font-bold text-mit-muted px-1.5">{group.label}</span>
                {group.sems.map((semNum) => {
                  const isAvailable = semNum <= maxSemesters;
                  const isActive = effectiveSemester === semNum;
                  return (
                    <button
                      key={semNum}
                      type="button"
                      disabled={!isAvailable}
                      title={!isAvailable ? 'Available after semester progression' : undefined}
                      onClick={() => setActiveSemesterNumber(semNum)}
                      className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors ${
                        !isAvailable
                          ? 'text-mit-muted/50 cursor-not-allowed'
                          : isActive
                            ? 'bg-mit-violet-600 text-white shadow-xs cursor-pointer'
                            : 'text-mit-slate hover:bg-white hover:text-mit-ink cursor-pointer'
                      }`}
                    >
                      Sem {ROMAN_SEM[semNum]}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export default StudentContextBar;
