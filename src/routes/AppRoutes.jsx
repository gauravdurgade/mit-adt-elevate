import { Suspense, lazy } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { AdminLayout, StudentLayout, TnpLayout } from '../components/layout/RoleLayouts';

const RolePortalLanding = lazy(() => import('../pages/public/RolePortalLanding'));
const NewStudentRegistration = lazy(() => import('../pages/public/NewStudentRegistration'));
const CaseStudiesGallery = lazy(() => import('../pages/caseStudies/CaseStudiesGallery'));
const LongitudinalCaseStudyView = lazy(() =>
  import('../pages/caseStudies/LongitudinalCaseStudyView')
);

const StudentDashboard = lazy(() => import('../pages/student/StudentDashboard'));
const CompetencyAssessments = lazy(() => import('../pages/student/CompetencyAssessments'));
const CompetenciesAndGaps = lazy(() => import('../pages/student/CompetenciesAndGaps'));
const LearningPathway = lazy(() => import('../pages/student/LearningPathway'));
const ProjectsAndJourney = lazy(() => import('../pages/student/ProjectsAndJourney'));
const ProfessionalProfile = lazy(() => import('../pages/student/ProfessionalProfile'));
const EditFreshersProfile = lazy(() => import('../pages/student/EditFreshersProfile'));

const AdminDashboard = lazy(() => import('../pages/admin/AdminDashboard'));
const SchoolsManagement = lazy(() => import('../pages/admin/SchoolsManagement'));
const StudentManagement = lazy(() => import('../pages/admin/StudentManagement'));
const CompetencyFramework = lazy(() => import('../pages/admin/CompetencyFramework'));
const AssessmentManagement = lazy(() => import('../pages/admin/AssessmentManagement'));
const InstitutionalAnalytics = lazy(() => import('../pages/admin/InstitutionalAnalytics'));
const FacultyAndSettings = lazy(() => import('../pages/admin/FacultyAndSettings'));

const TnpDashboard = lazy(() => import('../pages/tnp/TnpDashboard'));
const TnpStudentAnalytics = lazy(() => import('../pages/tnp/TnpStudentAnalytics'));
const TnpSkillGaps = lazy(() => import('../pages/tnp/TnpSkillGaps'));
const TnpTrainingPrograms = lazy(() => import('../pages/tnp/TnpTrainingPrograms'));
const TnpOpportunities = lazy(() => import('../pages/tnp/TnpOpportunities'));
const TnpPlacementReadiness = lazy(() => import('../pages/tnp/TnpPlacementReadiness'));
const TnpReports = lazy(() => import('../pages/tnp/TnpReports'));

function RouteLoadingFallback() {
  return (
    <div className="min-h-[40vh] flex items-center justify-center p-6">
      <div className="mit-card px-5 py-3 text-sm font-medium text-mit-slate">
        Loading STUDENTPULSE view...
      </div>
    </div>
  );
}

function AppRoutes() {
  return (
    <Suspense fallback={<RouteLoadingFallback />}>
      <Routes>
        {/* Public Role Selection, New Student Registration & Longitudinal Case Studies */}
        <Route path="/" element={<RolePortalLanding />} />
        <Route path="/register" element={<NewStudentRegistration />} />
        <Route path="/case-studies" element={<CaseStudiesGallery />} />
        <Route path="/case-studies/:studentId" element={<LongitudinalCaseStudyView />} />

        {/* Phase 4 Student Dashboard & Journey Routes */}
        <Route path="/student" element={<StudentLayout />}>
          <Route index element={<Navigate to="/student/dashboard" replace />} />
          <Route path="dashboard" element={<StudentDashboard />} />
          <Route path="assessments" element={<CompetencyAssessments />} />
          <Route path="competencies" element={<CompetenciesAndGaps />} />
          <Route path="pathway" element={<LearningPathway />} />
          <Route path="journey" element={<ProjectsAndJourney />} />
          <Route path="profile" element={<ProfessionalProfile />} />
          <Route path="edit-profile" element={<EditFreshersProfile />} />
          <Route path="*" element={<Navigate to="/student/dashboard" replace />} />
        </Route>

        {/* Phase 6 Admin Dashboard Routes */}
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<Navigate to="/admin/dashboard" replace />} />
          <Route path="dashboard" element={<AdminDashboard />} />
          <Route path="schools" element={<SchoolsManagement />} />
          <Route path="students" element={<StudentManagement />} />
          <Route path="framework" element={<CompetencyFramework />} />
          <Route path="assessments" element={<AssessmentManagement />} />
          <Route path="analytics" element={<InstitutionalAnalytics />} />
          <Route path="faculty" element={<FacultyAndSettings />} />
          <Route path="*" element={<Navigate to="/admin/dashboard" replace />} />
        </Route>

        {/* Phase 7 Training & Placement Routes */}
        <Route path="/tnp" element={<TnpLayout />}>
          <Route index element={<Navigate to="/tnp/dashboard" replace />} />
          <Route path="dashboard" element={<TnpDashboard />} />
          <Route path="students" element={<TnpStudentAnalytics />} />
          <Route path="analytics" element={<TnpSkillGaps />} />
          <Route path="training" element={<TnpTrainingPrograms />} />
          <Route path="opportunities" element={<TnpOpportunities />} />
          <Route path="readiness" element={<TnpPlacementReadiness />} />
          <Route path="reports" element={<TnpReports />} />
          <Route path="*" element={<Navigate to="/tnp/dashboard" replace />} />
        </Route>

        {/* Fallback to Role Selection Portal */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
}

export default AppRoutes;
