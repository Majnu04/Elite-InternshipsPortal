import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Lock,
  Mail,
  ShieldCheck,
} from 'lucide-react';
import { apiRequest } from '../../services/api';
import {
  ALL_COURSE_CATEGORIES,
  INTERNSHIP_PERIOD_OPTIONS,
} from '../../constants/domains';

const applySchema = z
  .object({
    name: z.string().min(2, 'Enter your full name').max(120).trim(),
    email: z.string().email('Enter a valid email address').trim().toLowerCase(),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .max(100, 'Password is too long'),
    confirmPassword: z.string().min(1, 'Confirm your password'),
    phone: z.string().max(30, 'Phone number is too long').optional(),
    college: z.string().min(2, 'Enter your college or university').max(200).trim(),
    department: z.string().min(2, 'Enter your department').max(150).trim(),
    degree: z.string().min(2, 'Enter your degree').max(120).trim(),
    graduationYear: z
      .number({ invalid_type_error: 'Enter your graduation year' })
      .int('Enter a valid graduation year')
      .min(2000, 'Graduation year looks invalid')
      .max(2040, 'Graduation year looks invalid'),
    internshipRole: z.string().min(2, 'Enter the internship role').max(150).trim(),
    technologyDomain: z.string().min(2, 'Select a technology domain'),
    mode: z.enum(['Remote', 'Hybrid', 'On-site']),
    preferredDurationLabel: z.string().min(2, 'Select a preferred duration'),
    motivation: z
      .string()
      .max(1000, 'Please keep your response under 1000 characters')
      .optional(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

type ApplyFormValues = z.infer<typeof applySchema>;

interface ApplyResponse {
  success: boolean;
  message: string;
  data: {
    applicationId: string;
    status: string;
    name: string;
    email: string;
  };
  emailSent?: boolean;
  smtpConfigured?: boolean;
}

export const ApplyPage: React.FC = () => {
  const [serverError, setServerError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState<ApplyResponse | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ApplyFormValues>({
    resolver: zodResolver(applySchema),
    defaultValues: {
      degree: 'B.Tech',
      graduationYear: new Date().getFullYear(),
      technologyDomain: 'Full Stack Web Development',
      mode: 'Remote',
      preferredDurationLabel: '3 Months (12 Weeks)',
      phone: '',
      motivation: '',
    },
  });

  const onSubmit = async (values: ApplyFormValues) => {
    setServerError(null);
    try {
      const res = await apiRequest<ApplyResponse>('/auth/apply', {
        method: 'POST',
        skipAuthRefresh: true,
        body: JSON.stringify({
          name: values.name,
          email: values.email,
          password: values.password,
          phone: values.phone || '',
          college: values.college,
          department: values.department,
          degree: values.degree,
          graduationYear: values.graduationYear,
          internshipRole: values.internshipRole,
          technologyDomain: values.technologyDomain,
          mode: values.mode,
          preferredDurationLabel: values.preferredDurationLabel,
          motivation: values.motivation || '',
        }),
      });
      setSubmitted(res);
    } catch (err) {
      setServerError(err instanceof Error ? err.message : 'Unable to submit application');
    }
  };

  return (
    <div
      className="flex min-h-screen flex-col justify-between bg-[#020617] px-4 py-8 text-[#E5E7EB]"
      style={{
        backgroundImage:
          'radial-gradient(900px at 15% 15%, rgba(37,99,235,0.18), transparent 45%), radial-gradient(700px at 85% 20%, rgba(34,197,94,0.08), transparent 40%)',
      }}
    >
      <header className="mx-auto flex w-full max-w-5xl flex-wrap items-center justify-between gap-3">
        <Link to="/login" className="flex items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#1E293B] bg-black sm:h-12 sm:w-12">
            <img
              src="/logo.png"
              alt="Elite CareerHub by Elite Digital Solutions"
              className="h-10 w-10 object-contain sm:h-11 sm:w-11"
            />
          </div>
          <div>
            <p className="font-heading text-sm font-bold text-white sm:text-base">
              Elite CareerHub
            </p>
            <p className="text-xs text-[#8BB5FF]">By Elite Digital Solutions</p>
          </div>
        </Link>
        <div className="flex items-center gap-2">
          <Link to="/verify-certificate" className="btn-secondary px-3 py-2 text-xs">
            <ShieldCheck className="h-4 w-4 text-[#22C55E]" />
            Verify Certificate
          </Link>
          <Link to="/login" className="btn-secondary px-3 py-2 text-xs">
            Sign In
          </Link>
        </div>
      </header>

      <main className="mx-auto my-8 w-full max-w-3xl sm:my-10">
        {submitted ? (
          <div className="eds-card p-5 sm:p-8" role="status" aria-live="polite">
            <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-[#22C55E]/40 bg-[#22C55E]/10 text-[#4ADE80]">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <h1 className="font-heading text-2xl font-bold text-white">
              Application Submitted Successfully
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-[#C7CED9]">{submitted.message}</p>

            <div className="mt-5 rounded-xl border border-[#1E293B] bg-[#020617] p-4 text-sm">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <p className="text-xs uppercase tracking-wider text-[#9CA3AF]">Applicant</p>
                  <p className="mt-0.5 font-semibold text-white">{submitted.data.name}</p>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-wider text-[#9CA3AF]">Email</p>
                  <p className="mt-0.5 break-all font-medium text-white">
                    {submitted.data.email}
                  </p>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-wider text-[#9CA3AF]">Application ID</p>
                  <p className="mt-0.5 font-mono text-xs text-[#8BB5FF]">
                    {submitted.data.applicationId}
                  </p>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-wider text-[#9CA3AF]">Status</p>
                  <p className="mt-0.5 inline-flex items-center gap-1.5 font-semibold text-[#FBBF24]">
                    <Clock className="h-3.5 w-3.5" />
                    Pending Administrator Approval
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-6">
              <h2 className="font-heading text-base font-bold text-white">What happens next?</h2>
              <ol className="mt-3 space-y-2.5 text-sm text-[#C7CED9]">
                <li className="flex gap-2.5">
                  <span className="font-mono text-[#8BB5FF]">1.</span>
                  Your application is reviewed by an Elite Digital Solutions administrator.
                </li>
                <li className="flex gap-2.5">
                  <span className="font-mono text-[#8BB5FF]">2.</span>
                  Once approved, your account is activated and you will receive a confirmation
                  email at <strong className="text-white">{submitted.data.email}</strong>.
                </li>
                <li className="flex gap-2.5">
                  <span className="font-mono text-[#8BB5FF]">3.</span>
                  You can then sign in using your registered email and the password you chose.
                </li>
              </ol>
            </div>

            {!submitted.emailSent && (
              <p className="mt-4 rounded-xl border border-[#2563EB]/30 bg-[#2563EB]/10 p-3 text-xs text-[#C7CED9]">
                {submitted.smtpConfigured
                  ? 'Your application was saved, but the confirmation email could not be delivered. Please keep your email and password safe and try signing in after administrator approval.'
                  : 'Email delivery is not configured on this server. Please keep your email and password safe and try signing in after administrator approval.'}
              </p>
            )}

            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <Link to="/login" className="btn-primary w-full py-3 sm:w-auto">
                Go to Sign In
                <ArrowRight className="h-4 w-4" />
              </Link>
              <a
                href="https://elitedigitalsolutions.co.in/"
                target="_blank"
                rel="noreferrer"
                className="btn-secondary w-full py-3 text-center sm:w-auto"
              >
                Visit Elite Digital Solutions
              </a>
            </div>
          </div>
        ) : (
          <div className="eds-card p-5 sm:p-8">
            <div className="mb-6">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#2563EB]/30 bg-[#2563EB]/10 px-3 py-1 text-xs font-semibold text-[#8BB5FF]">
                Internship Application
              </span>
              <h1 className="mt-4 font-heading text-2xl font-bold text-white sm:text-3xl">
                Apply for an Internship
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-[#9CA3AF]">
                Submit your internship application to Elite Digital Solutions through Elite
                CareerHub. Your student portal access is granted by an administrator after your
                application is approved.
              </p>
              <p className="mt-3 rounded-xl border border-amber-400/40 bg-amber-400/10 p-3 text-xs leading-relaxed text-amber-100">
                <strong className="font-semibold text-amber-200">Please note:</strong> Internships
                are unpaid and no stipend is provided.
              </p>
            </div>

            {serverError && (
              <div
                role="alert"
                className="mb-5 rounded-xl border border-[#EF4444]/40 bg-[#EF4444]/10 px-4 py-3 text-sm text-[#FCA5A5]"
              >
                {serverError}
              </div>
            )}

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-8" noValidate>
              <section>
                <h2 className="mb-4 font-heading text-base font-bold text-white">
                  Personal &amp; Academic Details
                </h2>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="apply-name" className="eds-label">
                      Full Name
                    </label>
                    <input
                      id="apply-name"
                      type="text"
                      autoComplete="name"
                      placeholder="Your full name"
                      className="eds-input"
                      aria-invalid={Boolean(errors.name)}
                      {...register('name')}
                    />
                    {errors.name && (
                      <p className="mt-1 text-xs text-[#F87171]">{errors.name.message}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="apply-email" className="eds-label">
                      Email Address
                    </label>
                    <div className="relative">
                      <Mail className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[#64748B]" />
                      <input
                        id="apply-email"
                        type="email"
                        autoComplete="email"
                        placeholder="name@example.com"
                        className="eds-input pl-10"
                        aria-invalid={Boolean(errors.email)}
                        {...register('email')}
                      />
                    </div>
                    {errors.email && (
                      <p className="mt-1 text-xs text-[#F87171]">{errors.email.message}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="apply-phone" className="eds-label">
                      Phone Number (Optional)
                    </label>
                    <input
                      id="apply-phone"
                      type="tel"
                      autoComplete="tel"
                      placeholder="+91 98765 43210"
                      className="eds-input"
                      aria-invalid={Boolean(errors.phone)}
                      {...register('phone')}
                    />
                    {errors.phone && (
                      <p className="mt-1 text-xs text-[#F87171]">{errors.phone.message}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="apply-college" className="eds-label">
                      College / University
                    </label>
                    <input
                      id="apply-college"
                      type="text"
                      placeholder="Name of your institution"
                      className="eds-input"
                      aria-invalid={Boolean(errors.college)}
                      {...register('college')}
                    />
                    {errors.college && (
                      <p className="mt-1 text-xs text-[#F87171]">{errors.college.message}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="apply-department" className="eds-label">
                      Department
                    </label>
                    <input
                      id="apply-department"
                      type="text"
                      placeholder="e.g., CSE, IT, ECE"
                      className="eds-input"
                      aria-invalid={Boolean(errors.department)}
                      {...register('department')}
                    />
                    {errors.department && (
                      <p className="mt-1 text-xs text-[#F87171]">{errors.department.message}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="apply-degree" className="eds-label">
                      Degree
                    </label>
                    <input
                      id="apply-degree"
                      type="text"
                      placeholder="e.g., B.Tech"
                      className="eds-input"
                      aria-invalid={Boolean(errors.degree)}
                      {...register('degree')}
                    />
                    {errors.degree && (
                      <p className="mt-1 text-xs text-[#F87171]">{errors.degree.message}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="apply-graduation-year" className="eds-label">
                      Graduation Year
                    </label>
                    <input
                      id="apply-graduation-year"
                      type="number"
                      min={2000}
                      max={2040}
                      className="eds-input"
                      aria-invalid={Boolean(errors.graduationYear)}
                      {...register('graduationYear', { valueAsNumber: true })}
                    />
                    {errors.graduationYear && (
                      <p className="mt-1 text-xs text-[#F87171]">
                        {errors.graduationYear.message}
                      </p>
                    )}
                  </div>
                </div>
              </section>

              <section className="border-t border-[#1E293B] pt-6">
                <h2 className="mb-4 font-heading text-base font-bold text-white">
                  Internship Preferences
                </h2>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="apply-role" className="eds-label">
                      Internship Role
                    </label>
                    <input
                      id="apply-role"
                      type="text"
                      placeholder="e.g., Full Stack Developer Intern"
                      className="eds-input"
                      aria-invalid={Boolean(errors.internshipRole)}
                      {...register('internshipRole')}
                    />
                    {errors.internshipRole && (
                      <p className="mt-1 text-xs text-[#F87171]">
                        {errors.internshipRole.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="apply-domain" className="eds-label">
                      Technology Domain
                    </label>
                    <select
                      id="apply-domain"
                      className="eds-input"
                      aria-invalid={Boolean(errors.technologyDomain)}
                      {...register('technologyDomain')}
                    >
                      {ALL_COURSE_CATEGORIES.map((domain) => (
                        <option key={domain} value={domain}>
                          {domain}
                        </option>
                      ))}
                    </select>
                    {errors.technologyDomain && (
                      <p className="mt-1 text-xs text-[#F87171]">
                        {errors.technologyDomain.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="apply-mode" className="eds-label">
                      Preferred Mode
                    </label>
                    <select id="apply-mode" className="eds-input" {...register('mode')}>
                      <option value="Remote">Remote</option>
                      <option value="Hybrid">Hybrid</option>
                      <option value="On-site">On-site</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="apply-duration" className="eds-label">
                      Preferred Duration
                    </label>
                    <select
                      id="apply-duration"
                      className="eds-input"
                      {...register('preferredDurationLabel')}
                    >
                      {INTERNSHIP_PERIOD_OPTIONS.map((option) => (
                        <option key={option.internLabel} value={option.internLabel}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="sm:col-span-2">
                    <label htmlFor="apply-motivation" className="eds-label">
                      Why do you want to join this internship? (Optional)
                    </label>
                    <textarea
                      id="apply-motivation"
                      rows={3}
                      placeholder="Share your interests, goals or relevant projects."
                      className="eds-input resize-y"
                      aria-invalid={Boolean(errors.motivation)}
                      {...register('motivation')}
                    />
                    {errors.motivation && (
                      <p className="mt-1 text-xs text-[#F87171]">{errors.motivation.message}</p>
                    )}
                  </div>
                </div>
              </section>

              <section className="border-t border-[#1E293B] pt-6">
                <h2 className="mb-1.5 font-heading text-base font-bold text-white">
                  Create Your Login Password
                </h2>
                <p className="mb-4 text-xs text-[#9CA3AF]">
                  You will use this email and password to sign in after your application is
                  approved.
                </p>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="apply-password" className="eds-label">
                      Password
                    </label>
                    <div className="relative">
                      <Lock className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[#64748B]" />
                      <input
                        id="apply-password"
                        type="password"
                        autoComplete="new-password"
                        placeholder="Minimum 8 characters"
                        className="eds-input pl-10"
                        aria-invalid={Boolean(errors.password)}
                        {...register('password')}
                      />
                    </div>
                    {errors.password && (
                      <p className="mt-1 text-xs text-[#F87171]">{errors.password.message}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="apply-confirm-password" className="eds-label">
                      Confirm Password
                    </label>
                    <div className="relative">
                      <Lock className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[#64748B]" />
                      <input
                        id="apply-confirm-password"
                        type="password"
                        autoComplete="new-password"
                        placeholder="Re-enter your password"
                        className="eds-input pl-10"
                        aria-invalid={Boolean(errors.confirmPassword)}
                        {...register('confirmPassword')}
                      />
                    </div>
                    {errors.confirmPassword && (
                      <p className="mt-1 text-xs text-[#F87171]">
                        {errors.confirmPassword.message}
                      </p>
                    )}
                  </div>
                </div>
              </section>

              <div className="space-y-3 border-t border-[#1E293B] pt-6">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="btn-primary w-full py-3"
                >
                  {isSubmitting ? 'Submitting Application...' : 'Submit Internship Application'}
                  <ArrowRight className="h-4 w-4" />
                </button>
                <p className="text-center text-xs text-[#9CA3AF]">
                  Already have an account?{' '}
                  <Link to="/login" className="font-semibold text-[#8BB5FF] hover:underline">
                    Sign In
                  </Link>
                </p>
              </div>
            </form>
          </div>
        )}
      </main>

      <footer className="mx-auto flex w-full max-w-5xl flex-col items-center justify-between gap-2 border-t border-[#1E293B] pt-6 text-xs text-[#9CA3AF] sm:flex-row">
        <p>
          © {new Date().getFullYear()} Elite CareerHub · By Elite Digital Solutions. All rights
          reserved.
        </p>
        <div className="flex items-center gap-4">
          <Link to="/login" className="hover:text-white">
            Sign In
          </Link>
          <Link to="/verify-certificate" className="hover:text-white">
            Certificate Verification
          </Link>
        </div>
      </footer>
    </div>
  );
};
