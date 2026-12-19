import React, { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ArrowRight, Lock, Mail, ShieldCheck, UserPlus } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { getHomePathForRole } from '../../components/shared/ProtectedRoute';

const loginSchema = z.object({
  email: z.string().email('Enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

type LoginForm = z.infer<typeof loginSchema>;

export const LoginPage: React.FC = () => {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
  });

  if (user) {
    return <Navigate to={getHomePathForRole(user.role)} replace />;
  }

  const onSubmit = async (values: LoginForm) => {
    setServerError(null);
    try {
      const signedIn = await login(values.email, values.password);
      navigate(getHomePathForRole(signedIn.role), { replace: true });
    } catch (err) {
      setServerError(err instanceof Error ? err.message : 'Unable to sign in');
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
        <div className="flex items-center gap-3">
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
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link to="/apply" className="btn-primary px-3 py-2 text-xs">
            <UserPlus className="h-4 w-4" />
            Apply for Internship
          </Link>
          <Link to="/verify-certificate" className="btn-secondary px-3 py-2 text-xs">
            <ShieldCheck className="h-4 w-4 text-[#22C55E]" />
            Verify Certificate
          </Link>
        </div>
      </header>

      <main className="mx-auto my-8 w-full max-w-md sm:my-10">
        <div className="eds-card p-5 sm:p-8">
          <div className="mb-6">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#2563EB]/30 bg-[#2563EB]/10 px-3 py-1 text-xs font-semibold text-[#8BB5FF]">
              Official Internship Ecosystem
            </span>
            <h1 className="mt-4 font-heading text-2xl font-bold text-white">
              Sign in to Elite CareerHub
            </h1>
            <p className="mt-1.5 text-sm text-[#9CA3AF]">
              Access your internship workspace using credentials provisioned by Elite Digital Solutions.
            </p>
            <p className="mt-2 text-xs font-semibold uppercase tracking-[0.22em] text-[#8BB5FF]">
              Learn. Build. Grow.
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

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
            <div>
              <label htmlFor="email" className="eds-label">
                Email Address
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[#64748B]" />
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  placeholder="name@elitedigitalsolutions.co.in"
                  className="eds-input pl-10"
                  {...register('email')}
                />
              </div>
              {errors.email && (
                <p className="mt-1 text-xs text-[#F87171]">{errors.email.message}</p>
              )}
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label htmlFor="password" className="eds-label mb-0">
                  Password
                </label>
                <Link
                  to="/forgot-password"
                  className="text-xs font-medium text-[#8BB5FF] hover:underline"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[#64748B]" />
                <input
                  id="password"
                  type="password"
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  className="eds-input pl-10"
                  {...register('password')}
                />
              </div>
              {errors.password && (
                <p className="mt-1 text-xs text-[#F87171]">{errors.password.message}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="btn-primary mt-2 w-full py-3"
            >
              {isSubmitting ? 'Signing in...' : 'Sign In'}
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <div className="mt-5 border-t border-[#1E293B] pt-4">
            <p className="mb-2 text-xs text-[#9CA3AF]">
              Looking to join our internship programme? Submit your details online (unpaid,
              mentor-guided programme).
            </p>
            <Link to="/apply" className="btn-secondary w-full py-2.5 text-sm">
              <UserPlus className="h-4 w-4" />
              Apply for Internship
            </Link>
          </div>

          <div className="mt-4 text-xs text-[#9CA3AF]">
            New applicants can submit an internship application. Student accounts are activated by
            authorized Elite Digital Solutions administrators after review.
          </div>
        </div>
      </main>

      <footer className="mx-auto flex w-full max-w-5xl flex-col items-center justify-between gap-2 border-t border-[#1E293B] pt-6 text-xs text-[#9CA3AF] sm:flex-row">
        <p>
          © {new Date().getFullYear()} Elite CareerHub · By Elite Digital Solutions. All rights
          reserved.
        </p>
        <div className="flex items-center gap-4">
          <a
            href="https://www.elitecareerhub.in/"
            target="_blank"
            rel="noreferrer"
            className="hover:text-white"
          >
            Official Portal
          </a>
          <Link to="/verify-certificate" className="hover:text-white">
            Certificate Verification
          </Link>
        </div>
      </footer>
    </div>
  );
};
