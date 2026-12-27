import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { CheckCircle2, MailX, ShieldCheck } from 'lucide-react';
import { apiRequest } from '../../services/api';

interface UnsubDetails {
  email: string;
  fullName: string;
  status: string;
  eventTitle: string;
  organizer: string;
}

export const WebinarPreferencesPage: React.FC = () => {
  const { token } = useParams<{ token?: string }>();
  const [info, setInfo] = useState<UnsubDetails | null>(null);
  const [reason, setReason] = useState('');
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(Boolean(token));
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!token) return;
    setLoading(true);
    apiRequest<{ data: UnsubDetails }>(`/webinars/unsubscribe/${encodeURIComponent(token)}`, {
      skipAuthRefresh: true,
    })
      .then((res) => {
        setInfo(res.data);
        if (res.data.status === 'Unsubscribed') setDone(true);
      })
      .catch((err) => setError(err instanceof Error ? err.message : 'Invalid preference link'))
      .finally(() => setLoading(false));
  }, [token]);

  const handleConfirm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setSubmitting(true);
    setError(null);
    try {
      await apiRequest(`/webinars/unsubscribe/${encodeURIComponent(token)}`, {
        method: 'POST',
        skipAuthRefresh: true,
        body: JSON.stringify({ reason: reason.trim() || 'Unsubscribed by recipient' }),
      });
      setDone(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update preferences');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="flex min-h-screen flex-col justify-between bg-[#020617] px-4 py-8 text-[#E5E7EB]"
      style={{
        backgroundImage:
          'radial-gradient(900px at 15% 15%, rgba(37,99,235,0.16), transparent 45%)',
      }}
    >
      <header className="mx-auto flex w-full max-w-4xl items-center justify-between gap-3">
        <Link to="/login" className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center overflow-hidden rounded-full border border-[#1E293B] bg-black">
            <img src="/logo.png" alt="Elite CareerHub" className="h-10 w-10 object-contain" />
          </div>
          <div>
            <p className="font-heading text-sm font-bold text-white">Elite CareerHub</p>
            <p className="text-xs text-[#8BB5FF]">By Elite Digital Solutions</p>
          </div>
        </Link>
        <Link to="/login" className="btn-secondary px-3 py-2 text-xs">
          <ShieldCheck className="h-4 w-4 text-[#22C55E]" />
          Portal Sign In
        </Link>
      </header>

      <main className="mx-auto my-10 w-full max-w-lg">
        <div className="eds-card p-6 sm:p-8">
          {!token ? (
            <div className="text-center">
              <MailX className="mx-auto h-10 w-10 text-[#8BB5FF]" />
              <h1 className="mt-4 font-heading text-xl font-bold text-white">
                Webinar Invitation Preferences
              </h1>
              <p className="mt-2 text-sm text-[#9CA3AF]">
                Use the unsubscribe link at the bottom of your invitation email to opt out of future
                webinar or event communications from Elite Digital Solutions.
              </p>
            </div>
          ) : loading ? (
            <p className="text-center text-sm text-[#9CA3AF]">Loading invitation preference...</p>
          ) : error ? (
            <div className="text-center">
              <p className="text-sm text-[#FCA5A5]">{error}</p>
            </div>
          ) : done ? (
            <div className="text-center">
              <CheckCircle2 className="mx-auto h-10 w-10 text-[#4ADE80]" />
              <h1 className="mt-4 font-heading text-xl font-bold text-white">
                Invitation Preferences Updated
              </h1>
              <p className="mt-2 text-sm text-[#C7CED9]">
                <strong>{info?.email}</strong> has been opted out of future optional webinar and event
                invitation campaigns from {info?.organizer || 'Elite Digital Solutions'}.
              </p>
            </div>
          ) : (
            <form onSubmit={handleConfirm} className="space-y-4">
              <h1 className="font-heading text-xl font-bold text-white">
                Unsubscribe from Event Invitations
              </h1>
              <p className="text-sm text-[#C7CED9]">
                Recipient: <strong className="text-white">{info?.fullName}</strong> ({info?.email})
              </p>
              <p className="text-xs text-[#9CA3AF]">
                Event reference: {info?.eventTitle}. Confirming below will stop optional webinar
                invitation emails from future campaigns.
              </p>
              <div>
                <label className="eds-label">Reason (Optional)</label>
                <input
                  className="eds-input"
                  placeholder="Optional feedback"
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                />
              </div>
              <button type="submit" disabled={submitting} className="btn-primary w-full py-2.5">
                {submitting ? 'Updating...' : 'Confirm Unsubscribe'}
              </button>
            </form>
          )}
        </div>
      </main>

      <footer className="mx-auto w-full max-w-4xl border-t border-[#1E293B] pt-5 text-center text-xs text-[#9CA3AF]">
        Elite Digital Solutions &bull; Elite CareerHub
      </footer>
    </div>
  );
};
