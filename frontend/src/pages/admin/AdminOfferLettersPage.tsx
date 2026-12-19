import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Download, Eye, FileBadge, RefreshCw } from 'lucide-react';
import { apiRequest, downloadProtectedFile } from '../../services/api';
import { EmptyState, LoadingState, PageHeader } from '../../components/ui/StateBlocks';
import { Badge } from '../../components/ui/Badge';
import { OfferLetterModal } from '../../components/admin/OfferLetterModal';
import { formatDate, getStatusVariant } from '../../utils/format';

export const AdminOfferLettersPage: React.FC = () => {
  const [open, setOpen] = useState(false);
  const [editingOfferDoc, setEditingOfferDoc] = useState<any | null>(null);
  const [msg, setMsg] = useState<string | null>(null);

  const { data: docsData, isLoading } = useQuery({
    queryKey: ['offer-letters'],
    queryFn: () => apiRequest<{ data: any[] }>('/documents?category=Offer%20Letters'),
  });

  const { data: internsData } = useQuery({
    queryKey: ['interns-all-for-ol'],
    queryFn: () => apiRequest<{ data: { items: any[] } }>('/admin/interns?limit=100'),
  });

  const openNewOfferModal = () => {
    setEditingOfferDoc(null);
    setOpen(true);
  };

  const openReviseOfferModal = (doc: any) => {
    setEditingOfferDoc(doc);
    setOpen(true);
  };

  return (
    <div>
      <PageHeader
        title="Offer Letter Management"
        subtitle="Generate, preview, download, and revise official Elite Digital Solutions internship offer letters through Elite CareerHub."
        actions={
          <button type="button" onClick={openNewOfferModal} className="btn-primary">
            <FileBadge className="h-4 w-4" />
            Generate Offer Letter
          </button>
        }
      />

      {msg && (
        <div className="mb-4 rounded-xl border border-[#22C55E]/35 bg-[#22C55E]/10 px-4 py-3 text-sm text-[#4ADE80]">
          {msg}
        </div>
      )}

      {isLoading ? (
        <LoadingState />
      ) : (docsData?.data || []).length === 0 ? (
        <EmptyState
          title="No offer letters issued yet"
          description="Select an intern to automatically populate and generate an official branded offer letter PDF."
        />
      ) : (
        <>
          <div className="space-y-3 md:hidden">
            {(docsData?.data || []).map((doc) => (
              <div key={doc._id} className="eds-card p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-mono text-xs text-[#8BB5FF]">{doc.referenceId || '—'}</p>
                    <p className="mt-0.5 truncate font-semibold text-white">
                      {doc.offerMetadata?.studentName || doc.ownerInternId?.userId?.name}
                    </p>
                    <p className="truncate text-xs text-[#9CA3AF]">
                      {doc.offerMetadata?.internshipRole}
                    </p>
                  </div>
                  <Badge variant={getStatusVariant(doc.issueStatus || 'Issued')}>
                    {doc.issueStatus || 'Issued'} (v{doc.version})
                  </Badge>
                </div>
                <p className="mt-2 text-xs text-[#9CA3AF]">
                  Offer Date {formatDate(doc.offerMetadata?.issueDate || doc.createdAt)}
                  {doc.offerMetadata?.acceptedAt
                    ? ` • Accepted ${formatDate(doc.offerMetadata.acceptedAt)}`
                    : ''}
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      downloadProtectedFile(`/documents/${doc._id}/download`, doc.fileName, true)
                    }
                    className="btn-secondary flex-1 px-2.5 py-2 text-xs"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    Preview
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      downloadProtectedFile(`/documents/${doc._id}/download`, doc.fileName)
                    }
                    className="btn-secondary flex-1 px-2.5 py-2 text-xs"
                  >
                    <Download className="h-3.5 w-3.5" />
                    PDF
                  </button>
                  {doc.ownerInternId?._id && (
                    <button
                      type="button"
                      onClick={() => openReviseOfferModal(doc)}
                      className="btn-secondary flex-1 px-2.5 py-2 text-xs"
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                      Revise
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="eds-card hidden overflow-hidden md:block">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[#1E293B] bg-[#0F172A] text-xs uppercase tracking-wider text-[#9CA3AF]">
                  <tr>
                    <th className="px-4 py-3.5">Reference ID</th>
                    <th className="px-4 py-3.5">Student</th>
                    <th className="px-4 py-3.5">Role & Domain</th>
                    <th className="px-4 py-3.5">Version</th>
                    <th className="px-4 py-3.5">Status</th>
                    <th className="px-4 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1E293B]">
                  {(docsData?.data || []).map((doc) => (
                    <tr key={doc._id}>
                      <td className="px-4 py-3.5 font-mono text-xs text-[#8BB5FF]">
                        {doc.referenceId || '—'}
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="font-semibold text-white">
                          {doc.offerMetadata?.studentName || doc.ownerInternId?.userId?.name}
                        </p>
                        <p className="text-xs text-[#9CA3AF]">
                          {doc.offerMetadata?.studentEmail || doc.ownerInternId?.userId?.email}
                        </p>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-[#C7CED9]">
                        <p>{doc.offerMetadata?.internshipRole}</p>
                        <p className="text-[#9CA3AF]">
                          Offer Date {formatDate(doc.offerMetadata?.issueDate || doc.createdAt)}
                        </p>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-white">v{doc.version}</td>
                      <td className="px-4 py-3.5">
                        <Badge variant={getStatusVariant(doc.issueStatus || 'Issued')}>
                          {doc.issueStatus || 'Issued'}
                        </Badge>
                        {doc.offerMetadata?.acceptedAt && (
                          <p className="mt-1 text-[11px] font-medium text-[#4ADE80]">
                            Accepted {formatDate(doc.offerMetadata.acceptedAt)}
                          </p>
                        )}
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              downloadProtectedFile(
                                `/documents/${doc._id}/download`,
                                doc.fileName,
                                true
                              )
                            }
                            className="btn-secondary px-2.5 py-1.5 text-xs"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            Preview
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              downloadProtectedFile(`/documents/${doc._id}/download`, doc.fileName)
                            }
                            className="btn-secondary px-2.5 py-1.5 text-xs"
                          >
                            <Download className="h-3.5 w-3.5" />
                            PDF
                          </button>
                          {doc.ownerInternId?._id && (
                            <button
                              type="button"
                              onClick={() => openReviseOfferModal(doc)}
                              className="btn-secondary px-2.5 py-1.5 text-xs"
                            >
                              <RefreshCw className="h-3.5 w-3.5" />
                              Revise
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      <OfferLetterModal
        open={open}
        onClose={() => setOpen(false)}
        interns={internsData?.data?.items || []}
        initialOfferDoc={editingOfferDoc}
        onSuccess={(res) => {
          setMsg(
            res?.emailSent
              ? 'Offer letter PDF generated, saved to GridFS, and emailed to student.'
              : 'Offer letter PDF generated and saved to GridFS.'
          );
        }}
      />
    </div>
  );
};
