import React, { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  Edit3,
  ExternalLink,
  FileSpreadsheet,
  MessageCircle,
  Search,
  Trash2,
  Upload,
  UserPlus,
} from 'lucide-react';
import { apiRequest } from '../../../services/api';
import { Badge } from '../../../components/ui/Badge';
import { Modal } from '../../../components/ui/Modal';
import { EmptyState, LoadingState } from '../../../components/ui/StateBlocks';
import { AddManualStudentModal } from './AddManualStudentModal';
import {
  buildWhatsAppDirectInviteUrl,
  ColumnMappingField,
  OFFICIAL_WHATSAPP_GROUP_URL,
  ParsedSpreadsheetResponse,
  ValidationRowCandidate,
  ValidationSummaryReport,
  WebinarEventItem,
  WebinarRegistrationItem,
} from '../../../types/webinar';
import { getStatusVariant } from '../../../utils/format';

interface Props {
  events: WebinarEventItem[];
  selectedEventId: string;
  onSelectEvent: (id: string) => void;
  onProceedToCampaign: () => void;
}

const APP_FIELDS: { key: ColumnMappingField; label: string; required?: boolean }[] = [
  { key: 'fullName', label: 'Full Name', required: true },
  { key: 'email', label: 'Email Address', required: true },
  { key: 'phone', label: 'Phone Number' },
  { key: 'collegeName', label: 'College Name' },
  { key: 'department', label: 'Department / Branch' },
  { key: 'yearOfStudy', label: 'Year of Study' },
  { key: 'location', label: 'Location' },
];

