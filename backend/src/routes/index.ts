import { Router } from 'express';
import authRoutes from './auth.routes';
import {
  ADMIN_ROLES,
  STAFF_ROLES,
  authenticate,
  authorizeRoles,
} from '../middleware/auth';
import { validateBody } from '../middleware/validate';
import { uploadMiddleware } from '../middleware/upload';
import { createAdminUserSchema } from '../validators/auth.validator';
import {
  acceptOfferSchema,
  approveApplicationSchema,
  createBatchSchema,
  createInternSchema,
  createProgramSchema,
  offerLetterSchema,
  rejectApplicationSchema,
  sendInternEmailSchema,
  updateInternSchema,
  updateSettingsSchema,
} from '../validators/admin.validator';
import * as adminCtrl from '../controllers/admin.controller';
import * as internshipCtrl from '../controllers/internship.controller';
import * as docCtrl from '../controllers/document.controller';
import * as courseCtrl from '../controllers/course.controller';
import * as assignCtrl from '../controllers/assignment.controller';
import * as mentorCtrl from '../controllers/mentor.controller';
import * as certCtrl from '../controllers/certificate.controller';
import * as notifCtrl from '../controllers/notification.controller';
import * as studentCtrl from '../controllers/student.controller';
import * as webinarCtrl from '../controllers/webinar.controller';
import webinarRoutes from './webinar.routes';

const router = Router();

// Public Auth, Certificate Verification & Webinar Opt-Out
router.use('/auth', authRoutes);
router.get('/certificates/verify/:id', certCtrl.verifyCertificatePublic);
router.get('/webinars/unsubscribe/:token', webinarCtrl.getUnsubscribeInfo);
router.post('/webinars/unsubscribe/:token', webinarCtrl.confirmUnsubscribe);

// Authenticated routes below
router.use(authenticate);

// Admin Overview, Analytics, Interns, Users, Settings, Audit Logs
router.get('/admin/dashboard', authorizeRoles(...ADMIN_ROLES), adminCtrl.getAdminDashboard);
router.get('/admin/analytics', authorizeRoles(...ADMIN_ROLES), adminCtrl.getAdminAnalytics);
// Internship Applications Review (submitted publicly via /api/auth/apply)
router.get('/admin/applications', authorizeRoles(...ADMIN_ROLES), adminCtrl.listApplications);
router.post(
  '/admin/applications/:id/approve',
  authorizeRoles(...ADMIN_ROLES),
  validateBody(approveApplicationSchema),
  adminCtrl.approveApplication
);
router.post(
  '/admin/applications/:id/reject',
  authorizeRoles(...ADMIN_ROLES),
  validateBody(rejectApplicationSchema),
  adminCtrl.rejectApplication
);

router.get('/admin/interns', authorizeRoles(...STAFF_ROLES), adminCtrl.listInterns);
router.post(
  '/admin/interns',
  authorizeRoles(...ADMIN_ROLES),
  validateBody(createInternSchema),
  adminCtrl.createIntern
);
router.get('/admin/interns/:id', authorizeRoles(...STAFF_ROLES), adminCtrl.getInternDetail);
router.patch(
  '/admin/interns/:id',
  authorizeRoles(...ADMIN_ROLES),
  validateBody(updateInternSchema),
  adminCtrl.updateIntern
);
router.post(
  '/admin/interns/:id/approve-completion',
  authorizeRoles(...ADMIN_ROLES),
  adminCtrl.approveInternCompletion
);
router.post(
  '/admin/interns/:id/reset-password',
  authorizeRoles(...ADMIN_ROLES),
  adminCtrl.resetInternPasswordByAdmin
);
router.post(
  '/admin/interns/:id/send-email',
  authorizeRoles(...ADMIN_ROLES),
  validateBody(sendInternEmailSchema),
  adminCtrl.sendEmailToIntern
);
router.get('/admin/users', authorizeRoles('SUPER_ADMIN'), adminCtrl.listAdminUsers);
router.post(
  '/admin/users',
  authorizeRoles('SUPER_ADMIN'),
  validateBody(createAdminUserSchema),
  adminCtrl.createAdminUser
);
router.get('/admin/audit-logs', authorizeRoles(...ADMIN_ROLES), adminCtrl.listAuditLogs);

