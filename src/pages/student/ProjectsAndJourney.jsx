import { Award, FolderKanban, TrendingUp } from 'lucide-react';
import { useState } from 'react';
import { SemesterProgressChart } from '../../components/charts/CompetencyCharts';
import StudentContextBar from '../../components/student/StudentContextBar';
import StudentJourneyTimeline from '../../components/student/StudentJourneyTimeline';
import { useEcosystem } from '../../context/EcosystemContext';

function ProjectsAndJourney() {
  const { activeStudentSnapshot: snapshot } = useEcosystem();
  const [filterType, setFilterType] = useState('All');

  if (!snapshot) return null;

  const projectTypes = [
    'All',
    ...new Set(snapshot.cumulativeProjectsAndAchievements.map((p) => p.type)),
  ];

  const filteredItems =
    filterType === 'All'
      ? snapshot.cumulativeProjectsAndAchievements
      : snapshot.cumulativeProjectsAndAchievements.filter((p) => p.type === filterType);

  return (
    <div className="space-y-5">
      <StudentContextBar
        title="Projects, Achievements & Semester Journey"
        subtitle="Chronological progress and cumulative milestones up to the selected semester."
      />

      <StudentJourneyTimeline semesterNumber={snapshot.semesterNumber} />

      {/* Semester-Wise Progression Chart & Table */}
      <section className="mit-card p-5 space-y-4">
        <div>
          <h2 className="text-base font-bold text-mit-ink flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-mit-violet-600" />
            Semester-wise Competency &amp; Academic Progress (Sem I – {snapshot.semesterCode})
          </h2>
          <p className="text-xs text-mit-muted">
            Only semesters up to {snapshot.semesterCode} are included in this historical view
          </p>
        </div>

        <SemesterProgressChart timelineSemesters={snapshot.timelineSemesters} height={240} />

        <div className="overflow-x-auto pt-2">
          <table className="w-full text-left text-xs sm:text-sm border-collapse">
            <thead>
              <tr className="border-b border-mit-border text-mit-muted">
                <th className="py-2 pr-4 font-semibold">Semester</th>
                <th className="py-2 px-3 font-semibold">SGPA (Demo)</th>
                <th className="py-2 px-3 font-semibold">CGPA (Demo)</th>
                <th className="py-2 pl-3 font-semibold">Overall Competency</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-mit-border">
              {snapshot.timelineSemesters.map((row) => (
                <tr key={row.semesterNumber}>
                  <td className="py-2 pr-4 font-semibold text-mit-ink">{row.semesterCode}</td>
                  <td className="py-2 px-3 mit-tabular text-mit-slate">
                    {typeof row.sgpa === 'number' ? row.sgpa : 'Pending'}
                  </td>
                  <td className="py-2 px-3 mit-tabular text-mit-slate">
                    {typeof row.cgpa === 'number' ? row.cgpa : 'Pending'}
                  </td>
                  <td className="py-2 pl-3 mit-tabular font-bold text-mit-purple-800">
                    {typeof row.overallScore === 'number' ? `${row.overallScore} / 100` : 'Not Assessed'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Projects, Internships & Achievements up to Selected Semester */}
      <section className="mit-card p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-mit-ink flex items-center gap-2">
              <FolderKanban className="w-4 h-4 text-mit-violet-600" />
              Projects, Internships &amp; Achievements (Through {snapshot.semesterCode})
            </h2>
            <p className="text-xs text-mit-muted">
              Showing {filteredItems.length} verified demo milestone(s)
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {projectTypes.map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => setFilterType(type)}
                className={`rounded-lg px-2.5 py-1 text-xs font-semibold border transition-colors cursor-pointer ${
                  filterType === type
                    ? 'bg-mit-violet-600 text-white border-mit-violet-600'
                    : 'bg-white text-mit-slate border-mit-border hover:bg-slate-50'
                }`}
              >
                {type}
              </button>
            ))}
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-3.5">
          {filteredItems.length > 0 ? (
            [...filteredItems].reverse().map((item) => (
              <article
                key={item.id}
                className="rounded-xl border border-mit-border bg-mit-canvas/40 p-4 space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-mit-purple-800 bg-mit-violet-50 border border-mit-violet-100 rounded-full px-2.5 py-0.5">
                    <Award className="w-3 h-3" />
                    {item.type}
                  </span>
                  <span className="text-xs font-semibold text-mit-muted">{item.semesterCode}</span>
                </div>
                <h3 className="text-sm font-bold text-mit-ink">{item.title}</h3>
                <p className="text-xs text-mit-slate">{item.outcome}</p>
              </article>
            ))
          ) : (
            <div className="md:col-span-2 rounded-xl border border-dashed border-mit-border bg-mit-canvas/40 p-4 text-xs text-mit-muted">
              No projects, internships, or achievements recorded yet.
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

export default ProjectsAndJourney;