export const WebinarImportTab: React.FC<Props> = ({
  events,
  selectedEventId,
  onSelectEvent,
  onProceedToCampaign,
}) => {
  const queryClient = useQueryClient();
  const [parsedFile, setParsedFile] = useState<ParsedSpreadsheetResponse | null>(null);
  const [mapping, setMapping] = useState<Partial<Record<ColumnMappingField, string>>>({});
  const [mappedRows, setMappedRows] = useState<ValidationRowCandidate[]>([]);
  const [validation, setValidation] = useState<ValidationSummaryReport | null>(null);
  const [duplicateStrategy, setDuplicateStrategy] = useState<'skip' | 'update'>('skip');
  const [parseErr, setParseErr] = useState<string | null>(null);
  const [importNotice, setImportNotice] = useState<string | null>(null);

  const [regSearch, setRegSearch] = useState('');
  const [manualOpen, setManualOpen] = useState(false);
  const [whatsappUrl, setWhatsappUrl] = useState(OFFICIAL_WHATSAPP_GROUP_URL);
  const [copiedGroup, setCopiedGroup] = useState(false);
  const [editReg, setEditReg] = useState<WebinarRegistrationItem | null>(null);
  const [editForm, setEditForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    collegeName: '',
    department: '',
    yearOfStudy: '',
    location: '',
  });

  const selectedEvent = events.find((ev) => ev._id === selectedEventId);

  useEffect(() => {
    setParsedFile(null);
    setMappedRows([]);
    setValidation(null);
    setParseErr(null);
    setImportNotice(null);
    setWhatsappUrl(selectedEvent?.whatsappGroupUrl?.trim() || OFFICIAL_WHATSAPP_GROUP_URL);
  }, [selectedEventId, selectedEvent?.whatsappGroupUrl]);

  const { data: regsData, isLoading: regsLoading } = useQuery({
    queryKey: ['admin-webinar-regs', selectedEventId, regSearch],
    queryFn: () =>
      apiRequest<{ data: { items: WebinarRegistrationItem[]; pagination: { total: number } } }>(
        `/admin/webinars/${selectedEventId}/registrations?limit=100${
          regSearch.trim() ? `&search=${encodeURIComponent(regSearch.trim())}` : ''
        }`
      ),
    enabled: Boolean(selectedEventId),
  });

  const validateMutation = useMutation({
    mutationFn: (rows: ValidationRowCandidate[]) =>
      apiRequest<{ data: ValidationSummaryReport }>(
        `/admin/webinars/${selectedEventId}/validate-import`,
        {
          method: 'POST',
          body: JSON.stringify({ rows }),
        }
      ),
    onSuccess: (res) => {
      setValidation(res.data);
      setParseErr(null);
    },
    onError: (e) => setParseErr(e instanceof Error ? e.message : 'Validation failed'),
  });

  const applyColumnMapping = (
    rawRows: Record<string, string>[],
    nextMap: Partial<Record<ColumnMappingField, string>>
  ) => {
    const candidates: ValidationRowCandidate[] = rawRows.map((row, idx) => ({
      rowNumber: idx + 1,
      fullName: nextMap.fullName ? row[nextMap.fullName] || '' : '',
      email: nextMap.email ? row[nextMap.email] || '' : '',
      phone: nextMap.phone ? row[nextMap.phone] || '' : '',
      collegeName: nextMap.collegeName ? row[nextMap.collegeName] || '' : '',
      department: nextMap.department ? row[nextMap.department] || '' : '',
      yearOfStudy: nextMap.yearOfStudy ? row[nextMap.yearOfStudy] || '' : '',
      location: nextMap.location ? row[nextMap.location] || '' : '',
      rawRow: row,
    }));
    setMappedRows(candidates);
    if (selectedEventId && candidates.length > 0) {
      validateMutation.mutate(candidates);
    }
  };

  const uploadParseMutation = useMutation({
    mutationFn: async (file: File) => {
      const fd = new FormData();
      fd.append('file', file);
      return apiRequest<{ data: ParsedSpreadsheetResponse }>(
        `/admin/webinars/${selectedEventId}/parse-file`,
        { method: 'POST', body: fd }
      );
    },
    onSuccess: (res) => {
      setParsedFile(res.data);
      setMapping(res.data.suggestedMapping || {});
      setImportNotice(null);
      setParseErr(null);
      applyColumnMapping(res.data.rows, res.data.suggestedMapping || {});
    },
    onError: (e) => {
      setParseErr(e instanceof Error ? e.message : 'Failed to parse uploaded file');
    },
  });

  const importMutation = useMutation({
    mutationFn: () => {
      const recordsToSend = [
        ...(validation?.validRecords || []),
        ...(duplicateStrategy === 'update'
          ? (validation?.duplicateRecords || []).filter((d) => d.duplicateType === 'existing-db')
          : []),
      ];
      return apiRequest<{
        data: { insertedCount: number; updatedCount: number; importBatchId: string };
      }>(`/admin/webinars/${selectedEventId}/import`, {
        method: 'POST',
        body: JSON.stringify({
          importedFrom: parsedFile?.fileName || 'spreadsheet',
          duplicateStrategy,
          records: recordsToSend,
        }),
      });
    },
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['admin-webinar-regs', selectedEventId] });
      queryClient.invalidateQueries({ queryKey: ['admin-webinars'] });
      queryClient.invalidateQueries({ queryKey: ['admin-webinars-overview'] });
      setImportNotice(
        `Import complete (Batch ${res.data.importBatchId}): ${res.data.insertedCount} new record(s) imported${
          res.data.updatedCount ? `, ${res.data.updatedCount} existing record(s) updated` : ''
        }.`
      );
      setParsedFile(null);
      setValidation(null);
      setMappedRows([]);
    },
    onError: (e) => setParseErr(e instanceof Error ? e.message : 'Import failed'),
  });

  const updateRegMutation = useMutation({
    mutationFn: (payload: { regId: string; data: typeof editForm }) =>
      apiRequest(`/admin/webinars/${selectedEventId}/registrations/${payload.regId}`, {
        method: 'PUT',
        body: JSON.stringify(payload.data),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-webinar-regs', selectedEventId] });
      setEditReg(null);
    },
  });

  const deleteRegMutation = useMutation({
    mutationFn: (regId: string) =>
      apiRequest(`/admin/webinars/${selectedEventId}/registrations/${regId}`, {
        method: 'DELETE',
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-webinar-regs', selectedEventId] });
      queryClient.invalidateQueries({ queryKey: ['admin-webinars'] });
    },
  });

  const handleCandidateEdit = (rowNumber: number, field: 'fullName' | 'email', val: string) => {
    const next = mappedRows.map((r) => (r.rowNumber === rowNumber ? { ...r, [field]: val } : r));
    setMappedRows(next);
  };

  const handleRemoveCandidate = (rowNumber: number) => {
    const next = mappedRows.filter((r) => r.rowNumber !== rowNumber);
    setMappedRows(next);
    validateMutation.mutate(next);
  };

  return (
    <div className="space-y-6">
      {/* Event Selection & Upload */}
      <div className="eds-card p-5 sm:p-6">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3 md:items-end">
          <div>
            <label className="eds-label">Target Webinar Event</label>
            <select
              className="eds-input"
              value={selectedEventId}
              onChange={(e) => onSelectEvent(e.target.value)}
            >
              <option value="">Select a webinar event...</option>
              {events.map((ev) => (
                <option key={ev._id} value={ev._id}>
                  {ev.title} ({ev.registrationCount || 0} registered)
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="eds-label">Upload Google Forms Export (.xlsx, .xls, .csv)</label>
            <label
              className={`flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed px-4 py-2.5 text-sm font-medium transition ${
                selectedEventId
                  ? 'border-[#2563EB]/60 bg-[#2563EB]/10 text-[#8BB5FF] hover:bg-[#2563EB]/15'
                  : 'cursor-not-allowed border-[#1E293B] bg-[#020617] text-[#64748B]'
              }`}
            >
              <Upload className="h-4 w-4" />
              <span>
                {uploadParseMutation.isPending
                  ? 'Parsing spreadsheet...'
                  : 'Choose Excel / CSV File (max 5 MB)'}
              </span>
              <input
                type="file"
                accept=".xlsx,.xls,.csv"
                disabled={!selectedEventId || uploadParseMutation.isPending}
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file && selectedEventId) {
                    uploadParseMutation.mutate(file);
                  }
                  e.target.value = '';
                }}
              />
            </label>
          </div>
          <div>
            <button
              type="button"
              disabled={!selectedEventId}
              onClick={() => setManualOpen(true)}
              className="btn-primary w-full py-2.5"
            >
              <UserPlus className="h-4 w-4" />
              Add Student Manually
            </button>
          </div>
        </div>

        {importNotice && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#22C55E]/40 bg-[#22C55E]/10 px-4 py-3 text-sm text-[#4ADE80]">
            <span>{importNotice}</span>
            <button type="button" onClick={onProceedToCampaign} className="btn-primary px-3 py-1.5 text-xs">
              Proceed to Email Campaigns
            </button>
          </div>
        )}

        {parseErr && (
          <div className="mt-4 rounded-xl border border-[#EF4444]/40 bg-[#EF4444]/10 px-4 py-3 text-sm text-[#FCA5A5]">
            {parseErr}
          </div>
        )}
      </div>

      {/* Step 3 & 4: Column Mapping, Validation & Import */}
      {parsedFile && (
        <div className="eds-card space-y-6 p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#1E293B] pb-4">
            <div className="flex items-center gap-2.5">
              <FileSpreadsheet className="h-5 w-5 text-[#4ADE80]" />
              <div>
                <h3 className="font-heading text-base font-bold text-white">
                  Step 3: Map Spreadsheet Columns ({parsedFile.fileName})
                </h3>
                <p className="text-xs text-[#9CA3AF]">
                  Sheet: {parsedFile.sheetName} • {parsedFile.headers.length} columns detected • {parsedFile.totalRawRows} rows
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => applyColumnMapping(parsedFile.rows, mapping)}
              className="btn-secondary px-3 py-1.5 text-xs"
            >
              Re-Validate Mapped Data
            </button>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {APP_FIELDS.map((field) => (
              <div key={field.key}>
                <label className="eds-label">
                  {field.label} {field.required ? '*' : ''}
                </label>
                <select
                  className="eds-input"
                  value={mapping[field.key] || ''}
                  onChange={(e) => {
                    const nextMap = { ...mapping, [field.key]: e.target.value };
                    setMapping(nextMap);
                    applyColumnMapping(parsedFile.rows, nextMap);
                  }}
                >
                  <option value="">-- Ignore / Not Mapped --</option>
                  {parsedFile.headers.map((h) => (
                    <option key={h} value={h}>
                      Excel Column: {h}
                    </option>
                  ))}
                </select>
              </div>
            ))}
          </div>

          {validation && (
            <>
              {/* Validation Summary */}
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-xl border border-[#1E293B] bg-[#020617] p-3.5">
                  <p className="text-[11px] uppercase tracking-wider text-[#9CA3AF]">Total Excel Rows</p>
                  <p className="mt-1 font-heading text-xl font-bold text-white">
                    {validation.totalExcelRows}
                  </p>
                </div>
                <div className="rounded-xl border border-[#22C55E]/30 bg-[#22C55E]/10 p-3.5">
                  <p className="text-[11px] uppercase tracking-wider text-[#86EFAC]">Valid Records</p>
                  <p className="mt-1 font-heading text-xl font-bold text-[#4ADE80]">
                    {validation.validCount}
                  </p>
                </div>
                <div className="rounded-xl border border-[#EF4444]/30 bg-[#EF4444]/10 p-3.5">
                  <p className="text-[11px] uppercase tracking-wider text-[#FCA5A5]">Invalid Records</p>
                  <p className="mt-1 font-heading text-xl font-bold text-[#F87171]">
                    {validation.invalidCount}
                  </p>
                </div>
                <div className="rounded-xl border border-[#F59E0B]/30 bg-[#F59E0B]/10 p-3.5">
                  <p className="text-[11px] uppercase tracking-wider text-[#FDE68A]">Duplicate Records</p>
                  <p className="mt-1 font-heading text-xl font-bold text-[#FBBF24]">
                    {validation.duplicateCount}
                  </p>
                </div>
              </div>

              {/* Invalid Records Repair Panel */}
              {validation.invalidRecords.length > 0 && (
                <div className="rounded-xl border border-[#EF4444]/35 bg-[#EF4444]/5 p-4">
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-sm font-semibold text-[#FCA5A5]">
                      <AlertTriangle className="h-4 w-4" />
                      Invalid Records ({validation.invalidRecords.length}) — Edit Name/Email or Remove
                    </div>
                    <button
                      type="button"
                      onClick={() => validateMutation.mutate(mappedRows)}
                      className="btn-secondary px-2.5 py-1 text-xs"
                    >
                      Apply Edits &amp; Re-Check
                    </button>
                  </div>
                  <div className="max-h-60 overflow-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="border-b border-[#1E293B] text-[#9CA3AF]">
                        <tr>
                          <th className="py-2 pr-3">Row #</th>
                          <th className="py-2 pr-3">Full Name</th>
                          <th className="py-2 pr-3">Email</th>
                          <th className="py-2 pr-3">Issues</th>
                          <th className="py-2 text-right">Remove</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#1E293B]">
                        {validation.invalidRecords.map((rec) => {
                          const liveRow = mappedRows.find((m) => m.rowNumber === rec.rowNumber) || rec;
                          return (
                            <tr key={rec.rowNumber}>
                              <td className="py-2 pr-3 font-mono text-[#9CA3AF]">{rec.rowNumber}</td>
                              <td className="py-2 pr-3">
                                <input
                                  className="eds-input py-1 text-xs"
                                  value={liveRow.fullName}
                                  onChange={(e) =>
                                    handleCandidateEdit(rec.rowNumber, 'fullName', e.target.value)
                                  }
                                />
                              </td>
                              <td className="py-2 pr-3">
                                <input
                                  className="eds-input py-1 text-xs"
                                  value={liveRow.email}
                                  onChange={(e) =>
                                    handleCandidateEdit(rec.rowNumber, 'email', e.target.value)
                                  }
                                />
                              </td>
                              <td className="py-2 pr-3 text-[#FCA5A5]">{rec.reasons.join('; ')}</td>
                              <td className="py-2 text-right">
                                <button
                                  type="button"
                                  onClick={() => handleRemoveCandidate(rec.rowNumber)}
                                  className="rounded-lg border border-[#EF4444]/30 px-2 py-1 text-[#FCA5A5] hover:bg-[#EF4444]/20"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Valid Preview Table */}
              {validation.validRecords.length > 0 && (
                <div>
                  <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-[#9CA3AF]">
                    Preview of Valid Records (showing up to 10 of {validation.validRecords.length})
                  </h4>
                  <div className="overflow-x-auto rounded-xl border border-[#1E293B]">
                    <table className="w-full text-left text-xs">
                      <thead className="border-b border-[#1E293B] bg-[#0F172A] text-[#9CA3AF]">
                        <tr>
                          <th className="px-3 py-2.5">Full Name</th>
                          <th className="px-3 py-2.5">Email</th>
                          <th className="px-3 py-2.5">Phone</th>
                          <th className="px-3 py-2.5">College</th>
                          <th className="px-3 py-2.5">Dept / Year</th>
                          <th className="px-3 py-2.5 text-right">Remove</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#1E293B]">
                        {validation.validRecords.slice(0, 10).map((rec) => (
                          <tr key={rec.rowNumber}>
                            <td className="px-3 py-2 font-medium text-white">{rec.fullName}</td>
                            <td className="px-3 py-2 text-[#8BB5FF]">{rec.email}</td>
                            <td className="px-3 py-2 text-[#C7CED9]">{rec.phone || '—'}</td>
                            <td className="px-3 py-2 text-[#C7CED9]">{rec.collegeName || '—'}</td>
                            <td className="px-3 py-2 text-[#9CA3AF]">
                              {[rec.department, rec.yearOfStudy].filter(Boolean).join(' • ') || '—'}
                            </td>
                            <td className="px-3 py-2 text-right">
                              <button
                                type="button"
                                onClick={() => handleRemoveCandidate(rec.rowNumber)}
                                className="text-[#9CA3AF] hover:text-[#F87171]"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Duplicate Handling & Final Import */}
              <div className="flex flex-col justify-between gap-4 border-t border-[#1E293B] pt-4 sm:flex-row sm:items-center">
                <div className="flex flex-wrap items-center gap-4 text-xs text-[#C7CED9]">
                  <span className="font-semibold text-white">Existing Duplicate Emails:</span>
                  <label className="flex cursor-pointer items-center gap-1.5">
                    <input
                      type="radio"
                      name="dupStrategy"
                      checked={duplicateStrategy === 'skip'}
                      onChange={() => setDuplicateStrategy('skip')}
                    />
                    Skip Duplicates
                  </label>
                  <label className="flex cursor-pointer items-center gap-1.5">
                    <input
                      type="radio"
                      name="dupStrategy"
                      checked={duplicateStrategy === 'update'}
                      onChange={() => setDuplicateStrategy('update')}
                    />
                    Update Existing Records
                  </label>
                </div>

                <button
                  type="button"
                  disabled={
                    importMutation.isPending ||
                    (validation.validCount === 0 &&
                      !(
                        duplicateStrategy === 'update' &&
                        validation.duplicateRecords.some((d) => d.duplicateType === 'existing-db')
                      ))
                  }
                  onClick={() => importMutation.mutate()}
                  className="btn-primary px-5 py-2.5"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  {importMutation.isPending ? 'Importing...' : 'IMPORT VALID RECORDS'}
                </button>
              </div>
            </>
          )}
        </div>
      )}

      {/* Existing Event Registrations */}
      {selectedEventId && (
        <div className="eds-card p-5 sm:p-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-heading text-base font-bold text-white">
                Registered Students ({regsData?.data?.pagination?.total || 0})
              </h3>
              <p className="text-xs text-[#9CA3AF]">
                Imported via Excel/CSV or added manually. Edit or remove records before launching a campaign.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setManualOpen(true)}
                className="btn-secondary px-3 py-2 text-xs"
              >
                <UserPlus className="h-3.5 w-3.5" />
                Add Student Manually
              </button>
              <div className="relative w-full sm:w-64">
                <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[#64748B]" />
                <input
                  className="eds-input pl-9 text-xs"
                  placeholder="Search student, email, college..."
                  value={regSearch}
                  onChange={(e) => setRegSearch(e.target.value)}
                />
              </div>
            </div>
          </div>

          <div className="mb-4 flex flex-col gap-3 rounded-xl border border-emerald-500/25 bg-emerald-500/5 p-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0 flex-1">
              <p className="flex items-center gap-1.5 text-xs font-semibold text-emerald-300">
                <MessageCircle className="h-3.5 w-3.5 shrink-0" />
                WhatsApp Group Invite Link (used for direct student WhatsApp messages)
              </p>
              <input
                type="url"
                className="eds-input mt-1.5 py-1.5 text-xs"
                value={whatsappUrl}
                onChange={(e) => setWhatsappUrl(e.target.value)}
                placeholder="https://chat.whatsapp.com/..."
              />
            </div>
            <div className="flex shrink-0 flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(whatsappUrl.trim() || OFFICIAL_WHATSAPP_GROUP_URL);
                  setCopiedGroup(true);
                  window.setTimeout(() => setCopiedGroup(false), 2000);
                }}
                className="btn-secondary px-3 py-1.5 text-xs"
              >
                {copiedGroup ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-400" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    Copy Group Link
                  </>
                )}
              </button>
              <a
                href={whatsappUrl.trim() || OFFICIAL_WHATSAPP_GROUP_URL}
                target="_blank"
                rel="noreferrer"
                className="btn-secondary px-3 py-1.5 text-xs text-emerald-300"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                Open Group
              </a>
            </div>
          </div>

          {regsLoading ? (
            <LoadingState label="Loading imported registrations..." />
          ) : (regsData?.data?.items || []).length === 0 ? (
            <EmptyState
              title="No students registered for this event yet"
              description="Upload a Google Forms .xlsx, .xls, or .csv file above or add an individual student manually."
              icon={FileSpreadsheet}
              action={
                <button
                  type="button"
                  onClick={() => setManualOpen(true)}
                  className="btn-primary text-xs"
                >
                  <UserPlus className="h-4 w-4" />
                  Add Student Manually
                </button>
              }
            />
          ) : (
            <div className="overflow-x-auto rounded-xl border border-[#1E293B]">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-[#1E293B] bg-[#0F172A] text-[#9CA3AF]">
                  <tr>
                    <th className="px-3 py-3">Student Name</th>
                    <th className="px-3 py-3">Email</th>
                    <th className="px-3 py-3">College</th>
                    <th className="px-3 py-3">Dept / Year</th>
                    <th className="px-3 py-3">Status</th>
                    <th className="px-3 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1E293B]">
                  {(regsData?.data?.items || []).map((reg) => (
                    <tr key={reg._id}>
                      <td className="px-3 py-2.5 font-semibold text-white">{reg.fullName}</td>
                      <td className="px-3 py-2.5 text-[#8BB5FF]">
                        <div>{reg.email}</div>
                        {reg.phone && <div className="text-[11px] text-[#9CA3AF]">{reg.phone}</div>}
                      </td>
                      <td className="px-3 py-2.5 text-[#C7CED9]">{reg.collegeName || '—'}</td>
                      <td className="px-3 py-2.5 text-[#9CA3AF]">
                        {[reg.department, reg.yearOfStudy].filter(Boolean).join(' • ') || '—'}
                      </td>
                      <td className="px-3 py-2.5">
                        <Badge variant={getStatusVariant(reg.invitationStatus)}>
                          {reg.invitationStatus}
                        </Badge>
                      </td>
                      <td className="px-3 py-2.5 text-right">
                        <div className="flex justify-end gap-2">
                          {(() => {
                            const waHref = buildWhatsAppDirectInviteUrl(
                              reg.phone,
                              reg.fullName,
                              selectedEvent?.title || 'Webinar Session',
                              whatsappUrl
                            );
                            return waHref ? (
                              <a
                                href={waHref}
                                target="_blank"
                                rel="noreferrer"
                                title="Send WhatsApp group invite to student"
                                className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/35 bg-emerald-500/10 px-2 py-1 text-[11px] font-medium text-emerald-300 hover:bg-emerald-500/20"
                              >
                                <MessageCircle className="h-3 w-3" />
                                WhatsApp
                              </a>
                            ) : null;
                          })()}
                          <button
                            type="button"
                            onClick={() => {
                              setEditReg(reg);
                              setEditForm({
                                fullName: reg.fullName,
                                email: reg.email,
                                phone: reg.phone || '',
                                collegeName: reg.collegeName || '',
                                department: reg.department || '',
                                yearOfStudy: reg.yearOfStudy || '',
                                location: reg.location || '',
                              });
                            }}
                            className="btn-secondary px-2 py-1 text-[11px]"
                          >
                            <Edit3 className="h-3 w-3" />
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteRegMutation.mutate(reg._id)}
                            className="rounded-lg border border-[#EF4444]/30 px-2 py-1 text-[#FCA5A5] hover:bg-[#EF4444]/20"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      <Modal open={Boolean(editReg)} onClose={() => setEditReg(null)} title="Edit Registration Record">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (editReg) updateRegMutation.mutate({ regId: editReg._id, data: editForm });
          }}
          className="grid grid-cols-1 gap-3 sm:grid-cols-2"
        >
          <div>
            <label className="eds-label">Full Name</label>
            <input
              required
              className="eds-input"
              value={editForm.fullName}
              onChange={(e) => setEditForm({ ...editForm, fullName: e.target.value })}
            />
          </div>
          <div>
            <label className="eds-label">Email</label>
            <input
              type="email"
              required
              className="eds-input"
              value={editForm.email}
              onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
            />
          </div>
          <div>
            <label className="eds-label">Phone</label>
            <input
              className="eds-input"
              value={editForm.phone}
              onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
            />
          </div>
          <div>
            <label className="eds-label">College Name</label>
            <input
              className="eds-input"
              value={editForm.collegeName}
              onChange={(e) => setEditForm({ ...editForm, collegeName: e.target.value })}
            />
          </div>
          <div>
            <label className="eds-label">Department</label>
            <input
              className="eds-input"
              value={editForm.department}
              onChange={(e) => setEditForm({ ...editForm, department: e.target.value })}
            />
          </div>
          <div>
            <label className="eds-label">Year of Study</label>
            <input
              className="eds-input"
              value={editForm.yearOfStudy}
              onChange={(e) => setEditForm({ ...editForm, yearOfStudy: e.target.value })}
            />
          </div>
          <div className="flex justify-end gap-2 sm:col-span-2">
            <button type="button" onClick={() => setEditReg(null)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={updateRegMutation.isPending} className="btn-primary">
              Save Changes
            </button>
          </div>
        </form>
      </Modal>

      <AddManualStudentModal
        open={manualOpen}
        onClose={() => setManualOpen(false)}
        eventId={selectedEventId}
        eventTitle={events.find((e) => e._id === selectedEventId)?.title}
        onSuccess={(message) => setImportNotice(message)}
      />
    </div>
  );
};
