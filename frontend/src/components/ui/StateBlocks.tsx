import React from 'react';
import { AlertCircle, Inbox, Loader2, LucideIcon } from 'lucide-react';

export const PageHeader: React.FC<{
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
}> = ({ title, subtitle, actions }) => (
  <div className="mb-6 flex flex-col gap-4 border-b border-[#1E293B] pb-5 sm:flex-row sm:items-center sm:justify-between">
    <div>
      <h1 className="font-heading text-2xl font-bold text-white sm:text-3xl">{title}</h1>
      {subtitle && <p className="mt-1 text-sm text-[#9CA3AF]">{subtitle}</p>}
    </div>
    {actions && <div className="flex flex-wrap items-center gap-2.5">{actions}</div>}
  </div>
);

export const StatCard: React.FC<{
  label: string;
  value: string | number;
  icon: LucideIcon;
  hint?: string;
  accent?: 'blue' | 'emerald' | 'amber' | 'slate';
}> = ({ label, value, icon: Icon, hint, accent = 'blue' }) => {
  const accentRing = {
    blue: 'border-[#2563EB]/30 bg-[#2563EB]/10 text-[#8BB5FF]',
    emerald: 'border-[#22C55E]/30 bg-[#22C55E]/10 text-[#4ADE80]',
    amber: 'border-[#F59E0B]/30 bg-[#F59E0B]/10 text-[#FBBF24]',
    slate: 'border-[#334155] bg-[#0F172A] text-[#C7CED9]',
  }[accent];

  return (
    <div className="eds-card p-5 transition hover:border-[#2563EB]/40">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#9CA3AF]">{label}</p>
          <p className="mt-2 font-heading text-2xl font-bold text-white">{value}</p>
          {hint && <p className="mt-1 text-xs text-[#9CA3AF]">{hint}</p>}
        </div>
        <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${accentRing}`}>
          <Icon className="h-5 w-5" />
        </div>
      </div>
    </div>
  );
};

export const LoadingState: React.FC<{ label?: string }> = ({ label = 'Loading records...' }) => (
  <div className="eds-card flex flex-col items-center justify-center py-14 text-center">
    <Loader2 className="h-7 w-7 animate-spin text-[#2563EB]" />
    <p className="mt-3 text-sm text-[#9CA3AF]">{label}</p>
  </div>
);

export const EmptyState: React.FC<{
  title: string;
  description: string;
  icon?: LucideIcon;
  action?: React.ReactNode;
}> = ({ title, description, icon: Icon = Inbox, action }) => (
  <div className="eds-card flex flex-col items-center justify-center px-6 py-14 text-center">
    <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#1E293B] bg-[#0F172A] text-[#8BB5FF]">
      <Icon className="h-6 w-6" />
    </div>
    <h3 className="mt-4 font-heading text-base font-bold text-white">{title}</h3>
    <p className="mt-1 max-w-md text-sm text-[#9CA3AF]">{description}</p>
    {action && <div className="mt-5">{action}</div>}
  </div>
);

export const ErrorState: React.FC<{ message: string; onRetry?: () => void }> = ({
  message,
  onRetry,
}) => (
  <div className="eds-card flex flex-col items-center justify-center border-[#EF4444]/30 px-6 py-12 text-center">
    <AlertCircle className="h-8 w-8 text-[#F87171]" />
    <h3 className="mt-3 font-heading text-base font-bold text-white">Unable to load data</h3>
    <p className="mt-1 max-w-md text-sm text-[#9CA3AF]">{message}</p>
    {onRetry && (
      <button type="button" onClick={onRetry} className="btn-secondary mt-4">
        Retry
      </button>
    )}
  </div>
);
