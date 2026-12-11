import {
  ArrowLeftRight,
  BarChart3,
  BookOpenCheck,
  Briefcase,
  Building2,
  ClipboardCheck,
  FolderKanban,
  GraduationCap,
  LayoutDashboard,
  Route,
  ShieldCheck,
  SlidersHorizontal,
  Target,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { Link, NavLink } from 'react-router-dom';
import { ROLE_META, ROLE_NAVIGATION } from '../../config/navigationConfig';

const ICON_MAP = {
  LayoutDashboard,
  ClipboardCheck,
  Target,
  Route,
  FolderKanban,
  UserCheck,
  Users,
  Building2,
  SlidersHorizontal,
  ShieldCheck,
  BarChart3,
  GraduationCap,
  Briefcase,
};

function SidebarContent({ roleId, onNavigate }) {
  const roleMeta = ROLE_META[roleId];
  const navItems = ROLE_NAVIGATION[roleId] || [];

  return (
    <div className="flex flex-col h-full">
      {/* Role Header Badge */}
      <div className="px-3 pt-3 pb-3 border-b border-mit-border">
        <span className={`inline-flex items-center text-[11px] font-semibold border rounded-full px-2.5 py-0.5 ${roleMeta.badgeClass}`}>
          {roleMeta.portalTitle}
        </span>
        <div className="mt-2 text-xs text-mit-muted">
          {roleMeta.demoUserLabel} · {roleMeta.demoSubLabel}
        </div>
      </div>

      {/* Primary Role Navigation */}
      <nav aria-label={`${roleMeta.label} navigation`} className="flex-1 p-2.5 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const IconComponent = ICON_MAP[item.icon] || LayoutDashboard;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={onNavigate}
              className={({ isActive }) =>
                `flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm transition-colors ${
                  isActive
                    ? 'bg-mit-violet-50 text-mit-purple-800 font-semibold'
                    : 'text-mit-slate hover:bg-slate-50 hover:text-mit-ink font-medium'
                }`
              }
            >
              <IconComponent className="w-4 h-4 shrink-0" />
              <span className="truncate">{item.label}</span>
            </NavLink>
          );
        })}

        <div className="pt-3 mt-3 border-t border-mit-border">
          <div className="px-3 pb-1.5 text-[10px] font-semibold uppercase tracking-wider text-mit-muted">
            Showcase &amp; Evidence
          </div>
          <NavLink
            to="/case-studies"
            onClick={onNavigate}
            className={({ isActive }) =>
              `flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm transition-colors ${
                isActive
                  ? 'bg-mit-violet-50 text-mit-purple-800 font-semibold'
                  : 'text-mit-slate hover:bg-slate-50 hover:text-mit-ink font-medium'
              }`
            }
          >
            <BookOpenCheck className="w-4 h-4 shrink-0" />
            <span className="truncate">Case Studies (4 Years)</span>
          </NavLink>
        </div>
      </nav>

      {/* Bottom Action CTA modeled after SparkTrack rounded purple button */}
      <div className="p-3 border-t border-mit-border">
        <Link
          to="/"
          onClick={onNavigate}
          className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-mit-violet-600 hover:bg-mit-purple-800 text-white text-sm font-semibold px-4 py-2.5 transition-colors shadow-xs"
        >
          <ArrowLeftRight className="w-4 h-4" />
          Switch Role / Home
        </Link>
      </div>
    </div>
  );
}

function RoleSidebar({ roleId, mobileOpen, onCloseMobile }) {
  return (
    <>
      {/* Desktop Floating White Sidebar Card */}
      <aside className="hidden lg:block w-64 shrink-0">
        <div className="mit-sidebar-card sticky top-20 max-h-[calc(100vh-6rem)] flex flex-col overflow-hidden">
          <SidebarContent roleId={roleId} />
        </div>
      </aside>

      {/* Mobile / Tablet Slide-Over Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-mit-purple-950/40 backdrop-blur-[1px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative w-72 max-w-[85vw] bg-white h-full shadow-xl flex flex-col z-10">
            <div className="flex items-center justify-between px-4 py-3 border-b border-mit-border">
              <span className="text-sm font-bold text-mit-ink">MIT-ADT ELEVATE</span>
              <button
                type="button"
                onClick={onCloseMobile}
                aria-label="Close navigation menu"
                className="p-1.5 rounded-lg text-mit-muted hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto">
              <SidebarContent roleId={roleId} onNavigate={onCloseMobile} />
            </div>
          </aside>
        </div>
      )}
    </>
  );
}

export default RoleSidebar;
