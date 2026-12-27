import React, { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Loader2 } from 'lucide-react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { getHomePathForRole, ProtectedRoute } from './components/shared/ProtectedRoute';
import { PortalLayout } from './layouts/PortalLayout';

// Keep primary entry screen eager for instant first paint
import { LoginPage } from './pages/auth/LoginPage';

const lazyNamed = <
  K extends string,
  T extends Record<K, React.ComponentType<any>>,
>(
  loader: () => Promise<T>,
  exportName: K
) => lazy(() => loader().then((m) => ({ default: m[exportName] })));

// Public / Auth secondary routes
const ApplyPage = lazyNamed(() => import('./pages/auth/ApplyPage'), 'ApplyPage');
const ForgotPasswordPage = lazyNamed(
  () => import('./pages/auth/ForgotPasswordPage'),
  'ForgotPasswordPage'
);
const ResetPasswordPage = lazyNamed(
  () => import('./pages/auth/ResetPasswordPage'),
  'ResetPasswordPage'
);
const VerifyCertificatePage = lazyNamed(
  () => import('./pages/verification/VerifyCertificatePage'),
  'VerifyCertificatePage'
);

// Admin Pages
const AdminDashboardPage = lazyNamed(
  () => import('./pages/admin/AdminDashboardPage'),
  'AdminDashboardPage'
);
const AdminAnalyticsPage = lazyNamed(
  () => import('./pages/admin/AdminAnalyticsPage'),
  'AdminAnalyticsPage'
);
const AdminInternsPage = lazyNamed(
  () => import('./pages/admin/AdminInternsPage'),
  'AdminInternsPage'
);
const AdminApplicationsPage = lazyNamed(
  () => import('./pages/admin/AdminApplicationsPage'),
  'AdminApplicationsPage'
);
const AdminInternDetailPage = lazyNamed(
  () => import('./pages/admin/AdminInternDetailPage'),
  'AdminInternDetailPage'
);
const AdminProgramsPage = lazyNamed(
  () => import('./pages/admin/AdminProgramsBatchesPage'),
  'AdminProgramsPage'
);
const AdminBatchesPage = lazyNamed(
  () => import('./pages/admin/AdminProgramsBatchesPage'),
  'AdminBatchesPage'
);
const AdminOfferLettersPage = lazyNamed(
  () => import('./pages/admin/AdminOfferLettersPage'),
  'AdminOfferLettersPage'
);
const AdminCoursesPage = lazyNamed(
  () => import('./pages/admin/AdminCoursesPage'),
  'AdminCoursesPage'
);
const AdminCourseDetailPage = lazyNamed(
  () => import('./pages/admin/AdminCoursesPage'),
  'AdminCourseDetailPage'
);
const AdminDocumentsPage = lazyNamed(
  () => import('./pages/admin/AdminDocumentsPage'),
  'AdminDocumentsPage'
);
const AdminAssignmentsPage = lazyNamed(
  () => import('./pages/admin/AdminAssignmentsPage'),
  'AdminAssignmentsPage'
);
const AdminSubmissionsPage = lazyNamed(
  () => import('./pages/admin/AdminSubmissionsPage'),
  'AdminSubmissionsPage'
);
const AdminEvaluationsPage = lazyNamed(
  () => import('./pages/admin/AdminSubmissionsPage'),
  'AdminEvaluationsPage'
);
const AdminMentorsPage = lazyNamed(
  () => import('./pages/admin/AdminMentorsPage'),
  'AdminMentorsPage'
);
const CareerGuidancePage = lazyNamed(
  () => import('./pages/career/CareerGuidancePage'),
  'CareerGuidancePage'
);
const AdminCertificatesPage = lazyNamed(
  () => import('./pages/admin/AdminCertificatesPage'),
  'AdminCertificatesPage'
);
const WebinarManagerPage = lazyNamed(
  () => import('./pages/admin/webinars/WebinarManagerPage'),
  'WebinarManagerPage'
);
const WebinarPreferencesPage = lazyNamed(
  () => import('./pages/verification/WebinarPreferencesPage'),
  'WebinarPreferencesPage'
);
const AdminAuditLogsPage = lazyNamed(
  () => import('./pages/admin/AdminSettingsAuditPage'),
  'AdminAuditLogsPage'
);
const AdminSettingsPage = lazyNamed(
  () => import('./pages/admin/AdminSettingsAuditPage'),
  'AdminSettingsPage'
);
const NotificationsPage = lazyNamed(
  () => import('./pages/admin/AdminSettingsAuditPage'),
  'NotificationsPage'
);

