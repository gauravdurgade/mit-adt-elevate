import { Lock, RotateCcw, Users } from 'lucide-react';
import AdminContextBar from '../../components/admin/AdminContextBar';
import { SCHOOL_BY_ID } from '../../config/schoolsConfig';
import { useEcosystem } from '../../context/EcosystemContext';

function FacultyAndSettings() {
  const { facultyCoordinators, resetAllDemoData } = useEcosystem();

  const roleMatrix = [
    {
      role: 'Student',
      prototypeScope: 'Inspect demo student profiles, historical snapshots, and enroll/complete demo trainings.',
      productionNote: 'University SSO + student-scoped read/write APIs.',
    },
    {
      role: 'Administrator (Dept. and Central)',
      prototypeScope: 'Inspect institutional aggregates and edit browser-local configurable competency rules.',
      productionNote: 'MFA + server-side RBAC + mentor-approved policy versioning.',
    },
    {
      role: 'Training & Placement',
      prototypeScope: 'Cross-School readiness & training requirement views.',
      productionNote: 'Placement cell RBAC + verified employer/drive data.',
    },
  ];

  return (
    <div className="space-y-5">
      <AdminContextBar
        title="Faculty Coordinators & Platform Settings"
        subtitle="Illustrative School coordinator placeholders, simulated access boundary notice, and demo-state reset."
        showSemesterFilter={false}
      />

      {/* Security & LocalStorage Boundary Notice */}
      <section className="rounded-xl border border-amber-200 bg-amber-50/85 p-4 text-xs sm:text-sm text-amber-950 space-y-1">
        <div className="font-bold flex items-center gap-2">
          <Lock className="w-4 h-4" />
          Prototype Access &amp; Browser-Local Persistence Notice
        </div>
        <p>
          Role switching in STUDENTPULSE simulates access client-side for demonstration only. Any configuration edits or demo enrollments are stored exclusively in this browser&apos;s <code className="bg-amber-100 px-1 rounded">localStorage</code> and do not synchronize across devices. Production deployment would require real authentication and server-side authorization.
        </p>
      </section>

      {/* Generic Demo Faculty Coordinators */}
      <section className="mit-card p-5 space-y-3">
        <h2 className="text-base font-bold text-mit-ink flex items-center gap-2">
          <Users className="w-4 h-4 text-blue-700" />
          School Coordinator Roles (Illustrative Placeholders)
        </h2>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm border-collapse">
            <thead>
              <tr className="border-b border-mit-border text-mit-muted">
                <th className="py-2 pr-4 font-semibold">Coordinator Label (Demo)</th>
                <th className="py-2 px-3 font-semibold">Assigned School</th>
                <th className="py-2 px-3 font-semibold">Role</th>
                <th className="py-2 pl-3 font-semibold">Scope</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-mit-border">
              {facultyCoordinators.map((fac) => (
                <tr key={fac.id}>
                  <td className="py-2.5 pr-4 font-semibold text-mit-ink">{fac.name}</td>
                  <td className="py-2.5 px-3 text-mit-slate">
                    {SCHOOL_BY_ID[fac.schoolId]?.name || fac.schoolId}
                  </td>
                  <td className="py-2.5 px-3 text-mit-slate">{fac.role}</td>
                  <td className="py-2.5 pl-3 text-xs text-mit-muted">{fac.accessScope}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Role Access Matrix + Reset Control */}
      <section className="mit-card p-5 space-y-4">
        <h2 className="text-base font-bold text-mit-ink">Simulated Role Access Matrix</h2>
        <div className="grid md:grid-cols-3 gap-3.5">
          {roleMatrix.map((item) => (
            <div key={item.role} className="rounded-xl border border-mit-border bg-mit-canvas/40 p-3.5 space-y-1.5 text-xs">
              <div className="text-sm font-bold text-mit-ink">{item.role}</div>
              <p className="text-mit-slate">{item.prototypeScope}</p>
              <div className="pt-1 text-[11px] text-mit-muted border-t border-mit-border">
                <strong>Production:</strong> {item.productionNote}
              </div>
            </div>
          ))}
        </div>

        <div className="pt-3 border-t border-mit-border flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs text-mit-slate">
            Restore all configurable competency weights, proficiency cutoffs, cycles, and demo student interactions back to default prototype values:
          </div>
          <button
            type="button"
            onClick={resetAllDemoData}
            className="inline-flex items-center gap-1.5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold px-4 py-2 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset All Demo Data
          </button>
        </div>
      </section>
    </div>
  );
}

export default FacultyAndSettings;
