import { CalendarCheck2 } from 'lucide-react';

function RecommendedFacultySessions({ sessions = [] }) {
  if (!Array.isArray(sessions) || sessions.length === 0) return null;

  return (
    <div className="space-y-2 pt-3 border-t border-mit-border">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="text-xs font-semibold uppercase tracking-wider text-mit-purple-800 flex items-center gap-1.5">
          <CalendarCheck2 className="w-3.5 h-3.5 text-mit-violet-600" />
          Recommended Faculty Sessions
        </div>
        <span className="text-[11px] text-mit-muted">College Development Sessions</span>
      </div>

      <div className="grid sm:grid-cols-3 gap-2.5">
        {sessions.map((session) => (
          <div
            key={session.id}
            className="rounded-xl border border-mit-violet-100 bg-mit-violet-50/45 p-3 space-y-1"
          >
            <div className="text-xs font-bold text-mit-ink leading-snug">{session.title}</div>
            <div className="text-[11px] font-medium text-mit-purple-800">{session.focus}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default RecommendedFacultySessions;
