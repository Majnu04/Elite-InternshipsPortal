import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import { Request, Response } from 'express';
import { env } from '../config/env';
import { User } from '../models/User';
import { Intern } from '../models/Intern';
import { Mentor } from '../models/Mentor';
import { InternshipApplication } from '../models/InternshipApplication';
import { recordAuditLog } from '../services/audit.service';
import { createBulkNotifications } from '../services/notification.service';
import { getPortalBaseUrl, isEmailConfigured, sendPortalEmail } from '../services/email.service';
import { AppError, asyncHandler } from '../utils/errors';
import { signAccessToken, signRefreshToken, verifyRefreshToken } from '../utils/jwt';

function setAuthCookies(res: Response, accessToken: string, refreshToken: string): void {
  const isProd = env.nodeEnv === 'production';
  res.cookie('accessToken', accessToken, {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? 'none' : 'lax',
    maxAge: 15 * 60 * 1000,
  });
  res.cookie('refreshToken', refreshToken, {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? 'none' : 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
}

export const login = asyncHandler(async (req: Request, res: Response) => {
  const { email, password } = req.body as { email: string; password: string };
  const user = await User.findOne({ email }).select('+passwordHash');

  if (!user) {
    await recordAuditLog({
      req,
      actorEmail: email,
      action: 'AUTH_LOGIN_FAILED',
      resourceType: 'User',
      details: { reason: 'User not found' },
    });
    throw new AppError(401, 'Invalid email or password', 'INVALID_CREDENTIALS');
  }

  if (!user.isActive) {
    let applicationStatus: string | undefined;
    if (user.role === 'STUDENT') {
      const application = await InternshipApplication.findOne({ userId: user._id })
        .select('status')
        .lean();
      applicationStatus = application?.status;
    }

    await recordAuditLog({
      req,
      actorId: user._id,
      actorEmail: user.email,
      actorRole: user.role,
      action: applicationStatus === 'Pending' ? 'AUTH_LOGIN_BLOCKED_PENDING_APPROVAL' : 'AUTH_LOGIN_BLOCKED_INACTIVE',
      resourceType: 'User',
      resourceId: user._id,
    });

    if (applicationStatus === 'Pending') {
      throw new AppError(
        403,
        'Your internship application is pending administrator approval. You will be able to sign in once your account is activated.',
        'APPLICATION_PENDING'
      );
    }
    if (applicationStatus === 'Rejected') {
      throw new AppError(
        403,
        'Your internship application was not approved. Please contact the administrator for more information.',
        'APPLICATION_REJECTED'
      );
    }
    throw new AppError(403, 'Account is deactivated. Contact administrator.', 'ACCOUNT_INACTIVE');
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    await recordAuditLog({
      req,
      actorId: user._id,
      actorEmail: user.email,
      actorRole: user.role,
      action: 'AUTH_LOGIN_FAILED',
      resourceType: 'User',
      resourceId: user._id,
      details: { reason: 'Incorrect password' },
    });
    throw new AppError(401, 'Invalid email or password', 'INVALID_CREDENTIALS');
  }

  const now = new Date();
  user.lastLoginAt = now;

  const accessToken = signAccessToken({
    sub: String(user._id),
    email: user.email,
    role: user.role,
  });
  const refreshToken = signRefreshToken({
    sub: String(user._id),
    role: user.role,
  });

  setAuthCookies(res, accessToken, refreshToken);

  const [, , internProfile, mentorProfile] = await Promise.all([
    User.updateOne({ _id: user._id }, { $set: { lastLoginAt: now } }),
    recordAuditLog({
      req,
      actorId: user._id,
      actorEmail: user.email,
      actorRole: user.role,
      action: 'AUTH_LOGIN_SUCCESS',
      resourceType: 'User',
      resourceId: user._id,
    }),
    user.role === 'STUDENT'
      ? Intern.findOne({ userId: user._id }).populate('batchId', 'name code').lean()
      : Promise.resolve(null),
    user.role === 'MENTOR'
      ? Mentor.findOne({ userId: user._id }).lean()
      : Promise.resolve(null),
  ]);

  res.json({
    success: true,
    data: {
      accessToken,
      refreshToken,
      user: {
        id: String(user._id),
        name: user.name,
        email: user.email,
        role: user.role,
        isActive: user.isActive,
        mustChangePassword: user.mustChangePassword,
        lastLoginAt: user.lastLoginAt,
      },
      internProfile,
      mentorProfile,
    },
  });
});

export const refreshSession = asyncHandler(async (req: Request, res: Response) => {
  const token = req.body?.refreshToken || req.cookies?.refreshToken;
  if (!token) {
    throw new AppError(401, 'Refresh token missing', 'UNAUTHORIZED');
  }

  let decoded;
  try {
    decoded = verifyRefreshToken(token);
  } catch {
    throw new AppError(401, 'Invalid or expired refresh token', 'TOKEN_INVALID');
  }

  const user = await User.findById(decoded.sub);
  if (!user || !user.isActive) {
    throw new AppError(401, 'Account unavailable or deactivated', 'UNAUTHORIZED');
  }

  const accessToken = signAccessToken({
    sub: String(user._id),
    email: user.email,
    role: user.role,
  });
  const newRefreshToken = signRefreshToken({
    sub: String(user._id),
    role: user.role,
  });

  setAuthCookies(res, accessToken, newRefreshToken);

  res.json({
    success: true,
    data: {
      accessToken,
      refreshToken: newRefreshToken,
    },
  });
});

export const logout = asyncHandler(async (req: Request, res: Response) => {
  const isProd = env.nodeEnv === 'production';
  res.clearCookie('accessToken', { httpOnly: true, secure: isProd, sameSite: isProd ? 'none' : 'lax' });
  res.clearCookie('refreshToken', { httpOnly: true, secure: isProd, sameSite: isProd ? 'none' : 'lax' });

  if (req.user) {
    await recordAuditLog({
      req,
      action: 'AUTH_LOGOUT',
      resourceType: 'User',
      resourceId: req.user._id,
    });
  }

  res.json({ success: true, message: 'Logged out successfully' });
});

export const applyForInternship = asyncHandler(async (req: Request, res: Response) => {
  const body = req.body as {
    name: string;
    email: string;
    password: string;
    phone: string;
    college: string;
    department: string;
    degree: string;
    graduationYear: number;
    internshipRole: string;
    technologyDomain: string;
    mode: 'Remote' | 'Hybrid' | 'On-site';
    preferredDurationLabel: string;
    motivation: string;
  };

  const existingUser = await User.findOne({ email: body.email });
  if (existingUser) {
    throw new AppError(
      409,
      'An account with this email already exists. Please sign in or contact the administrator.',
      'EMAIL_EXISTS'
    );
  }

  const passwordHash = await bcrypt.hash(body.password, 12);

  let user;
  try {
    user = await User.create({
      name: body.name,
      email: body.email,
      passwordHash,
      role: 'STUDENT',
      isActive: false,
      mustChangePassword: false,
    });
  } catch (err) {
    if ((err as { code?: number })?.code === 11000) {
      throw new AppError(
        409,
        'An account with this email already exists. Please sign in or contact the administrator.',
        'EMAIL_EXISTS'
      );
    }
    throw err;
  }

  try {
    const application = await InternshipApplication.create({
      userId: user._id,
      phone: body.phone,
      college: body.college,
      department: body.department,
      degree: body.degree,
      graduationYear: body.graduationYear,
      internshipRole: body.internshipRole,
      technologyDomain: body.technologyDomain,
      mode: body.mode,
      preferredDurationLabel: body.preferredDurationLabel,
      motivation: body.motivation,
      status: 'Pending',
    });

    await recordAuditLog({
      req,
      actorId: user._id,
      actorEmail: user.email,
      actorRole: user.role,
      action: 'INTERNSHIP_APPLICATION_SUBMITTED',
      resourceType: 'InternshipApplication',
      resourceId: application._id,
      details: {
        internshipRole: body.internshipRole,
        technologyDomain: body.technologyDomain,
        mode: body.mode,
        preferredDurationLabel: body.preferredDurationLabel,
      },
    });

    const activeAdmins = await User.find({
      role: { $in: ['SUPER_ADMIN', 'ADMIN'] },
      isActive: true,
    })
      .select('_id')
      .lean();
    if (activeAdmins.length > 0) {
      await createBulkNotifications(
        activeAdmins.map((a) => a._id),
        {
          type: 'SYSTEM',
          title: 'New Internship Application Pending Approval',
          message: `${user.name} applied for ${body.internshipRole} (${body.technologyDomain}). Review to approve or reject.`,
          link: '/admin/applications',
          metadata: {
            applicationId: String(application._id),
            applicantEmail: user.email,
          },
        }
      );
    }

    const mailResult = await sendPortalEmail({
      to: user.email,
      subject: 'Internship Application Received - Elite CareerHub',
      recipientName: user.name,
      badge: 'Application Received',
      heading: 'Your Internship Application Has Been Received',
      paragraphs: [
        'Thank you for applying for an internship with Elite Digital Solutions through Elite CareerHub.',
        'Your application is currently pending review by our team. You will be able to sign in to Elite CareerHub only after an administrator approves your application and activates your account.',
        'If your application is approved, you will receive a confirmation email with your next steps.',
      ],
      details: [
        { label: 'Applicant Name', value: user.name },
        { label: 'Internship Role', value: body.internshipRole },
        { label: 'Technology Domain', value: body.technologyDomain },
        { label: 'Mode', value: body.mode },
        { label: 'Status', value: 'Pending Administrator Approval' },
      ],
      ctaLabel: 'Elite CareerHub',
      ctaUrl: `${getPortalBaseUrl()}/login`,
    });

    res.status(201).json({
      success: true,
      message:
        'Application submitted successfully. Your account will be activated after administrator approval.',
      data: {
        applicationId: String(application._id),
        status: application.status,
        name: user.name,
        email: user.email,
      },
      emailSent: mailResult.emailSent,
      smtpConfigured: mailResult.smtpConfigured,
    });
  } catch (err) {
    await User.deleteOne({ _id: user._id });
    throw err;
  }
});

export const getMe = asyncHandler(async (req: Request, res: Response) => {
  const user = req.user!;
  let internProfile = null;
  let mentorProfile = null;

  if (user.role === 'STUDENT') {
    internProfile = await Intern.findOne({ userId: user._id })
      .populate('programId', 'title code technologyDomain durationLabel')
      .populate('batchId', 'name code startDate endDate status')
      .populate({
        path: 'mentorId',
        populate: { path: 'userId', select: 'name email' },
      });
  } else if (user.role === 'MENTOR') {
    mentorProfile = await Mentor.findOne({ userId: user._id });
  }

  res.json({
    success: true,
    data: {
      user: {
        id: String(user._id),
        name: user.name,
        email: user.email,
        role: user.role,
        isActive: user.isActive,
        mustChangePassword: user.mustChangePassword,
        lastLoginAt: user.lastLoginAt,
      },
      internProfile,
      mentorProfile,
    },
  });
});

export const forgotPassword = asyncHandler(async (req: Request, res: Response) => {
  const { email } = req.body as { email: string };
  const user = await User.findOne({ email });

  if (!user || !user.isActive) {
    res.json({
      success: true,
      emailSent: false,
      message:
        'If an active account exists for this email, a password reset request has been processed. Contact an administrator if email delivery is not configured.',
    });
    return;
  }

  const rawToken = crypto.randomBytes(32).toString('hex');
  const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');
  user.passwordResetTokenHash = tokenHash;
  user.passwordResetExpiresAt = new Date(Date.now() + 30 * 60 * 1000);
  await user.save();

  await recordAuditLog({
    req,
    actorId: user._id,
    actorEmail: user.email,
    actorRole: user.role,
    action: 'AUTH_PASSWORD_RESET_REQUESTED',
    resourceType: 'User',
    resourceId: user._id,
  });

  const smtpConfigured = isEmailConfigured();
  let emailSent = false;
  if (smtpConfigured) {
    const resetUrl = `${getPortalBaseUrl()}/reset-password?token=${encodeURIComponent(rawToken)}`;
    const mailResult = await sendPortalEmail({
      to: user.email,
      subject: 'Password Reset Request - Elite CareerHub',
      recipientName: user.name,
      badge: 'Security Notice',
      heading: 'Reset Your Elite CareerHub Password',
      paragraphs: [
        'We received a request to reset the password for your Elite CareerHub account. Use the button below within 30 minutes to set a new password.',
        'If you did not request a password reset, you can safely ignore this email.',
      ],
      ctaLabel: 'Reset Password',
      ctaUrl: resetUrl,
    });
    emailSent = mailResult.emailSent;
  }

  res.json({
    success: true,
    emailSent,
    smtpConfigured,
    message: emailSent
      ? `Password reset instructions sent to ${user.email}.`
      : smtpConfigured
      ? 'Password reset token generated, but email delivery failed. Contact an administrator if needed.'
      : 'Password reset token generated. Automated email delivery is not configured on this server; an administrator can provide the reset link or reset the password.',
    ...(env.nodeEnv !== 'production' ? { resetToken: rawToken } : {}),
  });
});

export const resetPassword = asyncHandler(async (req: Request, res: Response) => {
  const { token, newPassword } = req.body as { token: string; newPassword: string };
  const tokenHash = crypto.createHash('sha256').update(token).digest('hex');

  const user = await User.findOne({
    passwordResetTokenHash: tokenHash,
    passwordResetExpiresAt: { $gt: new Date() },
  }).select('+passwordResetTokenHash +passwordResetExpiresAt');

  if (!user) {
    throw new AppError(400, 'Reset token is invalid or has expired', 'INVALID_RESET_TOKEN');
  }

  user.passwordHash = await bcrypt.hash(newPassword, 12);
  user.passwordResetTokenHash = undefined;
  user.passwordResetExpiresAt = undefined;
  user.mustChangePassword = false;
  await user.save();

  await recordAuditLog({
    req,
    actorId: user._id,
    actorEmail: user.email,
    actorRole: user.role,
    action: 'AUTH_PASSWORD_RESET_COMPLETED',
    resourceType: 'User',
    resourceId: user._id,
  });

  res.json({ success: true, message: 'Password has been reset successfully' });
});

export const changePassword = asyncHandler(async (req: Request, res: Response) => {
  const { currentPassword, newPassword } = req.body as {
    currentPassword: string;
    newPassword: string;
  };

  const user = await User.findById(req.user!._id).select('+passwordHash');
  if (!user) {
    throw new AppError(404, 'Account not found', 'NOT_FOUND');
  }

  const valid = await user.comparePassword(currentPassword);
  if (!valid) {
    throw new AppError(400, 'Current password is incorrect', 'INVALID_CURRENT_PASSWORD');
  }

  user.passwordHash = await bcrypt.hash(newPassword, 12);
  user.mustChangePassword = false;
  await user.save();

  await recordAuditLog({
    req,
    action: 'AUTH_PASSWORD_CHANGED',
    resourceType: 'User',
    resourceId: user._id,
  });

  res.json({ success: true, message: 'Password updated successfully' });
});