// Mentor Pages
const MentorDashboardPage = lazyNamed(
  () => import('./pages/mentor/MentorDashboardPage'),
  'MentorDashboardPage'
);
const MentorStudentsPage = lazyNamed(
  () => import('./pages/mentor/MentorDashboardPage'),
  'MentorStudentsPage'
);

// Student Pages
const StudentDashboardPage = lazyNamed(
  () => import('./pages/student/StudentDashboardPage'),
  'StudentDashboardPage'
);
const StudentCoursesPage = lazyNamed(
  () => import('./pages/student/StudentCoursesPage'),
  'StudentCoursesPage'
);
const StudentCoursePlayerPage = lazyNamed(
  () => import('./pages/student/StudentCoursesPage'),
  'StudentCoursePlayerPage'
);
const StudentAssignmentsPage = lazyNamed(
  () => import('./pages/student/StudentAssignmentsPage'),
  'StudentAssignmentsPage'
);
const StudentSubmissionsPage = lazyNamed(
  () => import('./pages/student/StudentAssignmentsPage'),
  'StudentSubmissionsPage'
);
const ChangePasswordSettingsPage = lazyNamed(
  () => import('./pages/student/StudentAccountPages'),
  'ChangePasswordSettingsPage'
);
const StudentCertificatesPage = lazyNamed(
  () => import('./pages/student/StudentAccountPages'),
  'StudentCertificatesPage'
);
const StudentDocumentsPage = lazyNamed(
  () => import('./pages/student/StudentAccountPages'),
  'StudentDocumentsPage'
);
const StudentInternshipPage = lazyNamed(
  () => import('./pages/student/StudentAccountPages'),
  'StudentInternshipPage'
);
const StudentProfilePage = lazyNamed(
  () => import('./pages/student/StudentAccountPages'),
  'StudentProfilePage'
);

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      gcTime: 5 * 60_000,
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

const RouteLoader: React.FC<{ label?: string }> = ({ label = 'Loading Elite CareerHub...' }) => (
  <div className="flex min-h-[40vh] flex-col items-center justify-center gap-3 text-center">
    <Loader2 className="h-7 w-7 animate-spin text-[#2563EB]" />
    <p className="text-xs font-medium text-[#9CA3AF]">{label}</p>
  </div>
);

const ScrollToTop: React.FC = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname]);
  return null;
};

const RootRedirect: React.FC = () => {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#020617]">
        <RouteLoader label="Verifying portal session..." />
      </div>
    );
  }
  if (!user) return <Navigate to="/login" replace />;
  return <Navigate to={getHomePathForRole(user.role)} replace />;
};

