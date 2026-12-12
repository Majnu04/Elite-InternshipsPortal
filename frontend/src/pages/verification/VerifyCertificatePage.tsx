import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Award, CheckCircle2, Search, ShieldAlert, XCircle } from 'lucide-react';
import { apiRequest } from '../../services/api';
import { formatDate } from '../../utils/format';
import { Badge } from '../../components/ui/Badge';

interface VerificationResult {
  verified: boolean;
  data?: {
    certificateId: string;
    status: 'Issued' | 'Revoked';
    organization: string;
    organizationWebsite: string;
    studentName: string;
    internshipDomain: string;
    internshipDuration: string;
    completionDate: string;
    issuedAt: string;
    issuingAuthorityName: string;
    issuingAuthorityTitle: string;
    revokedAt?: string;
    revokedReason?: string;
  };
}

export const VerifyCertificatePage: React.FC = () => {
  const { certificateId } = useParams<{ certificateId?: string }>();
  const navigate = useNavigate();
  const [lookupInput, setLookupInput] = useState(certificateId || '');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<VerificationResult | null>(null);
  const [notFoundMsg, setNotFoundMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!certificateId) {
      setResult(null);
      setNotFoundMsg(null);
      return;
    }
    setLookupInput(certificateId);
    let active = true;
    setLoading(true);
    setNotFoundMsg(null);

    apiRequest<VerificationResult>(`/certificates/verify/${encodeURIComponent(certificateId)}`, {
      skipAuthRefresh: true,
    })
      .then((res) => {
        if (active) setResult(res);
      })
      .catch((err) => {
        if (active) {
          setResult(null);
          setNotFoundMsg(err instanceof Error ? err.message : 'Certificate not found');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [certificateId]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!lookupInput.trim()) return;
    navigate(`/verify-certificate/${encodeURIComponent(lookupInput.trim())}`);
  };

  return (
    <div className="min-h-screen bg-[#020617] px-4 py-8 text-[#E5E7EB]">
      <header className="mx-auto flex w-full max-w-4xl items-center justify-between border-b border-[#1E293B] pb-5">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center overflow-hidden rounded-full border border-[#1E293B] bg-black">
            <img src="/logo.png" alt="Elite CareerHub by Elite Digital Solutions" className="h-10 w-10 object-contain" />
          </div>
          <div>
            <p className="font-heading text-base font-bold text-white">Elite CareerHub</p>
            <p className="text-xs text-[#8BB5FF]">By Elite Digital Solutions · Official Certificate Verification</p>
          </div>
        </div>
        <Link to="/login" className="btn-secondary text-xs">
          Portal Login
        </Link>
      </header>

      <main className="mx-auto mt-10 max-w-2xl">
        <div className="eds-card p-6 sm:p-8">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#2563EB]/40 bg-[#2563EB]/15 text-[#8BB5FF]">
              <Award className="h-5 w-5" />
            </div>
            <div>
              <h1 className="font-heading text-xl font-bold text-white">
                Verify Internship Certificate
              </h1>
              <p className="text-xs text-[#9CA3AF]">
                Validate authentic internship completion credentials issued by Elite Digital Solutions through Elite CareerHub.
              </p>
            </div>
          </div>

          <form onSubmit={handleSearch} className="mt-6 flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[#64748B]" />
              <input
                type="text"
                value={lookupInput}
                onChange={(e) => setLookupInput(e.target.value)}
                placeholder="Enter Certificate ID (e.g., EDS-CERT-2026-00001)"
                className="eds-input pl-10 font-mono"
              />
            </div>
            <button type="submit" disabled={loading} className="btn-primary shrink-0">
              {loading ? 'Verifying...' : 'Verify'}
            </button>
          </form>

          {notFoundMsg && (
            <div className="mt-6 rounded-xl border border-[#EF4444]/40 bg-[#EF4444]/10 p-5">
              <div className="flex items-start gap-3">
                <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#F87171]" />
                <div>
                  <p className="font-semibold text-white">Certificate Not Found</p>
                  <p className="mt-1 text-sm text-[#FCA5A5]">{notFoundMsg}</p>
                </div>
              </div>
            </div>
          )}

          {result?.data && (
            <div className="mt-6 rounded-2xl border border-[#1E293B] bg-[#020617] p-6">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#1E293B] pb-4">
                <div className="flex items-center gap-2.5">
                  {result.data.status === 'Issued' ? (
                    <CheckCircle2 className="h-6 w-6 text-[#22C55E]" />
                  ) : (
                    <ShieldAlert className="h-6 w-6 text-[#F87171]" />
                  )}
                  <div>
                    <p className="font-heading text-lg font-bold text-white">
                      {result.data.status === 'Issued'
                        ? 'Authentic Verified Certificate'
                        : 'Certificate Revoked'}
                    </p>
                    <p className="font-mono text-xs text-[#8BB5FF]">{result.data.certificateId}</p>
                  </div>
                </div>
                <Badge variant={result.data.status === 'Issued' ? 'success' : 'danger'}>
                  {result.data.status}
                </Badge>
              </div>

              <dl className="mt-5 grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
                <div>
                  <dt className="text-xs uppercase tracking-wider text-[#9CA3AF]">Recipient Name</dt>
                  <dd className="mt-1 font-semibold text-white">{result.data.studentName}</dd>
                </div>
                <div>
                  <dt className="text-xs uppercase tracking-wider text-[#9CA3AF]">
                    Issuing Organization
                  </dt>
                  <dd className="mt-1 font-semibold text-white">{result.data.organization}</dd>
                </div>
                <div>
                  <dt className="text-xs uppercase tracking-wider text-[#9CA3AF]">
                    Internship Domain
                  </dt>
                  <dd className="mt-1 text-[#E5E7EB]">{result.data.internshipDomain}</dd>
                </div>
                <div>
                  <dt className="text-xs uppercase tracking-wider text-[#9CA3AF]">Duration</dt>
                  <dd className="mt-1 text-[#E5E7EB]">{result.data.internshipDuration}</dd>
                </div>
                <div>
                  <dt className="text-xs uppercase tracking-wider text-[#9CA3AF]">Completion Date</dt>
                  <dd className="mt-1 text-[#E5E7EB]">{formatDate(result.data.completionDate)}</dd>
                </div>
                <div>
                  <dt className="text-xs uppercase tracking-wider text-[#9CA3AF]">Issued Date</dt>
                  <dd className="mt-1 text-[#E5E7EB]">{formatDate(result.data.issuedAt)}</dd>
                </div>
                <div className="sm:col-span-2">
                  <dt className="text-xs uppercase tracking-wider text-[#9CA3AF]">
                    Authorized Issuing Authority
                  </dt>
                  <dd className="mt-1 text-[#E5E7EB]">
                    {result.data.issuingAuthorityName} — {result.data.issuingAuthorityTitle}
                  </dd>
                </div>
                {result.data.status === 'Revoked' && (
                  <div className="sm:col-span-2 rounded-xl border border-[#EF4444]/30 bg-[#EF4444]/10 p-3">
                    <p className="text-xs font-semibold text-[#FCA5A5]">
                      Revoked on {formatDate(result.data.revokedAt)}:{' '}
                      {result.data.revokedReason || 'No reason provided'}
                    </p>
                  </div>
                )}
              </dl>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};
