import { BookOpenCheck, ChevronDown, Home, Menu } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import BrandLockup from '../common/BrandLockup';
import { ROLE_IDS, ROLE_META } from '../../config/navigationConfig';
import { useRoleAuth } from '../../context/RoleAuthContext';

function AppTopBar({ onOpenMobileMenu, showMenuToggle = true }) {
  const { activeRole, activeRoleMeta, selectRole } = useRoleAuth();
  const [roleMenuOpen, setRoleMenuOpen] = useState(false);
  const dropdownRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setRoleMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const handleRoleSwitch = (roleId) => {
    selectRole(roleId);
    setRoleMenuOpen(false);
    navigate(ROLE_META[roleId].defaultRoute);
  };

  return (
    <header className="mit-header-bar text-white sticky top-0 z-30 shadow-sm">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-2 sm:gap-3">
        <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
          {showMenuToggle && (
            <button
              type="button"
              onClick={onOpenMobileMenu}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 rounded-lg text-white/90 hover:bg-white/15 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
            >
              <Menu className="w-5 h-5" />
            </button>
          )}
          <BrandLockup variant="header" showSubtitle to="/" />
        </div>

        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <Link
            to="/case-studies"
            className="hidden md:inline-flex items-center gap-1.5 text-xs font-medium bg-white/12 hover:bg-white/20 border border-white/20 text-white rounded-lg px-3 py-1.5 transition-colors"
          >
            <BookOpenCheck className="w-3.5 h-3.5" />
            Case Studies
          </Link>

          <Link
            to="/"
            title="Role Selection Portal"
            className="hidden sm:inline-flex items-center gap-1.5 text-xs font-medium bg-white/12 hover:bg-white/20 border border-white/20 text-white rounded-lg px-2.5 py-1.5 transition-colors"
          >
            <Home className="w-3.5 h-3.5" />
            <span className="hidden xl:inline">Portal Home</span>
          </Link>

          {/* Role Switcher Dropdown */}
          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setRoleMenuOpen((prev) => !prev)}
              aria-expanded={roleMenuOpen}
              aria-haspopup="menu"
              className="inline-flex items-center gap-1.5 sm:gap-2 bg-white text-mit-ink hover:bg-mit-violet-50 rounded-lg px-2.5 sm:px-3 py-1.5 text-xs sm:text-sm font-semibold shadow-xs transition-colors cursor-pointer"
            >
              <span className="w-2 h-2 rounded-full bg-mit-violet-600 shrink-0" />
              <span className="sm:hidden">{activeRoleMeta.shortLabel}</span>
              <span className="hidden sm:inline">{activeRoleMeta.label}</span>
              <ChevronDown className={`w-4 h-4 text-mit-muted transition-transform ${roleMenuOpen ? 'rotate-180' : ''}`} />
            </button>

            {roleMenuOpen && (
              <div
                role="menu"
                className="absolute right-0 mt-2 w-64 bg-white rounded-xl border border-mit-border shadow-lg py-1.5 z-50 text-mit-ink"
              >
                <div className="px-3 py-1.5 border-b border-mit-border">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-mit-muted">
                    Switch Role View (Demo)
                  </div>
                </div>
                {Object.values(ROLE_IDS).map((roleId) => {
                  const meta = ROLE_META[roleId];
                  const isCurrent = activeRole === roleId;
                  return (
                    <button
                      key={roleId}
                      type="button"
                      role="menuitem"
                      onClick={() => handleRoleSwitch(roleId)}
                      className={`w-full text-left px-3 py-2 flex items-center justify-between gap-2 text-sm transition-colors cursor-pointer ${
                        isCurrent ? 'bg-mit-violet-50 text-mit-purple-800 font-semibold' : 'hover:bg-slate-50 text-mit-slate'
                      }`}
                    >
                      <div>
                        <div>{meta.label}</div>
                        <div className="text-[11px] text-mit-muted font-normal">{meta.portalTitle}</div>
                      </div>
                      {isCurrent && (
                        <span className="text-[10px] font-semibold bg-mit-violet-100 text-mit-purple-800 px-2 py-0.5 rounded-full">
                          Active
                        </span>
                      )}
                    </button>
                  );
                })}
                <div className="mt-1 pt-1 border-t border-mit-border px-2">
                  <Link
                    to="/"
                    onClick={() => setRoleMenuOpen(false)}
                    className="block w-full text-left px-2 py-1.5 text-xs font-medium text-mit-violet-600 hover:bg-mit-violet-50 rounded-lg"
                  >
                    Return to Role Selection Page →
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}

export default AppTopBar;
