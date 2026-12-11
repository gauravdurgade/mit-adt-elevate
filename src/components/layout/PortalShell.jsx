import { useEffect, useState } from 'react';
import { Outlet } from 'react-router-dom';
import DemoDataBanner from '../common/DemoDataBanner';
import AppTopBar from './AppTopBar';
import RoleSidebar from './RoleSidebar';
import { useRoleAuth } from '../../context/RoleAuthContext';

function PortalShell({ roleId }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { activeRole, selectRole } = useRoleAuth();

  // Keep active role synchronized when navigating directly to a role URL
  useEffect(() => {
    if (roleId && activeRole !== roleId) {
      selectRole(roleId);
    }
  }, [roleId, activeRole, selectRole]);

  return (
    <div className="min-h-screen bg-mit-canvas flex flex-col">
      <AppTopBar onOpenMobileMenu={() => setMobileMenuOpen(true)} showMenuToggle />
      <DemoDataBanner compact />

      <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 py-5 sm:py-6 flex-1 flex gap-6 items-start">
        <RoleSidebar
          roleId={roleId}
          mobileOpen={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
        />

        <main className="flex-1 min-w-0">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default PortalShell;