export const App: React.FC = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <BrowserRouter>
          <ScrollToTop />
          <Suspense
            fallback={
              <div className="flex min-h-screen items-center justify-center bg-[#020617]">
                <RouteLoader />
              </div>
            }
          >
            <Routes>
              <Route path="/" element={<RootRedirect />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/apply" element={<ApplyPage />} />
              <Route path="/forgot-password" element={<ForgotPasswordPage />} />
              <Route path="/reset-password" element={<ResetPasswordPage />} />
              <Route path="/verify-certificate" element={<VerifyCertificatePage />} />
              <Route path="/verify-certificate/:certificateId" element={<VerifyCertificatePage />} />
              <Route path="/webinar-preferences" element={<WebinarPreferencesPage />} />
              <Route path="/webinar-preferences/:token" element={<WebinarPreferencesPage />} />

              {/* Admin Portal */}
              <Route
                path="/admin/*"
                element={
                  <ProtectedRoute allowedRoles={['SUPER_ADMIN', 'ADMIN']}>
                    <PortalLayout>
                      <Suspense fallback={<RouteLoader />}>
                        <Routes>
                          <Route index element={<AdminDashboardPage />} />
                          <Route path="applications" element={<AdminApplicationsPage />} />
                          <Route path="interns" element={<AdminInternsPage />} />
                          <Route path="interns/:id" element={<AdminInternDetailPage />} />
                          <Route path="programs" element={<AdminProgramsPage />} />
                          <Route path="batches" element={<AdminBatchesPage />} />
                          <Route path="courses" element={<AdminCoursesPage />} />
                          <Route path="courses/:id" element={<AdminCourseDetailPage />} />
                          <Route
                            path="materials"
                            element={
                              <AdminDocumentsPage
                                defaultCategory="Learning Notes"
                                title="Learning Materials"
                                showStarterMaterials
                              />
                            }
                          />
                          <Route path="assignments" element={<AdminAssignmentsPage />} />
                          <Route path="submissions" element={<AdminSubmissionsPage />} />
                          <Route path="evaluations" element={<AdminEvaluationsPage />} />
                          <Route path="mentors" element={<AdminMentorsPage />} />
                          <Route path="career" element={<CareerGuidancePage />} />
                          <Route path="webinars" element={<WebinarManagerPage />} />
                          <Route path="documents" element={<AdminDocumentsPage />} />
                          <Route path="offer-letters" element={<AdminOfferLettersPage />} />
                          <Route path="certificates" element={<AdminCertificatesPage />} />
                          <Route path="analytics" element={<AdminAnalyticsPage />} />
                          <Route path="notifications" element={<NotificationsPage />} />
                          <Route path="settings" element={<AdminSettingsPage />} />
                          <Route path="audit-logs" element={<AdminAuditLogsPage />} />
                          <Route path="*" element={<Navigate to="/admin" replace />} />
                        </Routes>
                      </Suspense>
                    </PortalLayout>
                  </ProtectedRoute>
                }
              />

              {/* Mentor Portal */}
              <Route
                path="/mentor/*"
                element={
                  <ProtectedRoute allowedRoles={['MENTOR']}>
                    <PortalLayout>
                      <Suspense fallback={<RouteLoader />}>
                        <Routes>
                          <Route index element={<MentorDashboardPage />} />
                          <Route path="students" element={<MentorStudentsPage />} />
                          <Route
                            path="students/:id"
                            element={<AdminInternDetailPage backTo="/mentor/students" />}
                          />
                          <Route path="assignments" element={<AdminAssignmentsPage />} />
                          <Route path="submissions" element={<AdminSubmissionsPage />} />
                          <Route path="career" element={<CareerGuidancePage />} />
                          <Route path="notifications" element={<NotificationsPage />} />
                          <Route path="settings" element={<ChangePasswordSettingsPage />} />
                          <Route path="*" element={<Navigate to="/mentor" replace />} />
                        </Routes>
                      </Suspense>
                    </PortalLayout>
                  </ProtectedRoute>
                }
              />

              {/* Student Portal */}
              <Route
                path="/student/*"
                element={
                  <ProtectedRoute allowedRoles={['STUDENT']}>
                    <PortalLayout>
                      <Suspense fallback={<RouteLoader />}>
                        <Routes>
                          <Route index element={<StudentDashboardPage />} />
                          <Route path="internship" element={<StudentInternshipPage />} />
                          <Route path="documents" element={<StudentDocumentsPage />} />
                          <Route path="courses" element={<StudentCoursesPage />} />
                          <Route path="courses/:id" element={<StudentCoursePlayerPage />} />
                          <Route path="assignments" element={<StudentAssignmentsPage />} />
                          <Route path="submissions" element={<StudentSubmissionsPage />} />
                          <Route path="career" element={<CareerGuidancePage />} />
                          <Route path="notifications" element={<NotificationsPage />} />
                          <Route path="certificates" element={<StudentCertificatesPage />} />
                          <Route path="profile" element={<StudentProfilePage />} />
                          <Route path="settings" element={<ChangePasswordSettingsPage />} />
                          <Route path="*" element={<Navigate to="/student" replace />} />
                        </Routes>
                      </Suspense>
                    </PortalLayout>
                  </ProtectedRoute>
                }
              />

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
        </BrowserRouter>
      </AuthProvider>
    </QueryClientProvider>
  );
};

export default App;
