import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().email('Valid email is required').trim().toLowerCase(),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export const forgotPasswordSchema = z.object({
  email: z.string().email('Valid email is required').trim().toLowerCase(),
});

export const applyInternshipSchema = z.object({
  name: z.string().min(2, 'Full name must be at least 2 characters').max(120).trim(),
  email: z.string().email('Valid email is required').trim().toLowerCase(),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(100, 'Password too long'),
  phone: z.string().trim().max(30).optional().default(''),
  college: z.string().min(2, 'College name is required').max(200).trim(),
  department: z.string().min(2, 'Department is required').max(150).trim(),
  degree: z.string().min(2, 'Degree is required').max(120).trim(),
  graduationYear: z.coerce
    .number()
    .int()
    .min(2000, 'Graduation year looks invalid')
    .max(2040, 'Graduation year looks invalid'),
  internshipRole: z.string().min(2, 'Internship role is required').max(150).trim(),
  technologyDomain: z.string().min(2, 'Technology domain is required').max(120).trim(),
  mode: z.enum(['Remote', 'Hybrid', 'On-site']).default('Remote'),
  preferredDurationLabel: z
    .string()
    .min(2)
    .max(80)
    .trim()
    .optional()
    .default('3 Months (12 Weeks)'),
  motivation: z.string().max(1000).trim().optional().default(''),
});

export const resetPasswordSchema = z.object({
  token: z.string().min(10, 'Reset token is required'),
  newPassword: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(100, 'Password too long'),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: z
    .string()
    .min(8, 'New password must be at least 8 characters')
    .max(100, 'Password too long'),
});

export const createAdminUserSchema = z.object({
  name: z.string().min(2).max(120).trim(),
  email: z.string().email().trim().toLowerCase(),
  password: z.string().min(8).max(100),
  role: z.enum(['SUPER_ADMIN', 'ADMIN']),
});