// Webinar & Event Invitation Manager
router.use('/admin/webinars', webinarRoutes);

// Settings
router.get('/settings', authorizeRoles(...STAFF_ROLES), adminCtrl.getSettings);
router.patch(
  '/settings',
  authorizeRoles(...ADMIN_ROLES),
  validateBody(updateSettingsSchema),
  adminCtrl.updateSettings
);

// Internship Programs, Batches, Attendance
router.get('/internships', authorizeRoles(...STAFF_ROLES, 'STUDENT'), internshipCtrl.listPrograms);
router.post(
  '/internships',
  authorizeRoles(...ADMIN_ROLES),
  validateBody(createProgramSchema),
  internshipCtrl.createProgram
);
router.patch('/internships/:id', authorizeRoles(...ADMIN_ROLES), internshipCtrl.updateProgram);

router.get('/batches', authorizeRoles(...STAFF_ROLES, 'STUDENT'), internshipCtrl.listBatches);
router.post(
  '/batches',
  authorizeRoles(...ADMIN_ROLES),
  validateBody(createBatchSchema),
  internshipCtrl.createBatch
);
router.patch('/batches/:id', authorizeRoles(...ADMIN_ROLES), internshipCtrl.updateBatch);

router.get('/attendance', authorizeRoles(...STAFF_ROLES), internshipCtrl.listAttendance);
router.post('/attendance', authorizeRoles(...STAFF_ROLES), internshipCtrl.recordAttendance);

// Courses, Modules, Lessons, Progress, Enrollments
router.get('/courses', courseCtrl.listCourses);
router.post('/courses', authorizeRoles(...ADMIN_ROLES), courseCtrl.createCourse);
router.post('/courses/provision-catalog', authorizeRoles(...ADMIN_ROLES), courseCtrl.provisionCourseCatalog);
router.get('/courses/:id', courseCtrl.getCourseDetail);
router.patch('/courses/:id', authorizeRoles(...ADMIN_ROLES), courseCtrl.updateCourse);
router.post('/courses/:id/modules', authorizeRoles(...ADMIN_ROLES), courseCtrl.createModule);
router.patch('/courses/:id/modules/:moduleId', authorizeRoles(...ADMIN_ROLES), courseCtrl.updateModule);
router.delete('/courses/:id/modules/:moduleId', authorizeRoles(...ADMIN_ROLES), courseCtrl.deleteModule);
router.post('/courses/:id/lessons', authorizeRoles(...ADMIN_ROLES), courseCtrl.createLesson);
router.patch('/courses/:id/lessons/:lessonId', authorizeRoles(...ADMIN_ROLES), courseCtrl.updateLesson);
router.delete('/courses/:id/lessons/:lessonId', authorizeRoles(...ADMIN_ROLES), courseCtrl.deleteLesson);
router.post('/courses/:id/tasks', authorizeRoles(...ADMIN_ROLES), courseCtrl.addTaskBlueprint);
router.delete('/courses/:id/tasks/:taskId', authorizeRoles(...ADMIN_ROLES), courseCtrl.deleteTaskBlueprint);
router.post('/courses/:id/sync-tasks', authorizeRoles(...ADMIN_ROLES), courseCtrl.syncCourseTasksToEnrolled);
router.post('/courses/:id/assign', authorizeRoles(...ADMIN_ROLES), courseCtrl.assignCourse);
router.post(
  '/courses/:id/lessons/:lessonId/complete',
  authorizeRoles('STUDENT'),
  courseCtrl.completeLesson
);
router.post(
  '/courses/:id/lessons/:lessonId/quiz',
  authorizeRoles('STUDENT'),
  courseCtrl.submitLessonQuiz
);
router.post(
  '/courses/:id/lessons/:lessonId/bookmark',
  authorizeRoles('STUDENT'),
  courseCtrl.toggleLessonBookmark
);
router.patch(
  '/courses/:id/lessons/:lessonId/notes',
  authorizeRoles('STUDENT'),
  courseCtrl.saveLessonNotes
);

