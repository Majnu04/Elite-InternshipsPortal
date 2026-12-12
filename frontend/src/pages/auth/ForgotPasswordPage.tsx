import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Mail } from 'lucide-react';
import { apiRequest } from '../../services/api';

export const ForgotPasswordPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [responseMsg, setResponseMsg] = useState<string | null>(null);
  const [devResetToken, setDevResetToken] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setResponseMsg(null);
    setDevResetToken(null);
    setSubmitting(true);
    try {
      const res = await apiRequest<{ message: string; resetToken?: string }>(
        '/auth/forgot-password',
        {
          method: 'POST',
          skipAuthRefresh: true,
          body: JSON.stringify({ email }),
        }
      );
      setResponseMsg(res.message);
      if (res.resetToken) {
        setDevResetToken(res.resetToken);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to process request');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#020617] px-4 py-10">
      <div className="eds-card w-full max-w-md p-8">
        <Link
          to="/login"
          className="mb-6 inline-flex items-center gap-1.5 text-xs font-semibold text-[#8BB5FF] hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Sign In
        </Link>

        <p className="text-[11px] font-bold uppercase tracking-wider text-[#8BB5FF]">
          Elite CareerHub · By Elite Digital Solutions
        </p>
        <h1 className="mt-1 font-heading text-2xl font-bold text-white">Reset Password</h1>
        <p className="mt-1.5 text-sm text-[#9CA3AF]">
          Enter your registered Elite CareerHub email address to request a password reset token.
        </p>

        {error && (
          <div className="mt-4 rounded-xl border border-[#EF4444]/40 bg-[#EF4444]/10 p-3 text-sm text-[#FCA5A5]">
            {error}
          </div>
        )}

        {responseMsg && (
          <div className="mt-4 rounded-xl border border-[#2563EB]/40 bg-[#2563EB]/10 p-4 text-sm text-[#E5E7EB]">
            <p>{responseMsg}</p>
            {devResetToken && (
              <div className="mt-3 border-t border-[#1E293B] pt-2 text-xs">
                <p className="text-[#9CA3AF]">Development Reset Token:</p>
                <code className="mt-1 block break-all font-mono text-[#4ADE80]">
                  {devResetToken}
                </code>
                <Link
                  to={`/reset-password?token=${encodeURIComponent(devResetToken)}`}
                  className="mt-2 inline-block font-semibold text-[#8BB5FF] underline"
                >
                  Continue to Reset Password
                </Link>
              </div>
            )}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="reset-email" className="eds-label">
              Email Address
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[#64748B]" />
              <input
                id="reset-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                className="eds-input pl-10"
              />
            </div>
          </div>

          <button type="submit" disabled={submitting} className="btn-primary w-full py-2.5">
            {submitting ? 'Submitting...' : 'Request Password Reset'}
          </button>
        </form>
      </div>
    </div>
  );
};
