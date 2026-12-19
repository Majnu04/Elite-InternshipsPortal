import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import {
  applyForInternship,
  changePassword,
  forgotPassword,
  getMe,
  login,
  logout,
  refreshSession,
  resetPassword,
} from '../controllers/auth.controller';
import { authenticate } from '../middleware/auth';
import { validateBody } from '../middleware/validate';
import {
  applyInternshipSchema,
  changePasswordSchema,
  forgotPasswordSchema,
  loginSchema,
  resetPasswordSchema,
} from '../validators/auth.validator';

const router = Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many authentication attempts. Please try again later.',
    code: 'RATE_LIMITED',
  },
});

const applicationLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many application attempts. Please try again later.',
    code: 'RATE_LIMITED',
  },
});

router.post('/login', authLimiter, validateBody(loginSchema), login);
router.post('/apply', applicationLimiter, validateBody(applyInternshipSchema), applyForInternship);
router.post('/refresh', refreshSession);
router.post('/logout', authenticate, logout);
router.post('/forgot-password', authLimiter, validateBody(forgotPasswordSchema), forgotPassword);
router.post('/reset-password', authLimiter, validateBody(resetPasswordSchema), resetPassword);
router.post('/change-password', authenticate, validateBody(changePasswordSchema), changePassword);
router.get('/me', authenticate, getMe);

export default router;
