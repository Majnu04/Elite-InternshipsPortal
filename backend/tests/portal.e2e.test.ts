import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createApp } from '../src/app';
import { connectDatabase, disconnectDatabase } from '../src/config/db';
import { User } from '../src/models/User';
import { Setting } from '../src/models/Setting';
import { parseDurationWeeks } from '../src/services/courseAssignment.service';

const TEST_MONGO_URI =
  process.env.TEST_MONGODB_URI || 'mongodb://127.0.0.1:27099/elite_intern_portal_test';

describe('Elite CareerHub - Full End-to-End Integration Suite', () => {
  const app = createApp();

  let adminToken = '';
  let mentorToken = '';
  let student1Token = '';
  let student2Token = '';

  let mentorId = '';
  let programId = '';
  let batchId = '';
  let intern1Id = '';
  let intern2Id = '';
  let courseId = '';
  let moduleId = '';
  let lesson1Id = '';
  let lesson2Id = '';
  let assignmentId = '';
  let submissionId = '';
  let offerDocId = '';
  let certificateRecordId = '';
  let certificateCode = '';

  beforeAll(async () => {
    process.env.NODE_ENV = 'test';
    process.env.MONGODB_DB_NAME = 'elite_intern_portal_test';
    await connectDatabase(TEST_MONGO_URI);
    await mongoose.connection.dropDatabase();

    await Setting.create({
      key: 'platform',
      minCourseCompletionForCertificate: 50,
      minApprovedAssignmentsForCertificate: 1,
    });

    const passwordHash = await bcrypt.hash('AdminPass!2026', 10);
    await User.create({
      name: 'Super Admin',
      email: 'admin@elitedigitalsolutions.co.in',
      passwordHash,
      role: 'SUPER_ADMIN',
      isActive: true,
    });
  });

  afterAll(async () => {
    await mongoose.connection.dropDatabase();
    await disconnectDatabase();
  });

  it('1 & 4. Admin login succeeds and invalid credentials fail with 401', async () => {
    const badRes = await request(app)
      .post('/api/auth/login')
      .send({ email: 'admin@elitedigitalsolutions.co.in', password: 'WrongPassword!' });
    expect(badRes.status).toBe(401);

    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'admin@elitedigitalsolutions.co.in', password: 'AdminPass!2026' });
    expect(res.status).toBe(200);
    expect(res.body.data.user.role).toBe('SUPER_ADMIN');
    expect(res.body.data.accessToken).toBeTruthy();
    adminToken = res.body.data.accessToken;
  });

  it('5. Protected routes reject unauthenticated access', async () => {
    const res = await request(app).get('/api/admin/dashboard');
    expect(res.status).toBe(401);

    const coursesRes = await request(app).get('/api/courses');
    expect(coursesRes.status).toBe(401);
  });

  it('3 & 8. Admin creates mentor, program, batch, and two students; Mentor & Student login work', async () => {
    // Create mentor
    const mentorRes = await request(app)
      .post('/api/mentors')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        name: 'Senior Mentor',
        email: 'mentor@elitedigitalsolutions.co.in',
        password: 'MentorPass!2026',
        designation: 'Lead Architect',
        department: 'Engineering',
        specializations: ['TypeScript', 'MongoDB'],
      });
    expect(mentorRes.status).toBe(201);
    mentorId = mentorRes.body.data._id;

    // Mentor login
    const mLogin = await request(app)
      .post('/api/auth/login')
      .send({ email: 'mentor@elitedigitalsolutions.co.in', password: 'MentorPass!2026' });
    expect(mLogin.status).toBe(200);
    expect(mLogin.body.data.user.role).toBe('MENTOR');
    mentorToken = mLogin.body.data.accessToken;

    // Create program & batch
    const progRes = await request(app)
      .post('/api/internships')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        title: 'Full Stack Engineering Internship',
        code: 'EDS-FS-2026',
        description: 'Production TypeScript, React, Node.js, and MongoDB engineering.',
        technologyDomain: 'Full Stack Development',
        durationWeeks: 12,
        durationLabel: '12 Weeks',
        mode: 'Remote',
      });
    expect(progRes.status).toBe(201);
    programId = progRes.body.data._id;

    const batchRes = await request(app)
      .post('/api/batches')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        name: 'Winter 2026 Cohort',
        code: 'WIN-2026',
        programId,
        technologyDomain: 'Full Stack Development',
        mentorIds: [mentorId],
        startDate: '2026-01-10',
        endDate: '2026-04-10',
        status: 'Active',
      });
    expect(batchRes.status).toBe(201);
    batchId = batchRes.body.data._id;

    // Student 1 creation
    const s1Res = await request(app)
      .post('/api/admin/interns')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        name: 'Aarav Sharma',
        email: 'aarav@student.edu',
        password: 'StudentPass!2026',
        college: 'Andhra University',
        department: 'CSE',
        degree: 'B.Tech',
        graduationYear: 2026,
        internshipRole: 'Full Stack Developer Intern',
        technologyDomain: 'Full Stack Development',
        mode: 'Remote',
        startDate: '2026-01-10',
        endDate: '2026-04-10',
        durationLabel: '12 Weeks',
        programId,
        batchId,
        mentorId,
        status: 'Active',
      });
    expect(s1Res.status).toBe(201);
    intern1Id = s1Res.body.data._id;

    // Student 2 creation
    const s2Res = await request(app)
      .post('/api/admin/interns')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        name: 'Priya Nair',
        email: 'priya@student.edu',
        password: 'StudentPass!2026',
        college: 'NIT',
        department: 'IT',
        degree: 'B.Tech',
        graduationYear: 2026,
        internshipRole: 'Backend Intern',
        technologyDomain: 'Node.js',
        mode: 'Remote',
        startDate: '2026-01-10',
        endDate: '2026-04-10',
        durationLabel: '12 Weeks',
        status: 'Active',
      });
    expect(s2Res.status).toBe(201);
    intern2Id = s2Res.body.data._id;

    // 2. Student logins
    const s1Login = await request(app)
      .post('/api/auth/login')
      .send({ email: 'aarav@student.edu', password: 'StudentPass!2026' });
    expect(s1Login.status).toBe(200);
    expect(s1Login.body.data.user.role).toBe('STUDENT');
    student1Token = s1Login.body.data.accessToken;

    const s2Login = await request(app)
      .post('/api/auth/login')
      .send({ email: 'priya@student.edu', password: 'StudentPass!2026' });
    expect(s2Login.status).toBe(200);
    student2Token = s2Login.body.data.accessToken;
  });

  it('6 & 7. Role permissions & student data isolation are strictly enforced', async () => {
    // Student cannot access admin dashboard or create interns
    const adminDashByStudent = await request(app)
      .get('/api/admin/dashboard')
      .set('Authorization', `Bearer ${student1Token}`);
    expect(adminDashByStudent.status).toBe(403);

    // Mentor cannot access super-admin user creation or admin dashboard
    const adminDashByMentor = await request(app)
      .get('/api/admin/dashboard')
      .set('Authorization', `Bearer ${mentorToken}`);
    expect(adminDashByMentor.status).toBe(403);

    // Student cannot access another student's profile detail endpoint
    const s1InspectS2 = await request(app)
      .get(`/api/admin/interns/${intern2Id}`)
      .set('Authorization', `Bearer ${student1Token}`);
    expect(s1InspectS2.status).toBe(403);

    // Mentor cannot inspect an intern not assigned to them
    const mentorInspectUnassigned = await request(app)
      .get(`/api/admin/interns/${intern2Id}`)
      .set('Authorization', `Bearer ${mentorToken}`);
    expect(mentorInspectUnassigned.status).toBe(403);
  });

  it('9 & 19. Offer letter PDF generation and document authorization', async () => {
    const olRes = await request(app)
      .post('/api/documents/offer-letter')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ internId: intern1Id });
    expect(olRes.status).toBe(201);
    expect(olRes.body.data.referenceId).toContain('EDS/OL');
    offerDocId = olRes.body.data._id;

    // Owner student can download their offer letter
    const ownerDl = await request(app)
      .get(`/api/documents/${offerDocId}/download`)
      .set('Authorization', `Bearer ${student1Token}`);
    expect(ownerDl.status).toBe(200);
    expect(ownerDl.headers['content-type']).toContain('application/pdf');

    // Other student is forbidden from accessing student 1's offer letter
    const otherMeta = await request(app)
      .get(`/api/documents/${offerDocId}`)
      .set('Authorization', `Bearer ${student2Token}`);
    expect(otherMeta.status).toBe(403);

    const otherDl = await request(app)
      .get(`/api/documents/${offerDocId}/download`)
      .set('Authorization', `Bearer ${student2Token}`);
    expect(otherDl.status).toBe(403);

    // Other student cannot accept student 1's offer
    const otherAccept = await request(app)
      .post(`/api/documents/${offerDocId}/accept-offer`)
      .set('Authorization', `Bearer ${student2Token}`)
      .send({ confirmed: true, place: 'Bengaluru' });
    expect(otherAccept.status).toBe(403);

    // Owner student accepts their own offer
    const ownerAccept = await request(app)
      .post(`/api/documents/${offerDocId}/accept-offer`)
      .set('Authorization', `Bearer ${student1Token}`)
      .send({ confirmed: true, place: 'Hyderabad' });
    expect(ownerAccept.status).toBe(200);
    expect(ownerAccept.body.data.document.offerMetadata.acceptedAt).toBeTruthy();
    expect(ownerAccept.body.data.document.offerMetadata.acceptedPlace).toBe('Hyderabad');

    // Duplicate acceptance returns 400
    const dupAccept = await request(app)
      .post(`/api/documents/${offerDocId}/accept-offer`)
      .set('Authorization', `Bearer ${student1Token}`)
      .send({ confirmed: true });
    expect(dupAccept.status).toBe(400);

    // Email endpoint enforces ADMIN role and reports honest SMTP_NOT_CONFIGURED when unconfigured
    const studentEmailTry = await request(app)
      .post(`/api/admin/interns/${intern1Id}/send-email`)
      .set('Authorization', `Bearer ${student1Token}`)
      .send({ subject: 'Test Subject', message: 'Test message body' });
    expect(studentEmailTry.status).toBe(403);

    const adminEmailTry = await request(app)
      .post(`/api/admin/interns/${intern1Id}/send-email`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ subject: 'Test Subject', message: 'Test message body' });
    expect(adminEmailTry.status).toBe(400);
    expect(adminEmailTry.body.code).toBe('SMTP_NOT_CONFIGURED');
  });

  it('10, 11, 12 & 16. Course creation, assignment, lesson completion, quiz, and real progress calculations', async () => {
    const overMaxCourse = await request(app)
      .post('/api/courses')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        title: 'Over Cap Course',
        code: 'EDS-CAP-99',
        category: 'Node.js',
        description: 'Should reject courses exceeding 16 weeks.',
        durationWeeks: 24,
      });
    expect(overMaxCourse.status).toBe(400);

    const cRes = await request(app)
      .post('/api/courses')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        title: 'TypeScript & Express Architecture',
        code: 'EDS-TS-101',
        category: 'Node.js',
        description: 'Build modular production APIs.',
        durationWeeks: 16,
        isPublished: true,
      });
    expect(cRes.status).toBe(201);
    expect(cRes.body.data.durationWeeks).toBe(16);
    courseId = cRes.body.data._id;

    const mRes = await request(app)
      .post(`/api/courses/${courseId}/modules`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ title: 'Module 1: Foundations' });
    expect(mRes.status).toBe(201);
    moduleId = mRes.body.data._id;

    const l1Res = await request(app)
      .post(`/api/courses/${courseId}/lessons`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        moduleId,
        title: 'Lesson 1: Express & Zod',
        content: 'Validating inputs with Zod.',
        plainEnglishSummary: 'Think of Zod as a security checkpoint at your API door.',
        keyTakeaways: ['Validate payloads before controllers run'],
        practiceTask: 'Write a 3-field Zod schema in TypeScript.',
        videoUrl: 'https://www.youtube.com/watch?v=Oe421EPjeBE',
        durationMinutes: 20,
      });
    expect(l1Res.status).toBe(201);
    expect(l1Res.body.data.videoUrl).toBe('https://www.youtube.com/watch?v=Oe421EPjeBE');
    expect(l1Res.body.data.keyTakeaways).toHaveLength(1);
    lesson1Id = l1Res.body.data._id;

    const l2Res = await request(app)
      .post(`/api/courses/${courseId}/lessons`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        moduleId,
        title: 'Lesson 2: Mongoose Indexing',
        content: 'Designing efficient compound indexes.',
        durationMinutes: 25,
        quiz: {
          title: 'Indexing Quiz',
          passingScore: 50,
          questions: [
            {
              question: 'Which option enforces uniqueness in Mongoose?',
              options: ['sparse', 'unique', 'trim', 'default'],
              correctOptionIndex: 1,
            },
          ],
        },
      });
    expect(l2Res.status).toBe(201);
    lesson2Id = l2Res.body.data._id;

    // Assign course to Student 1
    const assignRes = await request(app)
      .post(`/api/courses/${courseId}/assign`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ internIds: [intern1Id] });
    expect(assignRes.status).toBe(200);
    expect(assignRes.body.data.enrolledCount).toBe(1);

    // Student 2 is NOT enrolled -> forbidden
    const s2Course = await request(app)
      .get(`/api/courses/${courseId}`)
      .set('Authorization', `Bearer ${student2Token}`);
    expect(s2Course.status).toBe(403);

    // Enrolled Student 1 & Admin can open full course detail cleanly with sanitized quizzes
    const s1Course = await request(app)
      .get(`/api/courses/${courseId}`)
      .set('Authorization', `Bearer ${student1Token}`);
    expect(s1Course.status).toBe(200);
    expect(s1Course.body.data.modules).toHaveLength(1);
    expect(s1Course.body.data.modules[0].lessons).toHaveLength(2);
    expect(s1Course.body.data.modules[0].lessons[1].quiz.questions[0].correctOptionIndex).toBe(-1);

    const adminCourse = await request(app)
      .get(`/api/courses/${courseId}`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(adminCourse.status).toBe(200);

    // Student 1 completes Lesson 1 -> 50% progress
    const comp1 = await request(app)
      .post(`/api/courses/${courseId}/lessons/${lesson1Id}/complete`)
      .set('Authorization', `Bearer ${student1Token}`);
    expect(comp1.status).toBe(200);
    expect(comp1.body.data.progressPercentage).toBe(50);

    // Student 1 bookmarks Lesson 1 and saves personal study notes; Student 2 is forbidden
    const bmRes = await request(app)
      .post(`/api/courses/${courseId}/lessons/${lesson1Id}/bookmark`)
      .set('Authorization', `Bearer ${student1Token}`);
    expect(bmRes.status).toBe(200);
    expect(bmRes.body.data.bookmarkedLessonIds.map(String)).toContain(String(lesson1Id));

    const noteRes = await request(app)
      .patch(`/api/courses/${courseId}/lessons/${lesson1Id}/notes`)
      .set('Authorization', `Bearer ${student1Token}`)
      .send({ note: 'Always validate request bodies with Zod before controllers.' });
    expect(noteRes.status).toBe(200);
    expect(noteRes.body.data.lessonNotes[0].note).toContain('Always validate request bodies');

    const s2NoteTry = await request(app)
      .patch(`/api/courses/${courseId}/lessons/${lesson1Id}/notes`)
      .set('Authorization', `Bearer ${student2Token}`)
      .send({ note: 'Unauthorized note' });
    expect(s2NoteTry.status).toBe(403);

    // Student 1 passes Quiz on Lesson 2 -> 100% progress & 100% quiz score
    const quizRes = await request(app)
      .post(`/api/courses/${courseId}/lessons/${lesson2Id}/quiz`)
      .set('Authorization', `Bearer ${student1Token}`)
      .send({ answers: [1] });
    expect(quizRes.status).toBe(200);
    expect(quizRes.body.data.passed).toBe(true);
    expect(quizRes.body.data.score).toBe(100);
    expect(quizRes.body.data.progress.progressPercentage).toBe(100);
  });

  it('13, 14 & 15. Assignment creation, student submission, and mentor evaluation', async () => {
    const aRes = await request(app)
      .post('/api/assignments')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        title: 'REST API Project',
        description: 'Build a verified REST API service.',
        assignmentScope: 'INDIVIDUAL',
        assignedInternIds: [intern1Id],
        deadline: '2026-03-15',
        priority: 'High',
        maxMarks: 100,
      });
    expect(aRes.status).toBe(201);
    assignmentId = aRes.body.data._id;

    // Student 1 submits assignment
    const subRes = await request(app)
      .post('/api/submissions')
      .set('Authorization', `Bearer ${student1Token}`)
      .field('assignmentId', assignmentId)
      .field('githubUrl', 'https://github.com/example/rest-api')
      .field('comments', 'Completed all endpoints and tests.');
    expect(subRes.status).toBe(201);
    submissionId = subRes.body.data._id;

    // Student 2 sees empty submissions list (isolation)
    const s2Subs = await request(app)
      .get('/api/submissions')
      .set('Authorization', `Bearer ${student2Token}`);
    expect(s2Subs.status).toBe(200);
    expect(s2Subs.body.data).toHaveLength(0);

    // Mentor evaluates Student 1's submission
    const evalRes = await request(app)
      .patch(`/api/submissions/${submissionId}/review`)
      .set('Authorization', `Bearer ${mentorToken}`)
      .send({
        decision: 'Approved',
        marks: 92,
        feedback: 'Clean architecture and thorough validation.',
      });
    expect(evalRes.status).toBe(200);
    expect(evalRes.body.data.submission.status).toBe('Approved');
    expect(evalRes.body.data.evaluation.marks).toBe(92);
  });

  it('17 & 18. Certificate generation enforces approval + public verification works cleanly', async () => {
    // Cannot generate before admin completion approval
    const blockedCert = await request(app)
      .post('/api/certificates/generate')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ internId: intern1Id });
    expect(blockedCert.status).toBe(400);
    expect(blockedCert.body.code).toBe('CERTIFICATE_INELIGIBLE');

    // Approve completion
    const approveRes = await request(app)
      .post(`/api/admin/interns/${intern1Id}/approve-completion`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ notes: 'All milestones completed.' });
    expect(approveRes.status).toBe(200);
    expect(approveRes.body.data.completionApproved).toBe(true);

    // Now certificate generation succeeds
    const certRes = await request(app)
      .post('/api/certificates/generate')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ internId: intern1Id });
    expect(certRes.status).toBe(201);
    certificateRecordId = certRes.body.data._id;
    certificateCode = certRes.body.data.certificateId;
    expect(certificateCode).toContain('EDS-CERT');

    // Public verification endpoint returns valid certificate without private email/phone
    const verifyRes = await request(app).get(`/api/certificates/verify/${certificateCode}`);
    expect(verifyRes.status).toBe(200);
    expect(verifyRes.body.verified).toBe(true);
    expect(verifyRes.body.data.studentName).toBe('Aarav Sharma');
    expect(verifyRes.body.data.email).toBeUndefined();
    expect(verifyRes.body.data.phone).toBeUndefined();

    // Student 1 can download their certificate PDF, Student 2 is forbidden
    const s1CertDl = await request(app)
      .get(`/api/certificates/${certificateRecordId}/download`)
      .set('Authorization', `Bearer ${student1Token}`);
    expect(s1CertDl.status).toBe(200);

    const s2CertDl = await request(app)
      .get(`/api/certificates/${certificateRecordId}/download`)
      .set('Authorization', `Bearer ${student2Token}`);
    expect(s2CertDl.status).toBe(403);

    // Revoke updates verification status
    const revokeRes = await request(app)
      .post(`/api/certificates/${certificateRecordId}/revoke`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ reason: 'Audit test revocation' });
    expect(revokeRes.status).toBe(200);

    const verifyRevoked = await request(app).get(`/api/certificates/verify/${certificateCode}`);
    expect(verifyRevoked.status).toBe(200);
    expect(verifyRevoked.body.verified).toBe(false);
    expect(verifyRevoked.body.data.status).toBe('Revoked');

    // Verify dynamic admin dashboard & analytics reflect real DB counts
    const dashRes = await request(app)
      .get('/api/admin/dashboard')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(dashRes.status).toBe(200);
    expect(dashRes.body.data.metrics.totalRegisteredInterns).toBe(2);
    expect(dashRes.body.data.metrics.completedInternships).toBe(1);
    expect(dashRes.body.data.metrics.totalCourses).toBe(1);
    expect(dashRes.body.data.metrics.totalAssignments).toBe(1);
  });

  it('21. Career Development toolkit: starter library, playbook CRUD, and per-user CareerWorkspace isolation', async () => {
    const provRes = await request(app)
      .post('/api/career/provision-starter-library')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(provRes.status).toBe(200);
    expect(provRes.body.data.resourcesSeeded).toBeGreaterThan(0);

    // Student cannot create or delete playbooks
    const sCreate = await request(app)
      .post('/api/career')
      .set('Authorization', `Bearer ${student1Token}`)
      .send({
        title: 'Unauthorized Playbook',
        category: 'Resume Preparation',
        summary: 'Blocked',
        content: 'Should fail',
      });
    expect(sCreate.status).toBe(403);

    // Mentor publishes structured playbook with checklist & template
    const mCreate = await request(app)
      .post('/api/career')
      .set('Authorization', `Bearer ${mentorToken}`)
      .send({
        title: 'Backend API Portfolio Checklist',
        category: 'Job Preparation',
        summary: 'Prepare REST API case studies for backend engineer roles.',
        content: 'Include architecture diagrams, endpoint docs, and load-test numbers.',
        difficulty: 'Intermediate',
        estimatedMinutes: 12,
        actionChecklist: ['Add OpenAPI/Swagger notes', 'Document index strategy'],
        templateText: 'Built REST API serving 500 req/s with sub-40ms p95 latency.',
        isPublished: true,
      });
    expect(mCreate.status).toBe(201);
    const createdId = mCreate.body.data._id;
    expect(mCreate.body.data.actionChecklist).toHaveLength(2);

    // Student 1 lists playbooks and saves interactive workspace progress
    const listRes = await request(app)
      .get('/api/career')
      .set('Authorization', `Bearer ${student1Token}`);
    expect(listRes.status).toBe(200);
    expect(listRes.body.data.some((r: any) => r._id === createdId)).toBe(true);

    const patchWs = await request(app)
      .patch('/api/career/workspace')
      .set('Authorization', `Bearer ${student1Token}`)
      .send({
        completedResourceIds: [createdId],
        checkedActionKeys: [`${createdId}::0`],
        resumeChecklist: { one_page: true, xyz_bullets: true },
        practicedQuestionIds: ['hr-intro'],
        targetRole: 'Backend Software Engineer',
        targetDomain: 'Backend Development',
        starStories: [
          {
            id: 'story-1',
            question: 'Tell me about a tough bug you fixed.',
            situation: 'Slow aggregation query timed out.',
            task: 'Reduce latency below 100ms.',
            action: 'Added compound index on tenant + createdAt.',
            result: 'Cut p95 latency from 2.4s to 28ms.',
            domainTag: 'Backend Development',
          },
        ],
      });
    expect(patchWs.status).toBe(200);
    expect(patchWs.body.data.completedResourceIds).toContain(createdId);
    expect(patchWs.body.data.starStories).toHaveLength(1);
    expect(patchWs.body.data.targetRole).toBe('Backend Software Engineer');

    // Student 2's workspace stays completely isolated
    const s2Ws = await request(app)
      .get('/api/career/workspace')
      .set('Authorization', `Bearer ${student2Token}`);
    expect(s2Ws.status).toBe(200);
    expect(s2Ws.body.data.completedResourceIds).toHaveLength(0);
    expect(s2Ws.body.data.starStories).toHaveLength(0);

    // Student cannot delete mentor's playbook; mentor can update and delete it
    const sDel = await request(app)
      .delete(`/api/career/${createdId}`)
      .set('Authorization', `Bearer ${student1Token}`);
    expect(sDel.status).toBe(403);

    const mPatch = await request(app)
      .patch(`/api/career/${createdId}`)
      .set('Authorization', `Bearer ${mentorToken}`)
      .send({ isPublished: false });
    expect(mPatch.status).toBe(200);
    expect(mPatch.body.data.isPublished).toBe(false);

    const mDel = await request(app)
      .delete(`/api/career/${createdId}`)
      .set('Authorization', `Bearer ${mentorToken}`);
    expect(mDel.status).toBe(200);
  });

  it('22. 4-Month (16 Weeks) internship period parsing and intern date validation work cleanly', async () => {
    expect(parseDurationWeeks('16 Weeks (4 Months)')).toBe(16);
    expect(parseDurationWeeks('4 Months')).toBe(16);
    expect(parseDurationWeeks('4 Months (16 Weeks)')).toBe(16);
    expect(parseDurationWeeks('12 Weeks (3 Months)')).toBe(12);

    const badDateRes = await request(app)
      .patch(`/api/admin/interns/${intern2Id}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ startDate: '2026-12-14', endDate: '2026-12-10' });
    expect(badDateRes.status).toBe(400);

    const fourMonthRes = await request(app)
      .patch(`/api/admin/interns/${intern2Id}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        durationLabel: '4 Months (16 Weeks)',
        startDate: '2026-12-14',
        endDate: '2027-04-14',
      });
    expect(fourMonthRes.status).toBe(200);
    expect(fourMonthRes.body.data.durationLabel).toBe('4 Months (16 Weeks)');

    const badIssueDateRes = await request(app)
      .post('/api/documents/offer-letter')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ internId: intern2Id, issueDate: 'not-a-date' });
    expect(badIssueDateRes.status).toBe(400);

    const customOfferRes = await request(app)
      .post('/api/documents/offer-letter')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        internId: intern2Id,
        issueDate: '2026-10-05',
        startDate: '2026-12-14',
        endDate: '2027-04-14',
        durationLabel: '4 Months (16 Weeks)',
        authorizeSignatureStamp: true,
      });
    expect(customOfferRes.status).toBe(201);
    expect(customOfferRes.body.data.referenceId).toContain('2026-10-');
    expect(String(customOfferRes.body.data.offerMetadata.issueDate)).toContain('2026-10-05');
  });

  it('23. Public internship application requires admin approval before portal login; rejection keeps account inactive', async () => {
    const applicantPass = 'ApplyPass!2026';
    const applyPayload = {
      name: 'Priya Applicant',
      email: 'priya.applicant@student.edu',
      password: applicantPass,
      phone: '+91 90000 11111',
      college: 'Elite Institute of Technology',
      department: 'CSE',
      degree: 'B.Tech',
      graduationYear: 2026,
      internshipRole: 'Full Stack Developer Intern',
      technologyDomain: 'Full Stack Web Development',
      mode: 'Remote',
      preferredDurationLabel: '2 Months (8 Weeks)',
      motivation: 'I want to build production web applications.',
    };

    const applyRes = await request(app).post('/api/auth/apply').send(applyPayload);
    expect(applyRes.status).toBe(201);
    expect(applyRes.body.success).toBe(true);
    expect(applyRes.body.data.status).toBe('Pending');
    expect(applyRes.body.data.email).toBe(applyPayload.email);
    expect(applyRes.body.data.applicationId).toBeTruthy();
    const app1Id = applyRes.body.data.applicationId as string;

    // Duplicate application with the same email is blocked
    const duplicateRes = await request(app).post('/api/auth/apply').send(applyPayload);
    expect(duplicateRes.status).toBe(409);
    expect(duplicateRes.body.code).toBe('EMAIL_EXISTS');

    // Pending applicant cannot sign in yet
    const pendingLogin = await request(app).post('/api/auth/login').send({
      email: applyPayload.email,
      password: applicantPass,
    });
    expect(pendingLogin.status).toBe(403);
    expect(pendingLogin.body.code).toBe('APPLICATION_PENDING');

    // Only admins can review applications
    const forbiddenList = await request(app)
      .get('/api/admin/applications')
      .set('Authorization', `Bearer ${student1Token}`);
    expect(forbiddenList.status).toBe(403);

    const listRes = await request(app)
      .get('/api/admin/applications?status=Pending&search=priya.applicant@student.edu')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(listRes.status).toBe(200);
    expect(listRes.body.data.items.some((item: { _id: string }) => item._id === app1Id)).toBe(true);
    expect(listRes.body.data.counts.pending).toBeGreaterThanOrEqual(1);

    const dashPendingRes = await request(app)
      .get('/api/admin/dashboard')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(dashPendingRes.status).toBe(200);
    expect(dashPendingRes.body.data.metrics.pendingApplications).toBeGreaterThanOrEqual(1);

    const adminNotifRes = await request(app)
      .get('/api/notifications')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(adminNotifRes.status).toBe(200);
    expect(
      adminNotifRes.body.data.items.some(
        (n: { link?: string }) => n.link === '/admin/applications'
      )
    ).toBe(true);

    const approveRes = await request(app)
      .post(`/api/admin/applications/${app1Id}/approve`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        durationLabel: '2 Months (8 Weeks)',
        startDate: '2026-12-20',
        endDate: '2027-02-14',
        status: 'Selected',
        reviewNotes: 'Approved after application review',
      });
    expect(approveRes.status).toBe(201);
    expect(approveRes.body.success).toBe(true);
    expect(approveRes.body.internCode).toMatch(/^EDS-/);
    expect(approveRes.body.application.status).toBe('Approved');
    expect(approveRes.body.data.userId.email).toBe(applyPayload.email);
    expect(approveRes.body.data.userId.isActive).toBe(true);
    expect(approveRes.body.data.internshipRole).toBe(applyPayload.internshipRole);
    expect(approveRes.body.data.technologyDomain).toBe(applyPayload.technologyDomain);

    // Re-approving an already reviewed application is rejected
    const reapproveRes = await request(app)
      .post(`/api/admin/applications/${app1Id}/approve`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({});
    expect(reapproveRes.status).toBe(400);
    expect(reapproveRes.body.code).toBe('APPLICATION_ALREADY_REVIEWED');

    // Approved student can now sign in and access the student portal
    const approvedLogin = await request(app).post('/api/auth/login').send({
      email: applyPayload.email,
      password: applicantPass,
    });
    expect(approvedLogin.status).toBe(200);
    expect(approvedLogin.body.data.user.role).toBe('STUDENT');
    expect(approvedLogin.body.data.user.isActive).toBe(true);
    const approvedToken = approvedLogin.body.data.accessToken as string;
    const studentDashboard = await request(app)
      .get('/api/student/dashboard')
      .set('Authorization', `Bearer ${approvedToken}`);
    expect(studentDashboard.status).toBe(200);

    // Second applicant rejected by admin stays inactive and blocked
    const secondPayload = {
      ...applyPayload,
      name: 'Rejected Applicant',
      email: 'rejected.applicant@student.edu',
      internshipRole: 'Frontend Developer Intern',
      technologyDomain: 'Frontend Development',
    };
    const secondApply = await request(app).post('/api/auth/apply').send(secondPayload);
    expect(secondApply.status).toBe(201);
    const app2Id = secondApply.body.data.applicationId as string;

    const rejectRes = await request(app)
      .post(`/api/admin/applications/${app2Id}/reject`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ reviewNotes: 'Does not meet current cohort requirements' });
    expect(rejectRes.status).toBe(200);
    expect(rejectRes.body.data.status).toBe('Rejected');

    const rejectedLogin = await request(app).post('/api/auth/login').send({
      email: secondPayload.email,
      password: applicantPass,
    });
    expect(rejectedLogin.status).toBe(403);
    expect(rejectedLogin.body.code).toBe('APPLICATION_REJECTED');
  });
});
