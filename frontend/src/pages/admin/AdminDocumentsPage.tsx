import React, { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Download, Eye, FolderOpen, Sparkles, Upload } from 'lucide-react';
import { apiRequest, downloadProtectedFile } from '../../services/api';
import { EmptyState, LoadingState, PageHeader } from '../../components/ui/StateBlocks';
import { Badge } from '../../components/ui/Badge';
import { Modal } from '../../components/ui/Modal';
import { formatBytes, formatDate } from '../../utils/format';

const DOC_CATEGORIES = [
  'Internship Guidelines',
  'Learning Notes',
  'Assignment References',
  'Project Resources',
  'Other Approved Documents',
  'Offer Letters',
];

export const AdminDocumentsPage: React.FC<{
  defaultCategory?: string;
  title?: string;
  showStarterMaterials?: boolean;
}> = ({
  defaultCategory = '',
  title = 'Document Management',
  showStarterMaterials = false,
}) => {
  const queryClient = useQueryClient();
  const [category, setCategory] = useState(defaultCategory);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [docTitle, setDocTitle] = useState('');
  const [docCategory, setDocCategory] = useState(defaultCategory || 'Learning Notes');
  const [accessScope, setAccessScope] = useState('ALL_INTERNS');
  const [file, setFile] = useState<File | null>(null);
  const [errMsg, setErrMsg] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ message: string; tone: 'success' | 'error' } | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['documents', category],
    queryFn: () =>
      apiRequest<{ data: any[] }>(
        `/documents${category ? `?category=${encodeURIComponent(category)}` : ''}`
      ),
  });

  const uploadMutation = useMutation({
    mutationFn: () => {
      const fd = new FormData();
      fd.append('title', docTitle);
      fd.append('category', docCategory);
      fd.append('accessScope', accessScope);
      if (file) fd.append('file', file);
      return apiRequest('/documents/upload', { method: 'POST', body: fd });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['documents'] });
      setUploadOpen(false);
      setDocTitle('');
      setFile(null);
      setErrMsg(null);
    },
    onError: (e) => setErrMsg(e instanceof Error ? e.message : 'Upload failed'),
  });

  const seedMaterialsMutation = useMutation({
    mutationFn: () =>
      apiRequest<{ data: { materialsSeeded: number } }>(
        '/documents/provision-learning-materials',
        { method: 'POST' }
      ),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['documents'] });
      setNotice({
        message: `${res.data?.materialsSeeded ?? 0} official learning materials are now available to all interns.`,
        tone: 'success',
      });
    },
    onError: (e) =>
      setNotice({
        message: e instanceof Error ? e.message : 'Could not provision learning materials',
        tone: 'error',
      }),
  });

  return (
    <div>
      <PageHeader
        title={title}
        subtitle="Secure GridFS-backed document storage with strict role and ownership access controls."
        actions={
          <div className="flex flex-wrap gap-2">
            {showStarterMaterials && (
              <button
                type="button"
                onClick={() => seedMaterialsMutation.mutate()}
                disabled={seedMaterialsMutation.isPending}
                className="btn-secondary"
              >
                <Sparkles className="h-4 w-4" />
                {seedMaterialsMutation.isPending ? 'Adding Materials...' : 'Add Starter Materials'}
              </button>
            )}
            <button type="button" onClick={() => setUploadOpen(true)} className="btn-primary">
              <Upload className="h-4 w-4" />
              Upload Document
            </button>
          </div>
        }
      />

      {notice && (
        <div
          className={`mb-4 rounded-xl border px-4 py-3 text-sm ${
            notice.tone === 'success'
              ? 'border-[#22C55E]/35 bg-[#22C55E]/10 text-[#4ADE80]'
              : 'border-[#EF4444]/40 bg-[#EF4444]/10 text-[#FCA5A5]'
          }`}
        >
          {notice.message}
        </div>
      )}

      <div className="eds-card mb-6 flex flex-nowrap gap-2 overflow-x-auto p-3 sm:flex-wrap">
        <button
          type="button"
          onClick={() => setCategory('')}
          className={`shrink-0 rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
            category === ''
              ? 'bg-[#2563EB] text-white'
              : 'bg-[#020617] text-[#9CA3AF] hover:text-white'
          }`}
        >
          All Categories
        </button>
        {DOC_CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategory(cat)}
            className={`shrink-0 rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
              category === cat
                ? 'bg-[#2563EB] text-white'
                : 'bg-[#020617] text-[#9CA3AF] hover:text-white'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {isLoading ? (
        <LoadingState />
      ) : (data?.data || []).length === 0 ? (
        <EmptyState
          title="No documents found"
          description="Upload guidelines, learning notes, or assignment reference materials."
          icon={FolderOpen}
        />
      ) : (
        <>
          <div className="space-y-3 md:hidden">
            {(data?.data || []).map((doc) => (
              <div key={doc._id} className="eds-card p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-white">{doc.title}</p>
                    <p className="truncate text-xs text-[#9CA3AF]">{doc.fileName}</p>
                  </div>
                  <Badge variant="info">{doc.category}</Badge>
                </div>
                <p className="mt-2 text-xs text-[#9CA3AF]">
                  {doc.accessScope} • {formatBytes(doc.sizeBytes)} • {formatDate(doc.createdAt)}
                </p>
                <div className="mt-3 flex gap-2">
                  {doc.mimeType === 'application/pdf' && (
                    <button
                      type="button"
                      onClick={() =>
                        downloadProtectedFile(
                          `/documents/${doc._id}/download`,
                          doc.fileName,
                          true
                        )
                      }
                      className="btn-secondary flex-1 px-2.5 py-2 text-xs"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      Preview
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() =>
                      downloadProtectedFile(`/documents/${doc._id}/download`, doc.fileName)
                    }
                    className="btn-primary flex-1 px-2.5 py-2 text-xs"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Download
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="eds-card hidden overflow-hidden md:block">
            <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#1E293B] bg-[#0F172A] text-xs uppercase tracking-wider text-[#9CA3AF]">
                <tr>
                  <th className="px-4 py-3.5">Document</th>
                  <th className="px-4 py-3.5">Category</th>
                  <th className="px-4 py-3.5">Access Scope</th>
                  <th className="px-4 py-3.5">Size & Date</th>
                  <th className="px-4 py-3.5 text-right">Download</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1E293B]">
                {(data?.data || []).map((doc) => (
                  <tr key={doc._id}>
                    <td className="px-4 py-3.5">
                      <p className="font-semibold text-white">{doc.title}</p>
                      <p className="text-xs text-[#9CA3AF]">{doc.fileName}</p>
                    </td>
                    <td className="px-4 py-3.5">
                      <Badge variant="info">{doc.category}</Badge>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-[#C7CED9]">{doc.accessScope}</td>
                    <td className="px-4 py-3.5 text-xs text-[#9CA3AF]">
                      {formatBytes(doc.sizeBytes)} • {formatDate(doc.createdAt)}
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <div className="flex justify-end gap-2">
                        {doc.mimeType === 'application/pdf' && (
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
                        )}
                        <button
                          type="button"
                          onClick={() =>
                            downloadProtectedFile(`/documents/${doc._id}/download`, doc.fileName)
                          }
                          className="btn-secondary px-2.5 py-1.5 text-xs"
                        >
                          <Download className="h-3.5 w-3.5" />
                          Download
                        </button>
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

      <Modal open={uploadOpen} onClose={() => setUploadOpen(false)} title="Upload Protected Document">
        {errMsg && (
          <div className="mb-4 rounded-xl border border-[#EF4444]/40 bg-[#EF4444]/10 p-3 text-xs text-[#FCA5A5]">
            {errMsg}
          </div>
        )}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            uploadMutation.mutate();
          }}
          className="space-y-4"
        >
          <div>
            <label className="eds-label">Document Title</label>
            <input
              required
              className="eds-input"
              value={docTitle}
              onChange={(e) => setDocTitle(e.target.value)}
            />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="eds-label">Category</label>
              <select
                className="eds-input"
                value={docCategory}
                onChange={(e) => setDocCategory(e.target.value)}
              >
                {DOC_CATEGORIES.filter((c) => c !== 'Offer Letters').map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="eds-label">Access Scope</label>
              <select
                className="eds-input"
                value={accessScope}
                onChange={(e) => setAccessScope(e.target.value)}
              >
                <option value="ALL_INTERNS">All Interns</option>
                <option value="ADMIN_ONLY">Admins Only</option>
              </select>
            </div>
          </div>
          <div>
            <label className="eds-label">File (Max 10 MB)</label>
            <input
              type="file"
              required
              className="eds-input text-xs"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
            />
          </div>
          <div className="flex justify-end gap-3">
            <button type="button" onClick={() => setUploadOpen(false)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={uploadMutation.isPending} className="btn-primary">
              {uploadMutation.isPending ? 'Uploading...' : 'Upload Document'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
