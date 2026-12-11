import PortalShell from './PortalShell';
import { ROLE_IDS } from '../../config/navigationConfig';

export function StudentLayout() {
  return <PortalShell roleId={ROLE_IDS.STUDENT} />;
}

export function AdminLayout() {
  return <PortalShell roleId={ROLE_IDS.ADMIN} />;
}

export function TnpLayout() {
  return <PortalShell roleId={ROLE_IDS.TNP} />;
}
