import React, { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, KeyRound } from 'lucide-react';
import { apiRequest } from '../../services/api';

export const ResetPasswordPage: React.FC = () => {
  const [params] = useSearchParams();
  const [token, setToken] = useState(params.get('token') || '');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (newPassword.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    setSubmitting(true);
    try {
      await apiRequest('/auth/reset-password', {
        method: 'POST',
        skipAuthRefresh: true,
        body: JSON.stringify({ token, newPassword }),
      });
      setDone(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to reset password');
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
        <h1 className="mt-1 font-heading text-2xl font-bold text-white">Set New Password</h1>
        <p className="mt-1.5 text-sm text-[#9CA3AF]">
          Enter your reset token and choose a strong new password.
        </p>

        {error && (
          <div className="mt-4 rounded-xl border border-[#EF4444]/40 bg-[#EF4444]/10 p-3 text-sm text-[#FCA5A5]">
            {error}
          </div>
        )}

        {done ? (
          <div className="mt-6 rounded-xl border border-[#22C55E]/30 bg-[#22C55E]/10 p-5 text-center">
            <CheckCircle2 className="mx-auto h-8 w-8 text-[#4ADE80]" />
            <p className="mt-3 text-sm font-semibold text-white">Password reset successfully</p>
            <Link to="/login" className="btn-primary mt-4 w-full">
              Proceed to Login
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label htmlFor="token" className="eds-label">
                Reset Token
              </label>
              <input
                id="token"
                type="text"
                required
                value={token}
                onChange={(e) => setToken(e.target.value)}
                placeholder="Paste reset token"
                className="eds-input font-mono text-xs"
              />
            </div>

            <div>
              <label htmlFor="newPassword" className="eds-label">
                New Password
              </label>
              <div className="relative">
                <KeyRound className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[#64748B]" />
                <input
                  id="newPassword"
                  type="password"
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Minimum 8 characters"
                  className="eds-input pl-10"
                />
              </div>
            </div>

            <div>
              <label htmlFor="confirmPassword" className="eds-label">
                Confirm New Password
              </label>
              <input
                id="confirmPassword"
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter new password"
                className="eds-input"
              />
            </div>

            <button type="submit" disabled={submitting} className="btn-primary w-full py-2.5">
              {submitting ? 'Updating...' : 'Reset Password'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
