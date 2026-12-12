import React, { useMemo, useState } from 'react';
import { CheckCircle2, Copy, FileText, Sparkles } from 'lucide-react';
import { RESUME_AUDIT_ITEMS } from '../../data/careerToolkitData';
import { Badge } from '../ui/Badge';

interface Props {
  defaultRole?: string;
  defaultDomain?: string;
  resumeChecklist: Record<string, boolean>;
  onToggleChecklist: (key: string) => void;
}

const ACTION_VERBS = [
  'Engineered',
  'Architected',
  'Automated',
  'Designed',
  'Optimized',
  'Implemented',
  'Migrated',
  'Streamlined',
];

export const ResumeLinkedInBuilder: React.FC<Props> = ({
  defaultRole = 'Software Engineering Intern',
  defaultDomain = 'Full Stack Web Development',
  resumeChecklist,
  onToggleChecklist,
}) => {
  const [verb, setVerb] = useState('Engineered');
  const [whatBuilt, setWhatBuilt] = useState(
    'a role-based internship management & assessment portal'
  );
  const [stack, setStack] = useState('React, TypeScript, Express, and MongoDB');
  const [impact, setImpact] = useState(
    'cutting manual onboarding effort by 45% across 120+ interns'
  );
  const [copiedBullet, setCopiedBullet] = useState(false);

  const [liRole, setLiRole] = useState(defaultRole || 'Full Stack Developer');
  const [liSkills, setLiSkills] = useState(
    defaultDomain.includes('Data')
      ? 'Python · SQL · PySpark · ETL Pipelines'
      : defaultDomain.includes('Cloud') || defaultDomain.includes('Azure')
      ? 'Microsoft Azure · Docker · Terraform · CI/CD'
      : 'React · TypeScript · Node.js · MongoDB'
  );
  const [liProof, setLiProof] = useState(
    'Building production systems at Elite Digital Solutions'
  );
  const [copiedLi, setCopiedLi] = useState(false);

  const generatedBullet = useMemo(
    () =>
      `${verb} ${whatBuilt.trim()} using ${stack.trim()}, ${impact.trim()}.`,
    [verb, whatBuilt, stack, impact]
  );

  const hasQuantifiedMetric = /\d/.test(impact);
  const bulletQualityLabel =
    hasQuantifiedMetric && whatBuilt.trim().length > 10 && stack.trim().length > 3
      ? 'Strong Quantified Impact'
      : 'Add Specific Number or % Metric';

  const generatedHeadline = `${liRole.trim()} | ${liSkills.trim()} | ${liProof.trim()}`;

  const checkedCount = RESUME_AUDIT_ITEMS.filter((i) => Boolean(resumeChecklist[i.key])).length;
  const auditPct = Math.round((checkedCount / RESUME_AUDIT_ITEMS.length) * 100);

  return (
    <div className="space-y-6">
      {/* Live Resume Bullet Point Builder + LinkedIn Headline Generator */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="eds-card p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-[#8BB5FF]" />
              <h2 className="font-heading text-base font-bold text-white">
                XYZ Resume Bullet Builder
              </h2>
            </div>
            <Badge variant={hasQuantifiedMetric ? 'success' : 'warning'}>
              {bulletQualityLabel}
            </Badge>
          </div>
          <p className="mt-1 text-xs text-[#9CA3AF]">
            Formula: Action Verb + What You Built + Tech Stack + Measurable Impact
          </p>

          <div className="mt-4 space-y-3">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div>
                <label className="eds-label">Action Verb</label>
                <select
                  className="eds-input text-xs"
                  value={verb}
                  onChange={(e) => setVerb(e.target.value)}
                >
                  {ACTION_VERBS.map((v) => (
                    <option key={v} value={v}>
                      {v}
                    </option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="eds-label">What You Built</label>
                <input
                  className="eds-input text-xs"
                  value={whatBuilt}
                  onChange={(e) => setWhatBuilt(e.target.value)}
                />
              </div>
            </div>
            <div>
              <label className="eds-label">Core Stack / Tools</label>
              <input
                className="eds-input text-xs"
                value={stack}
                onChange={(e) => setStack(e.target.value)}
              />
            </div>
            <div>
              <label className="eds-label">Measurable Impact / Outcome (include numbers)</label>
              <input
                className="eds-input text-xs"
                value={impact}
                onChange={(e) => setImpact(e.target.value)}
              />
            </div>
          </div>

          <div className="mt-4 rounded-xl border border-[#2563EB]/35 bg-[#020617] p-4">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#8BB5FF]">
              Recruiter-Ready Preview
            </p>
            <p className="mt-1.5 text-sm leading-relaxed text-white">• {generatedBullet}</p>
            <button
              type="button"
              onClick={() => {
                navigator.clipboard?.writeText(`• ${generatedBullet}`);
                setCopiedBullet(true);
                setTimeout(() => setCopiedBullet(false), 1800);
              }}
              className="btn-secondary mt-3 px-3 py-1.5 text-xs"
            >
              <Copy className="h-3.5 w-3.5" />
              {copiedBullet ? 'Copied Bullet!' : 'Copy Bullet Point'}
            </button>
          </div>
        </section>

        <section className="eds-card p-6">
          <div className="flex items-center gap-2">
            <FileText className="h-4 w-4 text-[#8BB5FF]" />
            <h2 className="font-heading text-base font-bold text-white">
              LinkedIn Headline &amp; Pitch Generator
            </h2>
          </div>
          <p className="mt-1 text-xs text-[#9CA3AF]">
            Make your target role, searchable skills, and internship proof clear in seconds.
          </p>

          <div className="mt-4 space-y-3">
            <div>
              <label className="eds-label">Target Role Title</label>
              <input
                className="eds-input text-xs"
                value={liRole}
                onChange={(e) => setLiRole(e.target.value)}
              />
            </div>
            <div>
              <label className="eds-label">Top 3–4 Searchable Skills</label>
              <input
                className="eds-input text-xs"
                value={liSkills}
                onChange={(e) => setLiSkills(e.target.value)}
              />
            </div>
            <div>
              <label className="eds-label">Credibility / Internship Proof</label>
              <input
                className="eds-input text-xs"
                value={liProof}
                onChange={(e) => setLiProof(e.target.value)}
              />
            </div>
          </div>

          <div className="mt-4 rounded-xl border border-[#1E293B] bg-[#020617] p-4">
            <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-[#8BB5FF]">
              <span>Generated LinkedIn Headline</span>
              <span>{generatedHeadline.length}/220 chars</span>
            </div>
            <p className="mt-1.5 text-sm font-medium leading-relaxed text-white">
              {generatedHeadline}
            </p>
            <button
              type="button"
              onClick={() => {
                navigator.clipboard?.writeText(generatedHeadline);
                setCopiedLi(true);
                setTimeout(() => setCopiedLi(false), 1800);
              }}
              className="btn-secondary mt-3 px-3 py-1.5 text-xs"
            >
              <Copy className="h-3.5 w-3.5" />
              {copiedLi ? 'Copied Headline!' : 'Copy Headline'}
            </button>
          </div>
        </section>
      </div>

      {/* Persisted 8-Point ATS & Profile Self-Audit */}
      <section className="eds-card p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-heading text-lg font-bold text-white">
              ATS Resume &amp; LinkedIn Readiness Audit
            </h2>
            <p className="text-xs text-[#9CA3AF]">
              Check off each verified item before submitting internship or full-time job applications. Saved automatically.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Badge variant={auditPct >= 80 ? 'success' : 'info'}>
              {checkedCount}/{RESUME_AUDIT_ITEMS.length} Complete ({auditPct}%)
            </Badge>
          </div>
        </div>

        <div className="mb-4 h-2 overflow-hidden rounded-full bg-[#1E293B]">
          <div
            className="h-full bg-[#22C55E] transition-all"
            style={{ width: `${auditPct}%` }}
          />
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {RESUME_AUDIT_ITEMS.map((item) => {
            const done = Boolean(resumeChecklist[item.key]);
            return (
              <label
                key={item.key}
                className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 transition ${
                  done
                    ? 'border-[#22C55E]/40 bg-[#22C55E]/5'
                    : 'border-[#1E293B] bg-[#020617] hover:border-[#2563EB]/40'
                }`}
              >
                <input
                  type="checkbox"
                  checked={done}
                  onChange={() => onToggleChecklist(item.key)}
                  className="mt-1"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-xs font-semibold ${
                        done ? 'text-[#4ADE80]' : 'text-white'
                      }`}
                    >
                      {item.label}
                    </span>
                    {done && <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#22C55E]" />}
                  </div>
                  <p className="mt-1 text-[11px] leading-relaxed text-[#9CA3AF]">{item.tip}</p>
                </div>
              </label>
            );
          })}
        </div>
      </section>
    </div>
  );
};
