import { Check } from 'lucide-react';

const JOURNEY_STEPS = [
  'Registration',
  'Initial Assessment',
  'School Recommendation',
  'Baseline Profile',
  'Semester Assessments',
  'Skill-Gap Analysis',
  'Development Plan',
  'Training & Activities',
  'Progress Monitoring',
  'Professional Profile',
];

function getActiveJourneyStepIndex(semesterNumber) {
  if (semesterNumber === 1) return 4; // Baseline through Sem I Assessment
  if (semesterNumber === 2) return 5; // Skill-Gap Analysis
  if (semesterNumber === 3 || semesterNumber === 4) return 7; // Development Plan + Training & Activities
  if (semesterNumber >= 5 && semesterNumber <= 7) return 8; // Progress Monitoring
  return 9; // Sem VIII: Professional Profile
}

function StudentJourneyTimeline({ semesterNumber }) {
  const activeStepIndex = getActiveJourneyStepIndex(semesterNumber);

  return (
    <div className="mit-card p-5 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-sm sm:text-base font-bold text-mit-ink">
            Proposed 10-Stage Student Journey
          </h2>
          <p className="text-xs text-mit-muted">
            Highlighted up to selected historical snapshot (Sem {semesterNumber})
          </p>
        </div>
        <span className="text-xs font-semibold text-mit-purple-800 bg-mit-violet-50 border border-mit-violet-100 rounded-full px-2.5 py-0.5">
          Stage {activeStepIndex + 1} of {JOURNEY_STEPS.length}
        </span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-5 lg:grid-cols-10 gap-2 pt-1">
        {JOURNEY_STEPS.map((step, index) => {
          const isCompleted = index < activeStepIndex;
          const isCurrent = index === activeStepIndex;

          return (
            <div
              key={step}
              className={`rounded-xl border p-2 text-center flex flex-col items-center justify-between gap-1.5 ${
                isCurrent
                  ? 'bg-mit-violet-50 border-mit-violet-600 text-mit-purple-800'
                  : isCompleted
                    ? 'bg-emerald-50/70 border-emerald-200 text-emerald-900'
                    : 'bg-slate-50/80 border-mit-border text-mit-muted'
              }`}
            >
              <span
                className={`w-5 h-5 rounded-full text-[10px] font-bold flex items-center justify-center ${
                  isCurrent
                    ? 'bg-mit-violet-600 text-white'
                    : isCompleted
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-200 text-slate-600'
                }`}
              >
                {isCompleted ? <Check className="w-3 h-3" /> : index + 1}
              </span>
              <span className="text-[11px] font-semibold leading-tight">{step}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default StudentJourneyTimeline;
