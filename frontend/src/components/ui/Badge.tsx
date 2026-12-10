import React from 'react';
import { clsx } from 'clsx';

type BadgeVariant = 'success' | 'info' | 'warning' | 'danger' | 'neutral';

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  success: 'border-[#22C55E]/30 bg-[#22C55E]/10 text-[#4ADE80]',
  info: 'border-[#2563EB]/40 bg-[#2563EB]/15 text-[#8BB5FF]',
  warning: 'border-[#F59E0B]/35 bg-[#F59E0B]/10 text-[#FBBF24]',
  danger: 'border-[#EF4444]/35 bg-[#EF4444]/10 text-[#F87171]',
  neutral: 'border-[#334155] bg-[#0F172A] text-[#C7CED9]',
};

export const Badge: React.FC<{
  children: React.ReactNode;
  variant?: BadgeVariant;
  className?: string;
}> = ({ children, variant = 'neutral', className }) => {
  return (
    <span
      className={clsx(
        'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold tracking-wide',
        VARIANT_CLASSES[variant],
        className
      )}
    >
      {children}
    </span>
  );
};
