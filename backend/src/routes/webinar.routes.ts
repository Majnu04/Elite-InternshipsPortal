import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { ADMIN_ROLES, authorizeRoles } from '../middleware/auth';
import { validateBody } from '../middleware/validate';
import { webinarSpreadsheetUpload } from '../middleware/webinarUpload';
import {
  addManualRegistrationSchema,
  createCampaignSchema,
  createTemplateSchema,
  previewEmailSchema,
  sendTestEmailSchema,
  updateRegistrationSchema,
  updateWebinarEventSchema,
  webinarEventSchema,
} from '../validators/webinar.validator';
import * as webinarCtrl from '../controllers/webinar.controller';

const router = Router();

const webinarEmailLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 120,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many webinar email dispatch requests. Please wait a moment.',
    code: 'RATE_LIMITED',
  },
});

router.use(authorizeRoles(...ADMIN_ROLES));

// Overview, Templates, and Cross-Event Campaigns
router.get('/overview', webinarCtrl.getWebinarOverview);
router.get('/templates', webinarCtrl.listTemplates);
router.post('/templates', validateBody(createTemplateSchema), webinarCtrl.createTemplate);
router.delete('/templates/:templateId', webinarCtrl.deleteTemplate);

// Webinar Events CRUD
router.get('/', webinarCtrl.listWebinars);
router.post('/', validateBody(webinarEventSchema), webinarCtrl.createWebinar);
router.get('/:id', webinarCtrl.getWebinarById);
router.put('/:id', validateBody(updateWebinarEventSchema), webinarCtrl.updateWebinar);
router.patch('/:id', validateBody(updateWebinarEventSchema), webinarCtrl.updateWebinar);
router.delete('/:id', webinarCtrl.deleteWebinar);

// Spreadsheet Parsing, Validation & Registration Import
router.post(
  '/:id/parse-file',
  webinarSpreadsheetUpload.single('file'),
  webinarCtrl.parseSpreadsheet
);
router.post('/:id/validate-import', webinarCtrl.validateImportCandidates);
router.post(
  '/:id/import',
  webinarSpreadsheetUpload.single('file'),
  webinarCtrl.importRegistrations
);
router.get('/:id/registrations', webinarCtrl.listRegistrations);
router.post(
  '/:id/registrations',
  validateBody(addManualRegistrationSchema),
  webinarCtrl.addManualRegistration
);
router.put(
  '/:id/registrations/:registrationId',
  validateBody(updateRegistrationSchema),
  webinarCtrl.updateRegistration
);
router.patch(
  '/:id/registrations/:registrationId',
  validateBody(updateRegistrationSchema),
  webinarCtrl.updateRegistration
);
router.delete('/:id/registrations/:registrationId', webinarCtrl.deleteRegistration);

// Preview, Test Email, and Bulk Campaigns
router.post('/:id/preview-email', validateBody(previewEmailSchema), webinarCtrl.previewWebinarEmail);
router.post(
  '/:id/send-test-email',
  webinarEmailLimiter,
  validateBody(sendTestEmailSchema),
  webinarCtrl.sendTestWebinarEmail
);

router.get('/:id/campaigns', webinarCtrl.listCampaigns);
router.post(
  '/:id/campaigns',
  validateBody(createCampaignSchema),
  webinarCtrl.createCampaign
);
router.post(
  '/:id/campaigns/:campaignId/start',
  webinarEmailLimiter,
  webinarCtrl.startCampaign
);
router.post(
  '/:id/campaigns/:campaignId/process-batch',
  webinarEmailLimiter,
  webinarCtrl.processCampaignBatch
);
router.get('/:id/campaigns/:campaignId', webinarCtrl.getCampaignDetail);
router.get('/:id/campaigns/:campaignId/logs', webinarCtrl.getCampaignLogs);
router.post(
  '/:id/campaigns/:campaignId/retry-failed',
  webinarEmailLimiter,
  webinarCtrl.retryFailedEmails
);
router.get('/:id/campaigns/:campaignId/export', webinarCtrl.exportCampaignReport);

export default router;
