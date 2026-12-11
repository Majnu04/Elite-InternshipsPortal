import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider, useAuth } from './context/AuthContext';
import { getHomePathForRole, ProtectedRoute } from './components/shared/ProtectedRoute';
import { PortalLayout } from './layouts/PortalLayout';

// Auth & Verification
import { LoginPage } from './pages/auth/LoginPage';
import { ForgotPasswordPage } from './pages/auth/ForgotPasswordPage';
import { ResetPasswordPage } from './pages/auth/ResetPasswordPage';
import { VerifyCertificatePage } from './pages/verification/VerifyCertificatePage';

// Admin Pages
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { AdminAnalyticsPage } from './pages/admin/AdminAnalyticsPage';
import { AdminInternsPage } from './pages/admin/AdminInternsPage';
import { AdminInternDetailPage } from './pages/admin/AdminInternDetailPage';
import { AdminProgramsPage, AdminBatchesPage } from './pages/admin/AdminProgramsBatchesPage';
import { AdminOfferLettersPage } from './pages/admin/AdminOfferLettersPage';
import { AdminCoursesPage, AdminCourseDetailPage } from './pages/admin/AdminCoursesPage';
import { AdminDocumentsPage } from './pages/admin/AdminDocumentsPage';
import { AdminAssignmentsPage } from './pages/admin/AdminAssignmentsPage';
import { AdminSubmissionsPage, AdminEvaluationsPage } from './pages/admin/AdminSubmissionsPage';
import { AdminMentorsPage, CareerGuidancePage } from './pages/admin/AdminMentorsPage';
import { AdminCertificatesPage } from './pages/admin/AdminCertificatesPage';
import {
  AdminAuditLogsPage,
  AdminSettingsPage,
  NotificationsPage,
} from './pages/admin/AdminSettingsAuditPage';

// Mentor Pages
import { MentorDashboardPage, MentorStudentsPage } from './pages/mentor/MentorDashboardPage';

// Student Pages
import { StudentDashboardPage } from './pages/student/StudentDashboardPage';
import { StudentCoursesPage, StudentCoursePlayerPage } from './pages/student/StudentCoursesPage';
import {
  StudentAssignmentsPage,
  StudentSubmissionsPage,
} from './pages/student/StudentAssignmentsPage';
import {
  ChangePasswordSettingsPage,
  StudentCertificatesPage,
  StudentDocumentsPage,
  StudentInternshipPage,
  StudentProfilePage,
} from './pages/student/StudentAccountPages';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 15000,
      retry: 1,
    },
  },
});

const RootRedirect: React.FC = () => {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user) return <Navigate to="/login" replace />;
  return <Navigate to={getHomePathForRole(user.role)} replace />;
};

export const App: React.FC = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<RootRedirect />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/reset-password" element={<ResetPasswordPage />} />
            <Route path="/verify-certificate" element={<VerifyCertificatePage />} />
            <Route path="/verify-certificate/:certificateId" element={<VerifyCertificatePage />} />

            {/* Admin Portal */}
            <Route
              path="/admin/*"
              element={
                <ProtectedRoute allowedRoles={['SUPER_ADMIN', 'ADMIN']}>
                  <PortalLayout>
                    <Routes>
                      <Route index element={<AdminDashboardPage />} />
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
                      <Route path="documents" element={<AdminDocumentsPage />} />
                      <Route path="offer-letters" element={<AdminOfferLettersPage />} />
                      <Route path="certificates" element={<AdminCertificatesPage />} />
                      <Route path="analytics" element={<AdminAnalyticsPage />} />
                      <Route path="notifications" element={<NotificationsPage />} />
                      <Route path="settings" element={<AdminSettingsPage />} />
                      <Route path="audit-logs" element={<AdminAuditLogsPage />} />
                      <Route path="*" element={<Navigate to="/admin" replace />} />
                    </Routes>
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
                  </PortalLayout>
                </ProtectedRoute>
              }
            />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </QueryClientProvider>
  );
};

export default App;
