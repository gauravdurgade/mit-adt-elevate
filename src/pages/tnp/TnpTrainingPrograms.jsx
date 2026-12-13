import { useMemo, useState } from 'react';
import { CheckCircle2, Eye, GraduationCap, PlusCircle } from 'lucide-react';
import TnpContextBar from '../../components/tnp/TnpContextBar';
import { useEcosystem } from '../../context/EcosystemContext';

function TnpTrainingPrograms() {
  const {
    schools,
    competencyConfig,
    students,
    tnpSemesterNumber,
    tnpSummary,
    enrollStudentInTnpProgram,
    toggleTnpStudentCompletion,
  } = useEcosystem();

  const [dimensionFilter, setDimensionFilter] = useState('ALL');
  const [schoolFilter, setSchoolFilter] = useState('ALL');
  const [expandedProgramId, setExpandedProgramId] = useState('tnp-prog-1');
  const [selectedEnrollMap, setSelectedEnrollMap] = useState({});

  const filteredPrograms = useMemo(() => {
    return tnpSummary.programParticipation.filter((prog) => {
      const matchesDim =
        dimensionFilter === 'ALL' || prog.targetDimensions.includes(dimensionFilter);
      const matchesSchool =
        schoolFilter === 'ALL' || prog.targetSchools.includes(schoolFilter);
      return matchesDim && matchesSchool;
    });
  }, [tnpSummary.programParticipation, dimensionFilter, schoolFilter]);

  const getDimName = (dimId) =>
    competencyConfig.dimensions.find((d) => d.id === dimId)?.shortName || dimId;

  const getStudentName = (studentId) =>
    students.find((s) => s.id === studentId)?.studentInfo.name || studentId;

  return (
    <div className="space-y-5">
      <TnpContextBar
        title="Training Program Management (Illustrative Catalog)"
        subtitle="Filter training programs by competency and School, enroll illustrative demo students, and track completion status."
        showSemesterFilter={false}
      />

      {/* Filters */}
      <section className="mit-card p-4 grid sm:grid-cols-2 gap-3">
        <div>
          <label
            htmlFor="tnp-prog-dim-filter"
            className="block text-[11px] font-semibold uppercase tracking-wider text-mit-muted mb-1"
          >
            Filter by Target Competency
          </label>
          <select
            id="tnp-prog-dim-filter"
            value={dimensionFilter}
            onChange={(e) => setDimensionFilter(e.target.value)}
            className="w-full rounded-xl border border-mit-border bg-white px-3 py-2 text-xs sm:text-sm font-medium text-mit-ink"
          >
            <option value="ALL">All Seven Competency Dimensions</option>
            {competencyConfig.dimensions.map((dim) => (
              <option key={dim.id} value={dim.id}>
                {dim.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="tnp-prog-school-filter"
            className="block text-[11px] font-semibold uppercase tracking-wider text-mit-muted mb-1"
          >
            Filter by Target School
          </label>
          <select
            id="tnp-prog-school-filter"
            value={schoolFilter}
            onChange={(e) => setSchoolFilter(e.target.value)}
            className="w-full rounded-xl border border-mit-border bg-white px-3 py-2 text-xs sm:text-sm font-medium text-mit-ink"
          >
            <option value="ALL">All Four Analytics Schools</option>
            {schools.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name} ({s.code})
              </option>
            ))}
          </select>
        </div>
      </section>

      {/* Program Cards */}
      {filteredPrograms.length > 0 ? (
        <section className="grid lg:grid-cols-2 gap-4">
          {filteredPrograms.map((prog) => {
          const isExpanded = expandedProgramId === prog.id;
          const enrollCandidateId = selectedEnrollMap[prog.id] || students[0]?.id;

          return (
            <article key={prog.id} className="mit-card p-5 flex flex-col justify-between gap-4">
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <GraduationCap className="w-4 h-4 text-emerald-700 shrink-0" />
                    <h2 className="text-sm sm:text-base font-bold text-mit-ink">{prog.title}</h2>
                  </div>
                  <span className="text-[11px] font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-full px-2.5 py-0.5 shrink-0">
                    {prog.enrolledCount} Enrolled · {prog.completedCount} Completed
                  </span>
                </div>

                <p className="text-xs text-mit-slate leading-relaxed">{prog.description}</p>

                <div className="flex flex-wrap gap-1.5">
                  {prog.targetDimensions.map((dimId) => (
                    <span
                      key={dimId}
                      className="text-[11px] font-semibold text-mit-purple-800 bg-mit-violet-50 border border-mit-violet-100 rounded-full px-2 py-0.5"
                    >
                      {getDimName(dimId)}
                    </span>
                  ))}
                  <span className="text-[11px] font-medium text-mit-muted bg-slate-100 rounded-full px-2 py-0.5">
                    Schools: {prog.targetSchools.join(', ')}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-[11px] text-mit-slate pt-1">
                  <div>
                    <strong className="text-mit-ink">Duration:</strong> {prog.duration}
                  </div>
                  <div>
                    <strong className="text-mit-ink">Level:</strong> {prog.recommendedLevel}
                  </div>
                  <div className="col-span-2">
                    <strong className="text-mit-ink">Eligibility:</strong> {prog.eligibility}
                  </div>
                </div>
              </div>

              {/* Enroll & Details Toggle */}
              <div className="pt-3 border-t border-mit-border space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 flex-1 min-w-0">
                    <select
                      aria-label={`Select student to enroll in ${prog.title}`}
                      value={enrollCandidateId}
                      onChange={(e) =>
                        setSelectedEnrollMap((prev) => ({
                          ...prev,
                          [prog.id]: e.target.value,
                        }))
                      }
                      className="rounded-lg border border-mit-border bg-white px-2.5 py-1.5 text-xs font-medium text-mit-ink min-w-0 flex-1"
                    >
                      {students.map((st) => (
                        <option key={st.id} value={st.id}>
                          {st.studentInfo.name} ({st.studentInfo.schoolId})
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() =>
                        enrollStudentInTnpProgram(prog.id, enrollCandidateId, tnpSemesterNumber)
                      }
                      className="inline-flex items-center gap-1 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold px-3 py-1.5 transition-colors cursor-pointer shrink-0"
                    >
                      <PlusCircle className="w-3.5 h-3.5" />
                      Enroll (Demo)
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      setExpandedProgramId(isExpanded ? null : prog.id)
                    }
                    className="inline-flex items-center gap-1 rounded-lg border border-mit-border bg-white hover:bg-slate-50 text-xs font-semibold text-mit-ink px-2.5 py-1.5 cursor-pointer shrink-0"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    {isExpanded ? 'Hide Roster' : 'View Roster'}
                  </button>
                </div>

                {isExpanded && (
                  <div className="rounded-xl border border-mit-border bg-mit-canvas/45 p-3 space-y-2">
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-mit-muted">
                      Enrolled Demo Students (Saved in Browser Storage)
                    </div>
                    {prog.enrolledList.length > 0 ? (
                      <div className="space-y-1.5">
                        {prog.enrolledList.map((entry) => {
                          const isCompleted = entry.status === 'Completed (Demo)';
                          return (
                            <div
                              key={entry.studentId}
                              className="flex flex-wrap items-center justify-between gap-2 bg-white rounded-lg border border-mit-border px-2.5 py-1.5 text-xs"
                            >
                              <span className="font-semibold text-mit-ink">
                                {getStudentName(entry.studentId)} (Sem {entry.enrolledSemester})
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  toggleTnpStudentCompletion(prog.id, entry.studentId)
                                }
                                className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-[11px] font-semibold cursor-pointer ${
                                  isCompleted
                                    ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                                    : 'bg-amber-50 border-amber-200 text-amber-800'
                                }`}
                              >
                                <CheckCircle2 className="w-3 h-3" />
                                {entry.status}
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <p className="text-xs text-mit-muted">
                        No demo students enrolled in this program yet.
                      </p>
                    )}
                  </div>
                )}
              </div>
            </article>
          );
        })}
        </section>
      ) : (
        <section className="mit-card p-6 text-center space-y-3">
          <p className="text-sm text-mit-slate">
            No illustrative training programs match the selected competency and School filters.
          </p>
          <button
            type="button"
            onClick={() => {
              setDimensionFilter('ALL');
              setSchoolFilter('ALL');
            }}
            className="rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold px-4 py-2 cursor-pointer"
          >
            Clear Filters
          </button>
        </section>
      )}
    </div>
  );
}

export default TnpTrainingPrograms;
