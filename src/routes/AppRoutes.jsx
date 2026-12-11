import { Suspense, lazy } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { AdminLayout, StudentLayout, TnpLayout } from '../components/layout/RoleLayouts';
import { ROLE_IDS, ROLE_NAVIGATION } from '../config/navigationConfig';

const RolePortalLanding = lazy(() => import('../pages/public/RolePortalLanding'));
const CaseStudiesEntry = lazy(() => import('../pages/caseStudies/CaseStudiesEntry'));
const ShellModulePlaceholder = lazy(() => import('../pages/common/ShellModulePlaceholder'));

const StudentDashboard = lazy(() => import('../pages/student/StudentDashboard'));
const CompetencyAssessments = lazy(() => import('../pages/student/CompetencyAssessments'));
const CompetenciesAndGaps = lazy(() => import('../pages/student/CompetenciesAndGaps'));
const LearningPathway = lazy(() => import('../pages/student/LearningPathway'));
const ProjectsAndJourney = lazy(() => import('../pages/student/ProjectsAndJourney'));
const ProfessionalProfile = lazy(() => import('../pages/student/ProfessionalProfile'));

function RouteLoadingFallback() {
  return (
    <div className="min-h-[40vh] flex items-center justify-center p-6">
      <div className="mit-card px-5 py-3 text-sm font-medium text-mit-slate">
        Loading MIT-ADT ELEVATE view...
      </div>
    </div>
  );
}

function AppRoutes() {
  return (
    <Suspense fallback={<RouteLoadingFallback />}>
      <Routes>
        {/* Public Role Selection & Case Studies Entry */}
        <Route path="/" element={<RolePortalLanding />} />
        <Route path="/case-studies" element={<CaseStudiesEntry />} />

        {/* Phase 4 Student Dashboard & Journey Routes */}
        <Route path="/student" element={<StudentLayout />}>
          <Route index element={<Navigate to="/student/dashboard" replace />} />
          <Route path="dashboard" element={<StudentDashboard />} />
          <Route path="assessments" element={<CompetencyAssessments />} />
          <Route path="competencies" element={<CompetenciesAndGaps />} />
          <Route path="pathway" element={<LearningPathway />} />
          <Route path="journey" element={<ProjectsAndJourney />} />
          <Route path="profile" element={<ProfessionalProfile />} />
          <Route path="*" element={<Navigate to="/student/dashboard" replace />} />
        </Route>

        {/* Admin Shell Routes (Phase 6) */}
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<Navigate to="/admin/dashboard" replace />} />
          {ROLE_NAVIGATION.admin.map((item) => (
            <Route
              key={item.path}
              path={item.path.replace('/admin/', '')}
              element={<ShellModulePlaceholder roleId={ROLE_IDS.ADMIN} />}
            />
          ))}
          <Route path="*" element={<Navigate to="/admin/dashboard" replace />} />
        </Route>

        {/* Training & Placement Shell Routes (Phase 7) */}
        <Route path="/tnp" element={<TnpLayout />}>
          <Route index element={<Navigate to="/tnp/dashboard" replace />} />
          {ROLE_NAVIGATION.tnp.map((item) => (
            <Route
              key={item.path}
              path={item.path.replace('/tnp/', '')}
              element={<ShellModulePlaceholder roleId={ROLE_IDS.TNP} />}
            />
          ))}
          <Route path="*" element={<Navigate to="/tnp/dashboard" replace />} />
        </Route>

        {/* Fallback to Role Selection Portal */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
}

export default AppRoutes;
