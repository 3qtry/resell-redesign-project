import React from 'react';
import type { DeliveryMethod, ProductStatus } from '../../types/catalog';

interface DeliveryBadgeProps {
  method: DeliveryMethod;
  showLabel?: boolean;
  overMedia?: boolean;
}

/**
 * Opaque dark-plated semantic badges with toned-down industrial colors:
 * Guarantees high contrast even when placed over solid burnt-orange hover rows
 * or bright partner cover banners.
 */
const DELIVERY_META: Record<
  DeliveryMethod,
  {
    short: string;
    full: string;
    dotColor: string;
    styleClass: string;
  }
> = {
  key: {
    short: 'KEY_POOL',
    full: 'МОМЕНТАЛЬНЫЙ КЛЮЧ',
    dotColor: 'bg-[#D49B35]',
    styleClass: 'bg-[#12100B] text-[#DEB057] border-[#574119]',
  },
  api: {
    short: 'API_AUTO',
    full: 'АВТО-РОЛЬ ПО API',
    dotColor: 'bg-[#4E95B8]',
    styleClass: 'bg-[#0B131A] text-[#6CB2D4] border-[#244B61]',
  },
  manual: {
    short: 'РУЧНАЯ',
    full: 'ПАКЕТ / ВЫДАЧА В ЛК',
    dotColor: 'bg-[#9CA3AF]',
    styleClass: 'bg-[#10131A] text-[#CBD5E1] border-[#333B4D]',
  },
};

export const DeliveryBadge: React.FC<DeliveryBadgeProps> = ({ method, showLabel = false }) => {
  const meta = DELIVERY_META[method];
  return (
    <span
      title={meta.full}
      className={`inline-flex items-center gap-1.5 border px-2 sm:px-2.5 py-0.5 font-tech-mono text-[9px] sm:text-[10px] font-bold uppercase tracking-wider whitespace-nowrap shrink-0 shadow-[0_1px_4px_rgba(0,0,0,0.65)] ${meta.styleClass}`}
    >
      <span className={`h-1.5 w-1.5 shrink-0 ${meta.dotColor}`} />
      <span>{showLabel ? meta.full : meta.short}</span>
    </span>
  );
};

export const StatusLedBadge: React.FC<{ status: ProductStatus; overMedia?: boolean }> = ({
  status,
}) => {
  if (status === 'undetected') {
    return (
      <span className="inline-flex items-center gap-1.5 border border-[#1F573C] bg-[#0B1711] px-2 sm:px-2.5 py-0.5 font-tech-mono text-[9px] sm:text-[10px] font-bold uppercase tracking-wider whitespace-nowrap shrink-0 text-[#38B87C] shadow-[0_1px_4px_rgba(0,0,0,0.65)]">
        <span className="h-1.5 w-1.5 shrink-0 bg-[#26A669]" />
        UNDETECTED
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 border border-[#5E2530] bg-[#1A0D10] px-2 sm:px-2.5 py-0.5 font-tech-mono text-[9px] sm:text-[10px] font-bold uppercase tracking-wider whitespace-nowrap shrink-0 text-[#D96B78] shadow-[0_1px_4px_rgba(0,0,0,0.65)]">
      <span className="h-1.5 w-1.5 shrink-0 bg-[#C44555]" />
      RESTOCKING
    </span>
  );
};
