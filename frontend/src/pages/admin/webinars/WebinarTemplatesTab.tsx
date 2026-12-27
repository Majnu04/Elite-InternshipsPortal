import React, { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { FileCode2, Plus, Trash2 } from 'lucide-react';
import { apiRequest } from '../../../services/api';
import { WebinarTemplateItem } from '../../../types/webinar';
import { formatDate } from '../../../utils/format';

interface Props {
  builtInDefault: {
    name: string;
    subjectTemplate: string;
    bodyTemplate: string;
  };
  customTemplates: WebinarTemplateItem[];
  onUseTemplate: (subjectTemplate: string, bodyTemplate: string) => void;
}

export const WebinarTemplatesTab: React.FC<Props> = ({
  builtInDefault,
  customTemplates,
  onUseTemplate,
}) => {
  const queryClient = useQueryClient();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [subjectTemplate, setSubjectTemplate] = useState(builtInDefault.subjectTemplate);
  const [bodyTemplate, setBodyTemplate] = useState(builtInDefault.bodyTemplate);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const createMutation = useMutation({
    mutationFn: () =>
      apiRequest('/admin/webinars/templates', {
        method: 'POST',
        body: JSON.stringify({ name, description, subjectTemplate, bodyTemplate }),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-webinar-templates'] });
      setName('');
      setDescription('');
      setErr(null);
      setMsg('Custom invitation template saved.');
    },
    onError: (e) => {
      setMsg(null);
      setErr(e instanceof Error ? e.message : 'Unable to save template');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (templateId: string) =>
      apiRequest(`/admin/webinars/templates/${templateId}`, { method: 'DELETE' }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-webinar-templates'] });
    },
  });

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      <div className="space-y-4">
        <div className="eds-card p-5">
          <div className="flex items-start justify-between gap-2">
            <div>
              <span className="inline-block rounded-full border border-[#2563EB]/40 bg-[#2563EB]/10 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#8BB5FF]">
                Built-In Official Template
              </span>
              <h3 className="mt-2 font-heading text-base font-bold text-white">
                {builtInDefault.name}
              </h3>
              <p className="mt-1 text-xs text-[#9CA3AF]">
                Subject: <span className="text-[#E5E7EB]">{builtInDefault.subjectTemplate}</span>
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                onUseTemplate(builtInDefault.subjectTemplate, builtInDefault.bodyTemplate)
              }
              className="btn-primary px-3 py-1.5 text-xs"
            >
              Use in Campaign
            </button>
          </div>
          <pre className="mt-3 max-h-48 overflow-y-auto whitespace-pre-wrap rounded-xl border border-[#1E293B] bg-[#020617] p-3 text-xs text-[#C7CED9]">
            {builtInDefault.bodyTemplate}
          </pre>
        </div>

        <div className="space-y-3">
          <h3 className="font-heading text-base font-bold text-white">
            Saved Custom Templates ({customTemplates.length})
          </h3>
          {customTemplates.length === 0 ? (
            <div className="eds-card p-5 text-xs text-[#9CA3AF]">
              No custom templates saved yet. Save a reusable variation on the right or directly from the Campaign Builder.
            </div>
          ) : (
            customTemplates.map((tpl) => (
              <div key={tpl._id} className="eds-card p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h4 className="truncate font-semibold text-white">{tpl.name}</h4>
                    {tpl.description && (
                      <p className="text-xs text-[#9CA3AF]">{tpl.description}</p>
                    )}
                    <p className="mt-1 truncate text-xs text-[#8BB5FF]">
                      Subject: {tpl.subjectTemplate}
                    </p>
                    <p className="mt-0.5 text-[11px] text-[#64748B]">
                      Saved {formatDate(tpl.createdAt)}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => onUseTemplate(tpl.subjectTemplate, tpl.bodyTemplate)}
                      className="btn-primary px-2.5 py-1.5 text-xs"
                    >
                      Use
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteMutation.mutate(tpl._id)}
                      className="rounded-xl border border-[#EF4444]/30 bg-[#EF4444]/10 px-2.5 py-1.5 text-xs text-[#FCA5A5] hover:bg-[#EF4444]/20"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      <div className="eds-card p-5">
        <div className="mb-4 flex items-center gap-2">
          <FileCode2 className="h-5 w-5 text-[#8BB5FF]" />
          <h3 className="font-heading text-base font-bold text-white">Create Reusable Email Template</h3>
        </div>
        {msg && (
          <div className="mb-3 rounded-xl border border-[#22C55E]/40 bg-[#22C55E]/10 p-3 text-xs text-[#4ADE80]">
            {msg}
          </div>
        )}
        {err && (
          <div className="mb-3 rounded-xl border border-[#EF4444]/40 bg-[#EF4444]/10 p-3 text-xs text-[#FCA5A5]">
            {err}
          </div>
        )}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            createMutation.mutate();
          }}
          className="space-y-3"
        >
          <div>
            <label className="eds-label">Template Name</label>
            <input
              required
              className="eds-input"
              placeholder="e.g., Campus Career Webinar Invite"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <div>
            <label className="eds-label">Description (Optional)</label>
            <input
              className="eds-input"
              placeholder="Short description of when to use this template"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>
          <div>
            <label className="eds-label">Subject Template</label>
            <input
              required
              className="eds-input"
              value={subjectTemplate}
              onChange={(e) => setSubjectTemplate(e.target.value)}
            />
          </div>
          <div>
            <label className="eds-label">Email Body Template</label>
            <textarea
              required
              rows={9}
              className="eds-input font-mono text-xs"
              value={bodyTemplate}
              onChange={(e) => setBodyTemplate(e.target.value)}
            />
          </div>
          <button type="submit" disabled={createMutation.isPending} className="btn-primary w-full">
            <Plus className="h-4 w-4" />
            {createMutation.isPending ? 'Saving...' : 'Save Custom Template'}
          </button>
        </form>
      </div>
    </div>
  );
};
