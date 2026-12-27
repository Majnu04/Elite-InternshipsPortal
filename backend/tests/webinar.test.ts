import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import request from 'supertest';
import * as XLSX from 'xlsx';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createApp } from '../src/app';
import { connectDatabase, disconnectDatabase } from '../src/config/db';
import { User } from '../src/models/User';
import { WebinarRegistration } from '../src/models/WebinarRegistration';
import {
  neutralizeCsvFormula,
  parseSpreadsheetBuffer,
  validateAndClassifyRows,
} from '../src/services/webinarImport.service';
import {
  DEFAULT_WEBINAR_BODY_TEMPLATE,
  DEFAULT_WEBINAR_SUBJECT,
  isDailyQuotaSmtpError,
  isNonRetryableSmtpError,
  renderWebinarInvitationEmail,
} from '../src/services/webinarEmail.service';
import { WebinarEmailLog } from '../src/models/WebinarEmailLog';

const WEBINAR_TEST_MONGO_URI =
  process.env.TEST_WEBINAR_MONGODB_URI ||
  'mongodb://127.0.0.1:27099/elite_intern_portal_webinar_test';

describe('Webinar & Event Invitation Manager Suite', () => {
  const app = createApp();
  let adminToken = '';
  let studentToken = '';
  let webinarId = '';
  let campaignId = '';
  let reg1Token = '';

  beforeAll(async () => {
    process.env.NODE_ENV = 'test';
    await connectDatabase(WEBINAR_TEST_MONGO_URI);
    await mongoose.connection.dropDatabase();

    const adminHash = await bcrypt.hash('WebinarAdmin!2026', 10);
    await User.create({
      name: 'Webinar Admin',
      email: 'webinar.admin@elitedigitalsolutions.co.in',
      passwordHash: adminHash,
      role: 'ADMIN',
      isActive: true,
    });

    const studentHash = await bcrypt.hash('WebinarStudent!2026', 10);
    await User.create({
      name: 'Webinar Student',
      email: 'webinar.student@elitedigitalsolutions.co.in',
      passwordHash: studentHash,
      role: 'STUDENT',
      isActive: true,
    });

    const adminLogin = await request(app).post('/api/auth/login').send({
      email: 'webinar.admin@elitedigitalsolutions.co.in',
      password: 'WebinarAdmin!2026',
    });
    adminToken = adminLogin.body.data.accessToken;

    const studentLogin = await request(app).post('/api/auth/login').send({
      email: 'webinar.student@elitedigitalsolutions.co.in',
      password: 'WebinarStudent!2026',
    });
    studentToken = studentLogin.body.data.accessToken;
  });

  afterAll(async () => {
    await mongoose.connection.dropDatabase();
    await disconnectDatabase();
  });

  it('1. Parses Excel (.xlsx) & CSV, auto-suggests column mappings, and classifies valid/invalid/duplicate rows', () => {
    const sheetRows = [
      ['Timestamp', 'Full Name', 'Email Address', 'Phone Number', 'College', 'Department', 'Year', 'Location'],
      ['2026-12-20', 'Aarav Rao', 'aarav@college.edu', '9876543210', 'AU College', 'CSE', '4th Year', 'Visakhapatnam'],
      ['2026-12-20', 'Duplicate Aarav', 'AARAV@college.edu', '9876543211', 'AU College', 'CSE', '4th Year', 'Vizag'],
      ['2026-12-20', 'No Email Student', '', '9876543212', 'NIT', 'ECE', '3rd Year', 'Hyderabad'],
      ['2026-12-20', '=HYPERLINK("http://bad")', 'bad-email', '9876543213', 'VIT', 'IT', '2nd Year', 'Chennai'],
      ['', '', '', '', '', '', '', ''],
    ];
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.aoa_to_sheet(sheetRows);
    XLSX.utils.book_append_sheet(wb, ws, 'Responses');
    const xlsxBuf = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' }) as Buffer;

    const parsed = parseSpreadsheetBuffer(xlsxBuf, 'google-form.xlsx');
    expect(parsed.headers).toContain('Full Name');
    expect(parsed.headers).toContain('Email Address');
    expect(parsed.suggestedMapping.fullName).toBe('Full Name');
    expect(parsed.suggestedMapping.email).toBe('Email Address');
    expect(parsed.suggestedMapping.collegeName).toBe('College');

    const report = validateAndClassifyRows(
      parsed.rows.map((r, idx) => ({
        rowNumber: idx + 1,
        fullName: r[parsed.suggestedMapping.fullName!],
        email: r[parsed.suggestedMapping.email!],
        collegeName: r[parsed.suggestedMapping.collegeName!],
      })),
      new Set(['existing@college.edu'])
    );

    expect(report.totalExcelRows).toBe(5);
    expect(report.emptyRowsCount).toBe(1);
    expect(report.validCount).toBe(1);
    expect(report.duplicateCount).toBe(1);
    expect(report.invalidCount).toBe(2);

    // Formula neutralization guards spreadsheet CSV exports
    expect(neutralizeCsvFormula('=SUM(A1:A5)')).toBe("'=SUM(A1:A5)");
    expect(neutralizeCsvFormula('+1+1')).toBe("'+1+1");

    // Verify Google Forms variants like "Mail ID", "University/College", "Whatsapp Number"
    const altWb = XLSX.utils.book_new();
    const altWs = XLSX.utils.aoa_to_sheet([
      ['Timestamp', 'Name', 'Mail ID', 'University/College', 'Whatsapp Number', 'Passout Year', 'Branch/Stream'],
      ['2026/12/27', 'dev', 'ndmatrixaidev@gmail.com', 'JNTUH', '9898989899', '2024', 'metallury'],
    ]);
    XLSX.utils.book_append_sheet(altWb, altWs, 'Responses');
    const altParsed = parseSpreadsheetBuffer(
      XLSX.write(altWb, { type: 'buffer', bookType: 'xlsx' }) as Buffer,
      'alt-headers.xlsx'
    );
    expect(altParsed.suggestedMapping.fullName).toBe('Name');
    expect(altParsed.suggestedMapping.email).toBe('Mail ID');
    expect(altParsed.suggestedMapping.collegeName).toBe('University/College');
    expect(altParsed.suggestedMapping.phone).toBe('Whatsapp Number');
    expect(altParsed.suggestedMapping.yearOfStudy).toBe('Passout Year');
    expect(altParsed.suggestedMapping.department).toBe('Branch/Stream');
  });

  it('2. Sanitizes HTML injection and substitutes dynamic student variables in email templates', () => {
    const rendered = renderWebinarInvitationEmail({
      subjectTemplate: DEFAULT_WEBINAR_SUBJECT,
      bodyTemplate: `${DEFAULT_WEBINAR_BODY_TEMPLATE}<script>alert("xss")</script><img src=x onerror="evil()">`,
      vars: {
        studentName: 'Sneha <Admin>',
        collegeName: 'JNTU Hyderabad',
        eventTitle: 'Beyond the Degree – From Campus to Corporate',
        eventSubtitle: 'From Campus to Corporate',
        eventDescription: 'Career readiness webinar for engineering students.',
        speakerName: 'Gouri Shanker',
        speakerDesignation: 'Technology Professional – nDMatrix',
        coSpeakerName: 'Ananya Rao',
        coSpeakerDesignation: 'Principal Solutions Architect',
        eventDate: 'Sunday, 27 December 2026',
        eventTime: '06:00 PM – 07:30 PM (Asia/Kolkata)',
        meetingPlatform: 'Google Meet',
        meetingLink: 'https://meet.google.com/abc-defg-hij',
        whatsappGroupUrl: 'https://chat.whatsapp.com/GKscdVA1hTIBNLNXASzcBN?s=cl&p=i&iam=2',
        organizerName: 'Elite Digital Solutions',
        contactEmail: 'elitetechsolutions04@gmail.com',
        additionalInstructions: 'Join 5 minutes early.',
        unsubscribeUrl: 'https://www.elitecareerhub.in/webinar-preferences/tok123',
      },
    });

    expect(rendered.subject).toBe(
      'Invitation: Beyond the Degree – From Campus to Corporate – Elite Digital Solutions'
    );
    expect(rendered.html).toContain('Sneha &lt;Admin&gt;');
    expect(rendered.html).not.toContain('College / Institution');
    expect(rendered.html).toContain('Join Webinar');
    expect(rendered.html).toContain('Join WhatsApp Group');
    expect(rendered.html).toContain('https://chat.whatsapp.com/GKscdVA1hTIBNLNXASzcBN');
    expect(rendered.text).toContain('Join WhatsApp Group: https://chat.whatsapp.com/GKscdVA1hTIBNLNXASzcBN');
    expect(rendered.html).toContain('Speakers');
    expect(rendered.html).toContain('Gouri Shanker (Technology Professional – nDMatrix)');
    expect(rendered.html).toContain('Ananya Rao (Principal Solutions Architect)');
    expect(rendered.text).toContain('EVENT DETAILS');
    expect(rendered.text).toContain('Speakers:');
    expect(rendered.html).toContain('https://meet.google.com/abc-defg-hij');
    expect(rendered.html).not.toContain('<script>');
    expect(rendered.html).not.toContain('onerror=');
  });

  it('3. Enforces admin-only RBAC, creates webinar events, imports Excel registrations, & skips/updates duplicates', async () => {
    const forbidden = await request(app)
      .get('/api/admin/webinars')
      .set('Authorization', `Bearer ${studentToken}`);
    expect(forbidden.status).toBe(403);

    const createRes = await request(app)
      .post('/api/admin/webinars')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        title: 'Beyond the Degree – From Campus to Corporate',
        subtitle: 'From Campus to Corporate',
        description: 'Practical career readiness & engineering skills session.',
        category: 'Career Guidance & Job Readiness',
        organizer: 'Elite Digital Solutions',
        speakerName: 'Gouri Shanker',
        speakerDesignation: 'Technology Professional – nDMatrix',
        coSpeakerName: 'Ananya Rao',
        coSpeakerDesignation: 'Principal Solutions Architect',
        eventDate: '2026-12-30',
        startTime: '06:00 PM',
        endTime: '07:30 PM',
        timezone: 'Asia/Kolkata',
        meetingPlatform: 'Google Meet',
        meetingLink: 'https://meet.google.com/xyz-abcd-efg',
        whatsappGroupUrl: 'https://chat.whatsapp.com/GKscdVA1hTIBNLNXASzcBN?s=cl&p=i&iam=2',
        contactEmail: 'elitetechsolutions04@gmail.com',
        status: 'Draft',
      });
    expect(createRes.status).toBe(201);
    expect(createRes.body.data.whatsappGroupUrl).toContain('chat.whatsapp.com');
    webinarId = createRes.body.data._id;

    // Publish event
    const editRes = await request(app)
      .put(`/api/admin/webinars/${webinarId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'Published' });
    expect(editRes.status).toBe(200);
    expect(editRes.body.data.status).toBe('Published');

    // Upload real Excel workbook directly to /import
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.aoa_to_sheet([
      ['Name', 'Email', 'College Name', 'Department', 'Year'],
      ['Kiran Kumar', 'kiran@uni.edu', 'Andhra University', 'CSE', 'Final Year'],
      ['Meera Reddy', 'meera@uni.edu', 'CBIT Hyderabad', 'IT', '3rd Year'],
      ['Invalid Row', 'not-valid', 'Nowhere', 'MECH', '2nd Year'],
    ]);
    XLSX.utils.book_append_sheet(wb, ws, 'Sheet1');
    const xlsxBuf = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' }) as Buffer;

    const parseRes = await request(app)
      .post(`/api/admin/webinars/${webinarId}/parse-file`)
      .set('Authorization', `Bearer ${adminToken}`)
      .attach('file', xlsxBuf, 'registrations.xlsx');
    expect(parseRes.status).toBe(200);
    expect(parseRes.body.data.suggestedMapping.fullName).toBe('Name');
    expect(parseRes.body.data.suggestedMapping.email).toBe('Email');

    const importRes = await request(app)
      .post(`/api/admin/webinars/${webinarId}/import`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        importedFrom: 'registrations.xlsx',
        duplicateStrategy: 'skip',
        records: [
          {
            fullName: 'Kiran Kumar',
            email: 'kiran@uni.edu',
            collegeName: 'Andhra University',
            department: 'CSE',
            yearOfStudy: 'Final Year',
          },
          {
            fullName: 'Meera Reddy',
            email: 'meera@uni.edu',
            collegeName: 'CBIT Hyderabad',
            department: 'IT',
            yearOfStudy: '3rd Year',
          },
        ],
      });
    expect(importRes.status).toBe(201);
    expect(importRes.body.data.insertedCount).toBe(2);

    // Re-importing same records with skip inserts 0; with update updates 2
    const dupSkipRes = await request(app)
      .post(`/api/admin/webinars/${webinarId}/import`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        duplicateStrategy: 'skip',
        records: [{ fullName: 'Kiran Kumar', email: 'kiran@uni.edu', collegeName: 'AU Updated' }],
      });
    expect(dupSkipRes.body.data.insertedCount).toBe(0);
    expect(dupSkipRes.body.data.summary.duplicateCount).toBe(1);

    const dupUpdateRes = await request(app)
      .post(`/api/admin/webinars/${webinarId}/import`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        duplicateStrategy: 'update',
        records: [{ fullName: 'Kiran Kumar', email: 'kiran@uni.edu', collegeName: 'AU Updated' }],
      });
    expect(dupUpdateRes.body.data.updatedCount).toBe(1);

    const regsList = await request(app)
      .get(`/api/admin/webinars/${webinarId}/registrations`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(regsList.status).toBe(200);
    expect(regsList.body.data.items.length).toBe(2);
    const kiran = regsList.body.data.items.find((r: { email: string }) => r.email === 'kiran@uni.edu');
    expect(kiran.collegeName).toBe('AU Updated');

    const dbReg = await WebinarRegistration.findById(kiran._id);
    reg1Token = dbReg!.unsubscribeToken;

    // Add student manually & guard against duplicate unless updateIfExists is enabled
    const manualRes = await request(app)
      .post(`/api/admin/webinars/${webinarId}/registrations`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        fullName: 'Manual Student',
        email: 'manual.student@uni.edu',
        phone: '+91 90000 12345',
        collegeName: 'VR Siddhartha',
        department: 'CSE',
        yearOfStudy: '3rd Year',
        location: 'Vijayawada',
      });
    expect(manualRes.status).toBe(201);
    expect(manualRes.body.data.importedFrom).toBe('manual');

    const dupManualRes = await request(app)
      .post(`/api/admin/webinars/${webinarId}/registrations`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        fullName: 'Manual Student',
        email: 'manual.student@uni.edu',
      });
    expect(dupManualRes.status).toBe(409);

    const updManualRes = await request(app)
      .post(`/api/admin/webinars/${webinarId}/registrations`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        fullName: 'Manual Student Updated',
        email: 'manual.student@uni.edu',
        collegeName: 'JNTU',
        updateIfExists: true,
      });
    expect(updManualRes.status).toBe(200);
    expect(updManualRes.body.data.fullName).toBe('Manual Student Updated');
  });

  it('4. Previews emails, enforces campaign idempotency, retries failures, exports sanitized CSV, and respects unsubscribe', async () => {
    const previewRes = await request(app)
      .post(`/api/admin/webinars/${webinarId}/preview-email`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        subjectTemplate: DEFAULT_WEBINAR_SUBJECT,
        bodyTemplate: DEFAULT_WEBINAR_BODY_TEMPLATE,
      });
    expect(previewRes.status).toBe(200);
    expect(previewRes.body.data.html).toContain('Beyond the Degree');

    // Create campaign for all three registered students (2 Excel + 1 Manual)
    const campRes = await request(app)
      .post(`/api/admin/webinars/${webinarId}/campaigns`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        campaignName: 'Test Campaign Batch 1',
        emailSubject: DEFAULT_WEBINAR_SUBJECT,
        emailTemplate: DEFAULT_WEBINAR_BODY_TEMPLATE,
        targetMode: 'all',
      });
    expect(campRes.status).toBe(201);
    expect(campRes.body.data.totalRecipients).toBe(3);
    campaignId = campRes.body.data._id;

    // Starting without SMTP configured marks batch items Failed honestly with zero crashes
    const startRes = await request(app)
      .post(`/api/admin/webinars/${webinarId}/campaigns/${campaignId}/start`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ batchSize: 10 });
    expect(startRes.status).toBe(200);
    expect(startRes.body.data.campaign.failedCount).toBe(3);
    expect(startRes.body.data.campaign.sentCount).toBe(0);

    // Retry failed requeues and processes cleanly
    const retryRes = await request(app)
      .post(`/api/admin/webinars/${webinarId}/campaigns/${campaignId}/retry-failed`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(retryRes.status).toBe(200);
    expect(retryRes.body.data.requeuedCount).toBe(3);

    // Export CSV report
    const exportRes = await request(app)
      .get(`/api/admin/webinars/${webinarId}/campaigns/${campaignId}/export`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(exportRes.status).toBe(200);
    expect(exportRes.headers['content-type']).toContain('text/csv');
    expect(exportRes.text).toContain('kiran@uni.edu');

    // Recipient unsubscribes via public preference token
    const unsubInfo = await request(app).get(`/api/webinars/unsubscribe/${reg1Token}`);
    expect(unsubInfo.status).toBe(200);
    expect(unsubInfo.body.data.email).toBe('kiran@uni.edu');

    const unsubConfirm = await request(app)
      .post(`/api/webinars/unsubscribe/${reg1Token}`)
      .send({ reason: 'Not interested' });
    expect(unsubConfirm.status).toBe(200);

    // Next campaign skips unsubscribed recipient automatically
    const secondCamp = await request(app)
      .post(`/api/admin/webinars/${webinarId}/campaigns`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        campaignName: 'Follow-up Campaign',
        emailSubject: DEFAULT_WEBINAR_SUBJECT,
        emailTemplate: DEFAULT_WEBINAR_BODY_TEMPLATE,
      });
    expect(secondCamp.status).toBe(201);
    expect(secondCamp.body.data.skippedCount).toBe(1);
    expect(secondCamp.body.data.queuedCount).toBe(2);
  });

  it('5. Classifies Gmail 550-5.4.5 quota errors as non-retryable and preserves Sent logs during retry-failed', async () => {
    const gmailQuotaMsg =
      'Data command failed: 550-5.4.5 Daily user sending limit exceeded. For more information on Gmail 550-5.4.5 sending limits go to 550 5.4.5 https://support.google.com/a/answer/166852';
    expect(isDailyQuotaSmtpError(gmailQuotaMsg)).toBe(true);
    expect(isNonRetryableSmtpError(gmailQuotaMsg)).toBe(true);
    expect(isNonRetryableSmtpError('535-5.7.8 Username and Password not accepted')).toBe(true);
    expect(isDailyQuotaSmtpError('ECONNRESET socket hang up')).toBe(false);
    expect(isNonRetryableSmtpError('ECONNRESET socket hang up')).toBe(false);

    // Mark 1 log in the original campaign as Sent (Accepted) and verify retry-failed only touches Failed logs
    const campaignLogs = await WebinarEmailLog.find({ campaignId }).sort({ createdAt: 1 });
    expect(campaignLogs.length).toBe(3);
    campaignLogs[0].status = 'Sent';
    campaignLogs[0].deliveryStatus = 'Accepted';
    campaignLogs[0].providerMessageId = '<sent-preserve@elitecareerhub.in>';
    await campaignLogs[0].save();

    const retryOnlyFailedRes = await request(app)
      .post(`/api/admin/webinars/${webinarId}/campaigns/${campaignId}/retry-failed`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(retryOnlyFailedRes.status).toBe(200);
    expect(retryOnlyFailedRes.body.data.requeuedCount).toBe(2);

    const preserved = await WebinarEmailLog.findById(campaignLogs[0]._id).lean();
    expect(preserved?.status).toBe('Sent');
    expect(preserved?.providerMessageId).toBe('<sent-preserve@elitecareerhub.in>');
  });
});
