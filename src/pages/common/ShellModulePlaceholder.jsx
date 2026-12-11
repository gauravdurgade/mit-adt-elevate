import { ArrowRight, Compass, Layers } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { ROLE_META, ROLE_NAVIGATION } from '../../config/navigationConfig';

/**
 * Honest Phase 2 route verification card inside each role's layout shell.
 * Confirms role routing, sidebar navigation, and layout framing without dead buttons.
 */
function ShellModulePlaceholder({ roleId }) {
  const location = useLocation();
  const roleMeta = ROLE_META[roleId];
  const navItems = ROLE_NAVIGATION[roleId] || [];
  const activeItem = navItems.find((item) => item.path === location.pathname) || navItems[0];

  return (
    <div className="space-y-5">
      <div className="mit-card p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className={`text-xs font-semibold border rounded-full px-2.5 py-0.5 ${roleMeta.badgeClass}`}>
                {roleMeta.portalTitle}
              </span>
              <span className="text-xs font-mono text-mit-muted bg-slate-100 rounded-md px-2 py-0.5">
                {location.pathname}
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-mit-ink pt-1">
              {activeItem?.label || roleMeta.portalTitle}
            </h1>
          </div>

          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-mit-purple-800 bg-mit-violet-50 border border-mit-violet-100 rounded-full px-3 py-1">
            <Layers className="w-3.5 h-3.5" />
            Phase 2 Shell · Full UI in {activeItem?.phase || roleMeta.plannedPhase}
          </span>
        </div>

        <p className="text-sm text-mit-slate leading-relaxed max-w-3xl">
          {activeItem?.summary}
        </p>

        <div className="rounded-xl border border-mit-border bg-mit-canvas/60 p-4 text-xs sm:text-sm text-mit-slate">
          <strong className="text-mit-ink">Phase 2 Navigation Check:</strong> The shared header, role switcher, floating sidebar, and responsive mobile drawer are active for the <strong>{roleMeta.label}</strong> workspace. Detailed charts, tables, and interactive workflows for this module will be added in <strong>{activeItem?.phase || roleMeta.plannedPhase}</strong> after Phase 2 approval.
        </div>
      </div>

      {/* Working Quick Links to Other Routes in This Role */}
      <div className="mit-card p-5 space-y-3">
        <div className="flex items-center gap-2 text-sm font-semibold text-mit-ink">
          <Compass className="w-4 h-4 text-mit-violet-600" />
          Navigate {roleMeta.label} Routes
        </div>
        <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-2.5">
          {navItems.map((item) => {
            const isCurrent = item.path === location.pathname;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`rounded-xl border px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs sm:text-sm transition-colors ${
                  isCurrent
                    ? 'bg-mit-violet-50 border-mit-violet-100 text-mit-purple-800 font-semibold'
                    : 'bg-white border-mit-border hover:border-mit-violet-500/40 hover:bg-slate-50 text-mit-slate'
                }`}
              >
                <span className="truncate">{item.label}</span>
                <ArrowRight className="w-3.5 h-3.5 shrink-0" />
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default ShellModulePlaceholder;
