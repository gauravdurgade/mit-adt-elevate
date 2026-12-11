import { createContext, useContext, useEffect, useState } from 'react';
import { ROLE_IDS, ROLE_META } from '../config/navigationConfig';

const ROLE_STORAGE_KEY = 'mit_adt_elevate_active_role_v1';

const RoleAuthContext = createContext(null);

export function RoleAuthProvider({ children }) {
  const [activeRole, setActiveRole] = useState(() => {
    try {
      const saved = localStorage.getItem(ROLE_STORAGE_KEY);
      if (saved && ROLE_META[saved]) {
        return saved;
      }
    } catch {
      // Ignore storage access errors in restricted environments
    }
    return ROLE_IDS.STUDENT;
  });

  useEffect(() => {
    try {
      localStorage.setItem(ROLE_STORAGE_KEY, activeRole);
    } catch {
      // Ignore storage write errors
    }
  }, [activeRole]);

  const selectRole = (roleId) => {
    if (ROLE_META[roleId]) {
      setActiveRole(roleId);
    }
  };

  const resetRoleSession = () => {
    setActiveRole(ROLE_IDS.STUDENT);
    try {
      localStorage.removeItem(ROLE_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  };

  const value = {
    activeRole,
    activeRoleMeta: ROLE_META[activeRole] || ROLE_META.student,
    selectRole,
    resetRoleSession,
  };

  return <RoleAuthContext.Provider value={value}>{children}</RoleAuthContext.Provider>;
}

export function useRoleAuth() {
  const context = useContext(RoleAuthContext);
  if (!context) {
    throw new Error('useRoleAuth must be used within a RoleAuthProvider');
  }
  return context;
}