// Assignments, Submissions, Evaluations
router.get('/assignments', assignCtrl.listAssignments);
router.post('/assignments', authorizeRoles(...STAFF_ROLES), assignCtrl.createAssignment);
router.patch('/assignments/:id', authorizeRoles(...STAFF_ROLES), assignCtrl.updateAssignment);

router.get('/submissions', assignCtrl.listSubmissions);
router.post(
  '/submissions',
  authorizeRoles('STUDENT'),
  uploadMiddleware.array('files', 5),
  assignCtrl.submitAssignment
);
router.patch(
  '/submissions/:id/review',
  authorizeRoles(...STAFF_ROLES),
  assignCtrl.reviewSubmission
);
router.get('/evaluations', assignCtrl.listEvaluations);

// Documents & Offer Letters
router.get('/documents', docCtrl.listDocuments);
router.post(
  '/documents/offer-letter',
  authorizeRoles(...ADMIN_ROLES),
  validateBody(offerLetterSchema),
  docCtrl.generateOfferLetter
);
router.post(
  '/documents/upload',
  authorizeRoles(...STAFF_ROLES),
  uploadMiddleware.single('file'),
  docCtrl.uploadDocument
);
router.post(
  '/documents/provision-learning-materials',
  authorizeRoles(...ADMIN_ROLES),
  docCtrl.provisionLearningMaterials
);
router.get('/documents/:id', docCtrl.getDocumentMetadata);
router.get('/documents/:id/download', docCtrl.downloadDocumentFile);
router.post(
  '/documents/:id/accept-offer',
  authorizeRoles('STUDENT'),
  validateBody(acceptOfferSchema),
  docCtrl.acceptOfferLetter
);

// Mentors & Career Guidance
router.get('/mentors', authorizeRoles(...STAFF_ROLES), mentorCtrl.listMentors);
router.post('/mentors', authorizeRoles(...ADMIN_ROLES), mentorCtrl.createMentor);
router.patch('/mentors/:id', authorizeRoles(...ADMIN_ROLES), mentorCtrl.updateMentor);
router.get('/mentor/dashboard', authorizeRoles('MENTOR'), mentorCtrl.getMentorDashboard);

router.get('/career', mentorCtrl.listCareerResources);
router.get('/career/workspace', mentorCtrl.getCareerWorkspace);
router.patch('/career/workspace', mentorCtrl.updateCareerWorkspace);
router.post(
  '/career/provision-starter-library',
  authorizeRoles(...ADMIN_ROLES),
  mentorCtrl.provisionCareerResources
);
router.post('/career', authorizeRoles(...STAFF_ROLES), mentorCtrl.createCareerResource);
router.patch('/career/:id', authorizeRoles(...STAFF_ROLES), mentorCtrl.updateCareerResource);
router.delete('/career/:id', authorizeRoles(...STAFF_ROLES), mentorCtrl.deleteCareerResource);

// Certificates
router.get(
  '/certificates/eligibility/:internId',
  authorizeRoles(...ADMIN_ROLES),
  certCtrl.checkCertificateEligibility
);
router.post('/certificates/generate', authorizeRoles(...ADMIN_ROLES), certCtrl.generateCertificate);
router.get('/certificates', certCtrl.listCertificates);
router.get('/certificates/:id/download', certCtrl.downloadCertificatePdf);
router.post('/certificates/:id/revoke', authorizeRoles(...ADMIN_ROLES), certCtrl.revokeCertificate);

// Student Dashboard & Profile
router.get('/student/dashboard', authorizeRoles('STUDENT'), studentCtrl.getStudentDashboard);
router.patch('/student/profile', authorizeRoles('STUDENT'), studentCtrl.updateStudentProfile);

// Notifications
router.get('/notifications', notifCtrl.listNotifications);
router.patch('/notifications/read-all', notifCtrl.markAllNotificationsRead);
router.patch('/notifications/:id/read', notifCtrl.markNotificationRead);

export default router;
