import { useMemo, useState } from 'react';
import { Briefcase, CheckCircle2, AlertCircle } from 'lucide-react';
import TnpContextBar from '../../components/tnp/TnpContextBar';
import { useEcosystem } from '../../context/EcosystemContext';
import { matchOpportunityToStudent } from '../../utils/competencyEngine';

function TnpOpportunities() {
  const {
    schools,
    students,
    tnpSummary,
    tnpOpportunities,
    competencyConfig,
  } = useEcosystem();

  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [schoolFilter, setSchoolFilter] = useState('ALL');
  const [selectedStudentId, setSelectedStudentId] = useState('kabir-desai');

  const selectedSnapshot = useMemo(() => {
    const targetName =
      students.find((s) => s.id === selectedStudentId)?.studentInfo.name || '';
    return (
      tnpSummary.snapshots.find((s) => s.studentInfo.name === targetName) ||
      tnpSummary.snapshots[0]
    );
  }, [students, selectedStudentId, tnpSummary.snapshots]);

  const filteredOpportunities = useMemo(() => {
    return tnpOpportunities.filter((opp) => {
      const matchesCat =
        categoryFilter === 'ALL' || opp.category.includes(categoryFilter);
      const matchesSchool =
        schoolFilter === 'ALL' || opp.eligibleSchools.includes(schoolFilter);
      return matchesCat && matchesSchool;
    });
  }, [tnpOpportunities, categoryFilter, schoolFilter]);

  return (
    <div className="space-y-5">
      <TnpContextBar
        title="Internship & Career Opportunities (Illustrative)"
        subtitle="Inspect competency-based matching between illustrative student snapshots and fictional opportunity requirements."
      />

      {/* Fictional Org Notice */}
      <div className="rounded-xl border border-amber-200 bg-amber-50/85 px-4 py-3 text-xs text-amber-950">
        <strong>Fictional Demo Catalog:</strong> All organizations and internship/career pathways listed below are generic illustrative placeholders. No real recruiters, placement offers, or salary packages are represented.
      </div>

      {/* Filters & Student Match Selector */}
      <section className="mit-card p-4 grid md:grid-cols-3 gap-3">
        <div>
          <label
            htmlFor="opp-student-select"
            className="block text-[11px] font-semibold uppercase tracking-wider text-mit-muted mb-1"
          >
            Inspect Match for Demo Student
          </label>
          <select
            id="opp-student-select"
            value={selectedStudentId}
            onChange={(e) => setSelectedStudentId(e.target.value)}
            className="w-full rounded-xl border border-mit-border bg-white px-3 py-2 text-xs sm:text-sm font-semibold text-mit-ink"
          >
            {students.map((s) => (
              <option key={s.id} value={s.id}>
                {s.studentInfo.name} ({s.studentInfo.schoolId})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="opp-cat-filter"
            className="block text-[11px] font-semibold uppercase tracking-wider text-mit-muted mb-1"
          >
            Opportunity Type
          </label>
          <select
            id="opp-cat-filter"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="w-full rounded-xl border border-mit-border bg-white px-3 py-2 text-xs sm:text-sm font-medium text-mit-ink"
          >
            <option value="ALL">All Types (Internships &amp; Pathways)</option>
            <option value="Internship">Internship (Demo)</option>
            <option value="Career Pathway">Career Pathway (Demo)</option>
            <option value="Fellowship">Fellowship Pathway (Demo)</option>
          </select>
        </div>

        <div>
          <label
            htmlFor="opp-school-filter"
            className="block text-[11px] font-semibold uppercase tracking-wider text-mit-muted mb-1"
          >
            Eligible School
          </label>
          <select
            id="opp-school-filter"
            value={schoolFilter}
            onChange={(e) => setSchoolFilter(e.target.value)}
            className="w-full rounded-xl border border-mit-border bg-white px-3 py-2 text-xs sm:text-sm font-medium text-mit-ink"
          >
            <option value="ALL">All Four Schools</option>
            {schools.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name} ({s.code})
              </option>
            ))}
          </select>
        </div>
      </section>

      {/* Opportunity Cards with Live Match Breakdown */}
      {filteredOpportunities.length > 0 ? (
        <section className="space-y-4">
          {filteredOpportunities.map((opp) => {
          const match = matchOpportunityToStudent(
            selectedSnapshot,
            opp,
            competencyConfig
          );

          return (
            <article key={opp.id} className="mit-card p-5 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-mit-border">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Briefcase className="w-4 h-4 text-emerald-700" />
                    <h2 className="text-base font-bold text-mit-ink">{opp.title}</h2>
                    <span className="text-[11px] font-semibold text-mit-purple-800 bg-mit-violet-50 border border-mit-violet-100 rounded-full px-2.5 py-0.5">
                      {opp.category}
                    </span>
                  </div>
                  <div className="text-xs font-medium text-mit-slate">
                    {opp.organizationName} · Eligible Schools: {opp.eligibleSchools.join(', ')}
                  </div>
                  <p className="text-xs text-mit-muted">{opp.description}</p>
                </div>

                {match && (
                  <div className="text-right shrink-0">
                    <div className="text-xs text-mit-muted">
                      Match for {selectedSnapshot.studentInfo.name} ({selectedSnapshot.semesterCode})
                    </div>
                    <div className="text-lg font-bold text-mit-ink mit-tabular">
                      {match.matchPercent}% Criteria Met
                    </div>
                    <span
                      className={`inline-block text-[11px] font-semibold rounded-full border px-2.5 py-0.5 ${
                        match.matchStatus.startsWith('Strong')
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                          : match.matchStatus.startsWith('Partial')
                            ? 'bg-amber-50 text-amber-800 border-amber-200'
                            : 'bg-slate-100 text-slate-700 border-slate-200'
                      }`}
                    >
                      {match.matchStatus}
                    </span>
                  </div>
                )}
              </div>

              {match && (
                <div className="grid md:grid-cols-12 gap-4 text-xs">
                  <div className="md:col-span-7 space-y-1.5">
                    <div className="font-semibold text-mit-ink">
                      Required Competencies vs. {selectedSnapshot.studentInfo.name}
                    </div>
                    <div className="grid sm:grid-cols-3 gap-2">
                      {match.dimensionChecks.map((chk) => (
                        <div
                          key={chk.dimensionId}
                          className={`rounded-xl border p-2.5 ${
                            chk.met
                              ? 'bg-emerald-50/50 border-emerald-200'
                              : 'bg-rose-50/45 border-rose-200'
                          }`}
                        >
                          <div className="font-semibold text-mit-ink flex items-center justify-between">
                            <span>{chk.shortName}</span>
                            {chk.met ? (
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
                            ) : (
                              <AlertCircle className="w-3.5 h-3.5 text-rose-700" />
                            )}
                          </div>
                          <div className="mt-1 mit-tabular text-mit-slate">
                            {chk.currentScore} / Req {chk.requiredScore}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="md:col-span-5 rounded-xl border border-mit-border bg-mit-canvas/45 p-3 space-y-1">
                    <div className="font-semibold text-mit-ink">
                      Eligibility &amp; Skill-Gap Match
                    </div>
                    <div className="text-mit-slate">
                      Criteria: {opp.eligibilityCriteria}
                    </div>
                    <div className="text-mit-slate">
                      Readiness Threshold: <strong>{opp.minReadinessScore}%</strong> (Current:{' '}
                      <strong>{selectedSnapshot.readiness.score}%</strong>)
                    </div>
                    <div className="pt-1 font-medium text-mit-purple-800">
                      {match.missingDimensions.length > 0
                        ? `Suggested prep: ${match.missingDimensions
                            .map((m) => `${m.shortName} (+${m.gap} pts needed)`)
                            .join(', ')}`
                        : match.isSchoolEligible
                          ? 'All required competency benchmarks met for this illustrative opportunity.'
                          : 'Aligned primarily with another School; interdisciplinary track.'}
                    </div>
                  </div>
                </div>
              )}
            </article>
          );
        })}
        </section>
      ) : (
        <section className="mit-card p-6 text-center space-y-3">
          <p className="text-sm text-mit-slate">
            No illustrative opportunities match the selected type and School filters.
          </p>
          <button
            type="button"
            onClick={() => {
              setCategoryFilter('ALL');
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

export default TnpOpportunities;
