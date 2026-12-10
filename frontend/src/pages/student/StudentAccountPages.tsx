import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Award, Download, ExternalLink, Eye, FolderOpen, KeyRound, Save } from 'lucide-react';
import { apiRequest, downloadProtectedFile } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { EmptyState, LoadingState, PageHeader } from '../../components/ui/StateBlocks';
import { Badge } from '../../components/ui/Badge';
import { formatBytes, formatDate, getStatusVariant } from '../../utils/format';

export const StudentInternshipPage: React.FC = () => {
  const { internProfile } = useAuth();
  if (!internProfile) return <LoadingState />;

  return (
    <div>
      <PageHeader
        title="My Internship"
        subtitle={`${internProfile.internCode} • ${internProfile.internshipRole}`}
        actions={<Badge variant={getStatusVariant(internProfile.status)}>{internProfile.status}</Badge>}
      />

      <div className="eds-card max-w-3xl p-6">
        <dl className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-xs text-[#9CA3AF]">Internship Role</dt>
            <dd className="mt-1 font-semibold text-white">{internProfile.internshipRole}</dd>
          </div>
          <div>
            <dt className="text-xs text-[#9CA3AF]">Technology Domain</dt>
            <dd className="mt-1 text-[#E5E7EB]">{internProfile.technologyDomain}</dd>
          </div>
          <div>
            <dt className="text-xs text-[#9CA3AF]">Program</dt>
            <dd className="mt-1 text-[#E5E7EB]">{internProfile.programId?.title || 'Standard Track'}</dd>
          </div>
          <div>
            <dt className="text-xs text-[#9CA3AF]">Batch</dt>
            <dd className="mt-1 text-[#E5E7EB]">{internProfile.batchId?.name || 'Unassigned'}</dd>
          </div>
          <div>
            <dt className="text-xs text-[#9CA3AF]">Start Date</dt>
            <dd className="mt-1 text-[#E5E7EB]">{formatDate(internProfile.startDate)}</dd>
          </div>
          <div>
            <dt className="text-xs text-[#9CA3AF]">Scheduled End Date</dt>
            <dd className="mt-1 text-[#E5E7EB]">{formatDate(internProfile.endDate)}</dd>
          </div>
          <div>
            <dt className="text-xs text-[#9CA3AF]">Duration & Mode</dt>
            <dd className="mt-1 text-[#E5E7EB]">
              {internProfile.durationLabel} ({internProfile.mode})
            </dd>
          </div>
          <div>
            <dt className="text-xs text-[#9CA3AF]">Assigned Mentor</dt>
            <dd className="mt-1 text-[#E5E7EB]">
              {internProfile.mentorId?.userId?.name || 'Pending assignment'}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-[#9CA3AF]">Completion Approval</dt>
            <dd className="mt-1">
              <Badge variant={internProfile.completionApproved ? 'success' : 'warning'}>
                {internProfile.completionApproved ? 'Approved by Admin' : 'Pending Evaluation'}
              </Badge>
            </dd>
          </div>
        </dl>
      </div>
    </div>
  );
};

export const StudentDocumentsPage: React.FC = () => {
  const { data, isLoading } = useQuery({
    queryKey: ['student-documents'],
    queryFn: () => apiRequest<{ data: any[] }>('/documents'),
  });

  return (
    <div>
      <PageHeader
        title="My Documents"
        subtitle="Access your official offer letter, internship guidelines, and approved learning notes."
      />
      {isLoading ? (
        <LoadingState />
      ) : (data?.data || []).length === 0 ? (
        <EmptyState
          title="No documents available"
          description="Your offer letter and authorized internship resources will appear here."
          icon={FolderOpen}
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {(data?.data || []).map((doc) => (
            <div
              key={doc._id}
              className="eds-card flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0">
                <Badge variant="info">{doc.category}</Badge>
                <h3 className="mt-2 truncate font-heading text-base font-bold text-white">
                  {doc.title}
                </h3>
                <p className="mt-0.5 text-xs text-[#9CA3AF]">
                  {doc.referenceId ? `${doc.referenceId} • ` : ''}
                  {formatBytes(doc.sizeBytes)} • {formatDate(doc.createdAt)}
                </p>
              </div>
              <div className="flex flex-row gap-2 sm:flex-col">
                {doc.mimeType === 'application/pdf' && (
                  <button
                    type="button"
                    onClick={() =>
                      downloadProtectedFile(`/documents/${doc._id}/download`, doc.fileName, true)
                    }
                    className="btn-secondary px-3 py-1.5 text-xs"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    Preview
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => downloadProtectedFile(`/documents/${doc._id}/download`, doc.fileName)}
                  className="btn-primary px-3 py-1.5 text-xs"
                >
                  <Download className="h-3.5 w-3.5" />
                  Download
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export const StudentCertificatesPage: React.FC = () => {
  const { data, isLoading } = useQuery({
    queryKey: ['student-certificates'],
    queryFn: () => apiRequest<{ data: any[] }>('/certificates'),
  });

  return (
    <div>
      <PageHeader
        title="My Certificates"
        subtitle="Download verified internship completion certificates issued by Elite Digital Solutions."
      />
      {isLoading ? (
        <LoadingState />
      ) : (data?.data || []).length === 0 ? (
        <EmptyState
          title="No certificates issued yet"
          description="Certificates become available once all learning/assignment criteria are met and approved by administration."
          icon={Award}
        />
      ) : (
        <div className="space-y-4">
          {(data?.data || []).map((c) => (
            <div key={c._id} className="eds-card flex flex-wrap items-center justify-between gap-4 p-6">
              <div>
                <div className="flex items-center gap-2.5">
                  <h3 className="font-heading text-lg font-bold text-white">
                    {c.internshipDomain} Certificate
                  </h3>
                  <Badge variant={getStatusVariant(c.status)}>{c.status}</Badge>
                </div>
                <p className="mt-1 font-mono text-xs text-[#8BB5FF]">{c.certificateId}</p>
                <p className="mt-1 text-xs text-[#9CA3AF]">
                  Duration: {c.internshipDuration} • Completed: {formatDate(c.completionDate)}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Link
                  to={`/verify-certificate/${c.certificateId}`}
                  className="btn-secondary text-xs"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  Public Verification
                </Link>
                <button
                  type="button"
                  onClick={() =>
                    downloadProtectedFile(
                      `/certificates/${c._id}/download`,
                      `Certificate_${c.certificateId}.pdf`
                    )
                  }
                  className="btn-primary text-xs"
                >
                  <Download className="h-3.5 w-3.5" />
                  Download PDF
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export const StudentProfilePage: React.FC = () => {
  const { user, internProfile, refreshUser } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(internProfile?.phone || '');
  const [saved, setSaved] = useState<string | null>(null);

  const mutation = useMutation({
    mutationFn: () =>
      apiRequest('/student/profile', {
        method: 'PATCH',
        body: JSON.stringify({ name, phone }),
      }),
    onSuccess: async () => {
      await refreshUser();
      setSaved('Profile updated.');
    },
  });

  return (
    <div>
      <PageHeader title="My Profile" subtitle="Manage your contact details and inspect academic records." />
      {saved && (
        <div className="mb-4 rounded-xl border border-[#22C55E]/35 bg-[#22C55E]/10 px-4 py-3 text-sm text-[#4ADE80]">
          {saved}
        </div>
      )}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          mutation.mutate();
        }}
        className="eds-card max-w-2xl space-y-4 p-6"
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="eds-label">Full Name</label>
            <input className="eds-input" value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div>
            <label className="eds-label">Email (Read Only)</label>
            <input className="eds-input opacity-70" disabled value={user?.email || ''} />
          </div>
          <div>
            <label className="eds-label">Phone</label>
            <input className="eds-input" value={phone} onChange={(e) => setPhone(e.target.value)} />
          </div>
          <div>
            <label className="eds-label">College</label>
            <input className="eds-input opacity-70" disabled value={internProfile?.college || ''} />
          </div>
          <div>
            <label className="eds-label">Department</label>
            <input className="eds-input opacity-70" disabled value={internProfile?.department || ''} />
          </div>
          <div>
            <label className="eds-label">Degree & Graduation</label>
            <input
              className="eds-input opacity-70"
              disabled
              value={`${internProfile?.degree || ''} (${internProfile?.graduationYear || ''})`}
            />
          </div>
        </div>
        <button type="submit" disabled={mutation.isPending} className="btn-primary">
          <Save className="h-4 w-4" />
          Save Profile
        </button>
      </form>
    </div>
  );
};

export const ChangePasswordSettingsPage: React.FC = () => {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const mutation = useMutation({
    mutationFn: () =>
      apiRequest('/auth/change-password', {
        method: 'POST',
        body: JSON.stringify({ currentPassword, newPassword }),
      }),
    onSuccess: () => {
      setMsg('Password updated successfully.');
      setErr(null);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    },
    onError: (e) => {
      setErr(e instanceof Error ? e.message : 'Unable to update password');
      setMsg(null);
    },
  });

  return (
    <div>
      <PageHeader title="Account Settings" subtitle="Update your portal security credentials." />
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (newPassword !== confirmPassword) {
            setErr('New passwords do not match.');
            return;
          }
          mutation.mutate();
        }}
        className="eds-card max-w-md space-y-4 p-6"
      >
        <h2 className="flex items-center gap-2 font-heading text-base font-bold text-white">
          <KeyRound className="h-4 w-4 text-[#8BB5FF]" />
          Change Password
        </h2>
        {msg && (
          <div className="rounded-xl border border-[#22C55E]/35 bg-[#22C55E]/10 p-3 text-xs text-[#4ADE80]">
            {msg}
          </div>
        )}
        {err && (
          <div className="rounded-xl border border-[#EF4444]/40 bg-[#EF4444]/10 p-3 text-xs text-[#FCA5A5]">
            {err}
          </div>
        )}
        <div>
          <label className="eds-label">Current Password</label>
          <input
            type="password"
            required
            className="eds-input"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
          />
        </div>
        <div>
          <label className="eds-label">New Password (min 8 characters)</label>
          <input
            type="password"
            required
            minLength={8}
            className="eds-input"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
          />
        </div>
        <div>
          <label className="eds-label">Confirm New Password</label>
          <input
            type="password"
            required
            minLength={8}
            className="eds-input"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
          />
        </div>
        <button type="submit" disabled={mutation.isPending} className="btn-primary w-full">
          Update Password
        </button>
      </form>
    </div>
  );
};
