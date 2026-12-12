import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronDown,
  Coins,
  Copy,
  KeyRound,
  ReceiptText,
  Scale,
  TrendingUp,
  Wallet,
  X,
} from 'lucide-react';
import type { AdminLang, AdminOrderRow, AdminOrderStatus, LowStockItem } from '../../types/admin';
import {
  ADMIN_LOW_STOCK_ITEMS,
  ADMIN_OVERVIEW_METRICS,
  ADMIN_RECENT_ORDERS,
} from '../../data/adminData';

interface AdminOverviewTabProps {
  lang: AdminLang;
  onNavigateToKeys: (item?: LowStockItem) => void;
  onNavigateToOrders: (orderCode?: string) => void;
}

type StockFilter = 'all' | 'out' | 'low';

function formatAmountRub(amount: number): string {
  return `${amount.toFixed(2)} RUB`;
}

function getOrderStatusMeta(status: AdminOrderStatus, lang: AdminLang) {
  switch (status) {
    case 'completed':
      return {
        label: lang === 'ru' ? 'Выполнен' : 'Completed',
        badgeCls: 'border-[#1F573C] bg-[#0B1711] text-[#38B87C]',
        dotCls: 'bg-[#26A669]',
      };
    case 'pending':
      return {
        label: lang === 'ru' ? 'В ожидании' : 'Pending',
        badgeCls: 'border-[#735619] bg-[#1C160A] text-[#D8A848]',
        dotCls: 'bg-[#C9942E]',
      };
    case 'cancelled':
    default:
      return {
        label: lang === 'ru' ? 'Отменён' : 'Cancelled',
        badgeCls: 'border-[#5E2530] bg-[#1A0D10] text-[#D96B78]',
        dotCls: 'bg-[#C44555]',
      };
  }
}

export const AdminOverviewTab: React.FC<AdminOverviewTabProps> = ({
  lang,
  onNavigateToKeys,
  onNavigateToOrders,
}) => {
  const [lowStockOpen, setLowStockOpen] = useState<boolean>(false);
  const [stockFilter, setStockFilter] = useState<StockFilter>('all');
  const [selectedOrder, setSelectedOrder] = useState<AdminOrderRow | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const outOfStockCount = useMemo(
    () => ADMIN_LOW_STOCK_ITEMS.filter((item) => item.remaining === 0).length,
    []
  );
  const lowOnlyCount = useMemo(
    () => ADMIN_LOW_STOCK_ITEMS.filter((item) => item.remaining > 0).length,
    []
  );

  const filteredLowStock = useMemo(() => {
    if (stockFilter === 'out') {
      return ADMIN_LOW_STOCK_ITEMS.filter((item) => item.remaining === 0);
    }
    if (stockFilter === 'low') {
      return ADMIN_LOW_STOCK_ITEMS.filter((item) => item.remaining > 0);
    }
    return ADMIN_LOW_STOCK_ITEMS;
  }, [stockFilter]);

  useEffect(() => {
    if (!selectedOrder) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedOrder(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedOrder]);

  const handleCopy = (id: string, value: string) => {
    void navigator.clipboard.writeText(value);
    setCopiedKey(id);
    window.setTimeout(() => setCopiedKey(null), 1500);
  };

  const kpiCards = [
    {
      key: 'gross',
      label:
        lang === 'ru'
          ? ADMIN_OVERVIEW_METRICS.grossTurnover.labelRu
          : ADMIN_OVERVIEW_METRICS.grossTurnover.labelEn,
      value: ADMIN_OVERVIEW_METRICS.grossTurnover.value,
      caption:
        lang === 'ru'
          ? ADMIN_OVERVIEW_METRICS.grossTurnover.captionRu
          : ADMIN_OVERVIEW_METRICS.grossTurnover.captionEn,
      valueCls: 'text-white',
      accentBarCls: 'bg-white/60',
      icon: <Wallet className="h-4 w-4 text-gray-400" />,
    },
    {
      key: 'net',
      label:
        lang === 'ru'
          ? ADMIN_OVERVIEW_METRICS.netTurnover.labelRu
          : ADMIN_OVERVIEW_METRICS.netTurnover.labelEn,
      value: ADMIN_OVERVIEW_METRICS.netTurnover.value,
      caption:
        lang === 'ru'
          ? ADMIN_OVERVIEW_METRICS.netTurnover.captionRu
          : ADMIN_OVERVIEW_METRICS.netTurnover.captionEn,
      valueCls: 'text-[#38B87C]',
      accentBarCls: 'bg-[#26A669]',
      icon: <TrendingUp className="h-4 w-4 text-[#38B87C]" />,
    },
    {
      key: 'debt',
      label:
        lang === 'ru'
          ? ADMIN_OVERVIEW_METRICS.supplierDebt.labelRu
          : ADMIN_OVERVIEW_METRICS.supplierDebt.labelEn,
      value: ADMIN_OVERVIEW_METRICS.supplierDebt.value,
      caption:
        lang === 'ru'
          ? ADMIN_OVERVIEW_METRICS.supplierDebt.captionRu
          : ADMIN_OVERVIEW_METRICS.supplierDebt.captionEn,
      valueCls: 'text-[#E56B7A]',
      accentBarCls: 'bg-[#C44555]',
      icon: <Scale className="h-4 w-4 text-[#E56B7A]" />,
    },
    {
      key: 'profit',
      label:
        lang === 'ru'
          ? ADMIN_OVERVIEW_METRICS.estimatedProfit.labelRu
          : ADMIN_OVERVIEW_METRICS.estimatedProfit.labelEn,
      value: ADMIN_OVERVIEW_METRICS.estimatedProfit.value,
      caption:
        lang === 'ru'
          ? ADMIN_OVERVIEW_METRICS.estimatedProfit.captionRu
          : ADMIN_OVERVIEW_METRICS.estimatedProfit.captionEn,
      valueCls: 'text-accent-text',
      accentBarCls: 'bg-accent',
      icon: <Coins className="h-4 w-4 text-accent-text" />,
    },
  ];

  return (
    <div className="w-full">
      {/* =====================================================================
          1. PAGE HEADER (CLEAN, WITHOUT SECONDARY SUBTITLE)
          ===================================================================== */}
      <section className="px-4 sm:px-6 lg:px-8 py-4 sm:py-5 border-b border-line bg-surface-cell flex items-center justify-between gap-3">
        <h1 className="heading-page font-extrabold uppercase text-white">
          {lang === 'ru' ? 'Сводка магазина' : 'Store overview'}
        </h1>

        <button
          type="button"
          onClick={() => onNavigateToKeys()}
          className="chamfer-dark px-3 sm:px-3.5 py-2 font-tech-mono text-[10px] sm:text-[11px] uppercase tracking-wider whitespace-nowrap shrink-0"
        >
          <KeyRound className="h-3.5 w-3.5 text-accent-text shrink-0" />
          <span className="hidden sm:inline">
            {lang === 'ru' ? 'Хранилище ключей' : 'Key vault'}
          </span>
          <span className="sm:hidden">{lang === 'ru' ? 'Ключи' : 'Keys'}</span>
        </button>
      </section>

      {/* =====================================================================
          2. COLLAPSIBLE LOW-STOCK KEYS ALERT + 4 KPI CARDS
          ===================================================================== */}
      <section className="p-4 sm:p-6 lg:p-8 border-b border-line bg-surface-void space-y-5">
        {/* Collapsible Low-Stock Dropdown */}
        <div className="border border-[#735619] bg-[#1C160A]/70 border-l-[3px] border-l-[#C9942E]">
          <button
            type="button"
            onClick={() => setLowStockOpen((prev) => !prev)}
            aria-expanded={lowStockOpen}
            className="w-full px-4 py-3 sm:px-5 sm:py-3.5 flex flex-wrap items-center justify-between gap-3 text-left hover:bg-[#241C0C]/70 transition-colors cursor-pointer"
          >
            <div className="flex flex-wrap items-center gap-2.5 min-w-0">
              <span className="h-7 w-7 border border-[#735619] bg-[#241B0B] text-[#D8A848] flex items-center justify-center shrink-0">
                <AlertTriangle className="h-4 w-4" />
              </span>

              <span className="font-brutal text-xs sm:text-sm font-bold uppercase tracking-wide text-[#F3C86A]">
                {lang === 'ru' ? 'Внимание: заканчиваются ключи' : 'Warning: low key stock'}
              </span>

              <div className="flex flex-wrap items-center gap-1.5">
                <span className="border border-[#735619] bg-[#141007] px-2 py-0.5 font-tech-mono text-[10px] uppercase text-[#D8A848] whitespace-nowrap">
                  {ADMIN_LOW_STOCK_ITEMS.length} {lang === 'ru' ? 'поз.' : 'items'}
                </span>
                <span className="border border-[#5E2530] bg-[#1A0D10] px-2 py-0.5 font-tech-mono text-[10px] uppercase text-[#E56B7A] whitespace-nowrap">
                  {outOfStockCount} · 0 {lang === 'ru' ? 'шт.' : 'left'}
                </span>
                {lowOnlyCount > 0 && (
                  <span className="hidden sm:inline-flex border border-[#735619] bg-[#1C160A] px-2 py-0.5 font-tech-mono text-[10px] uppercase text-[#D8A848] whitespace-nowrap">
                    {lowOnlyCount} · {lang === 'ru' ? 'мало' : 'low'}
                  </span>
                )}
              </div>
            </div>

            <span className="inline-flex items-center gap-1.5 font-tech-mono text-[10px] sm:text-[11px] uppercase tracking-wider text-[#D8A848] ml-auto shrink-0">
              <span className="hidden sm:inline">
                {lowStockOpen
                  ? lang === 'ru'
                    ? 'Свернуть'
                    : 'Collapse'
                  : lang === 'ru'
                    ? 'Показать список'
                    : 'Show list'}
              </span>
              <ChevronDown
                className={`h-4 w-4 transition-transform duration-150 ${
                  lowStockOpen ? 'rotate-180' : ''
                }`}
              />
            </span>
          </button>

          {lowStockOpen && (
            <div className="border-t border-[#735619]/60 bg-surface-void/95">
              {/* Filter strip inside dropdown */}
              <div className="px-4 sm:px-5 py-2.5 border-b border-line bg-surface-subtle flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  {(
                    [
                      {
                        id: 'all' as const,
                        label:
                          lang === 'ru'
                            ? `Все (${ADMIN_LOW_STOCK_ITEMS.length})`
                            : `All (${ADMIN_LOW_STOCK_ITEMS.length})`,
                      },
                      {
                        id: 'out' as const,
                        label:
                          lang === 'ru'
                            ? `Нет в наличии (${outOfStockCount})`
                            : `Out of stock (${outOfStockCount})`,
                      },
                      {
                        id: 'low' as const,
                        label:
                          lang === 'ru'
                            ? `Мало (${lowOnlyCount})`
                            : `Low stock (${lowOnlyCount})`,
                      },
                    ]
                  ).map((filterTab) => (
                    <button
                      key={filterTab.id}
                      type="button"
                      onClick={() => setStockFilter(filterTab.id)}
                      className={`px-2.5 py-1 border font-tech-mono text-[10px] uppercase tracking-wider transition-colors cursor-pointer ${
                        stockFilter === filterTab.id
                          ? 'border-accent bg-accent/15 text-white font-bold'
                          : 'border-line bg-surface-cell text-gray-400 hover:border-line-strong hover:text-white'
                      }`}
                    >
                      {filterTab.label}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => onNavigateToKeys()}
                  className="font-tech-mono text-[10px] uppercase tracking-wider text-accent-text hover:underline inline-flex items-center gap-1 cursor-pointer"
                >
                  <span>{lang === 'ru' ? 'Открыть хранилище' : 'Open key vault'}</span>
                  <ArrowUpRight className="h-3 w-3" />
                </button>
              </div>

              {/* Scrollable low-stock items list */}
              <div className="divide-y divide-line max-h-[340px] overflow-y-auto">
                {filteredLowStock.map((item) => {
                  const isZero = item.remaining === 0;
                  return (
                    <div
                      key={item.id}
                      className="px-4 sm:px-5 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-surface-hover/50 transition-colors"
                    >
                      <div className="flex flex-wrap items-center gap-2 min-w-0">
                        <span
                          className={`h-1.5 w-1.5 shrink-0 ${
                            isZero ? 'bg-[#C44555]' : 'bg-[#C9942E]'
                          }`}
                        />
                        <span className="font-brutal text-xs sm:text-[13px] font-bold uppercase text-white">
                          {item.productName}
                        </span>
                        <span className="border border-line-strong bg-surface-cell px-2 py-0.5 font-tech-mono text-[10px] text-gray-300">
                          {item.tariffLabel}
                        </span>
                      </div>

                      <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                        <span
                          className={`border px-2 py-0.5 font-tech-mono text-[10px] uppercase whitespace-nowrap ${
                            isZero
                              ? 'border-[#5E2530] bg-[#1A0D10] text-[#E56B7A]'
                              : 'border-[#735619] bg-[#1C160A] text-[#D8A848]'
                          }`}
                        >
                          {lang === 'ru' ? 'Осталось' : 'Left'}: {item.remaining}{' '}
                          {lang === 'ru' ? 'шт.' : 'pcs'}
                        </span>

                        <button
                          type="button"
                          onClick={() => onNavigateToKeys(item)}
                          className="inline-flex items-center gap-1 font-tech-mono text-[11px] uppercase tracking-wider text-accent-text hover:text-white transition-colors whitespace-nowrap cursor-pointer"
                        >
                          <span>{lang === 'ru' ? 'Пополнить' : 'Restock'}</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* 4 Financial KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
          {kpiCards.map((card) => (
            <div
              key={card.key}
              className="relative border border-line bg-surface-cell p-4 sm:p-5 flex flex-col justify-between gap-3 overflow-hidden"
            >
              <span
                aria-hidden="true"
                className={`absolute top-0 left-0 right-0 h-[2px] ${card.accentBarCls}`}
              />

              <div className="flex items-center justify-between gap-2">
                <span className="font-tech-mono text-[10px] sm:text-[11px] uppercase tracking-wider text-gray-400">
                  {card.label}
                </span>
                <span className="shrink-0 opacity-85">{card.icon}</span>
              </div>

              <div className="space-y-1">
                <div
                  className={`font-tech-mono text-xl sm:text-2xl font-bold tracking-tight whitespace-nowrap ${card.valueCls}`}
                >
                  {card.value}
                </div>
                <p className="text-[11px] sm:text-xs text-gray-500 leading-snug">{card.caption}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* =====================================================================
          3. RECENT ORDERS TABLE (DESKTOP) + STACKED CARDS (MOBILE)
          ===================================================================== */}
      <section className="border-b border-line bg-surface-void">
        <div className="px-4 sm:px-6 lg:px-8 py-4 border-b border-line bg-surface-cell flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <ReceiptText className="h-4 w-4 text-accent-text shrink-0" />
            <h2 className="heading-section font-extrabold uppercase text-white">
              {lang === 'ru' ? 'Последние оформленные заказы' : 'Recent orders'}
            </h2>
            <span className="border border-line-strong bg-surface-void px-2 py-0.5 font-tech-mono text-[10px] text-gray-300 shrink-0 whitespace-nowrap">
              {ADMIN_RECENT_ORDERS.length} {lang === 'ru' ? 'шт.' : 'items'}
            </span>
          </div>

          <button
            type="button"
            onClick={() => onNavigateToOrders()}
            className="font-tech-mono text-[11px] uppercase tracking-wider text-accent-text hover:text-white inline-flex items-center gap-1 transition-colors whitespace-nowrap cursor-pointer"
          >
            <span>{lang === 'ru' ? 'Все заказы' : 'All orders'}</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Desktop & Tablet Table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full min-w-[680px] border-collapse text-left">
            <thead>
              <tr className="border-b border-line bg-surface-subtle font-tech-mono text-[10px] sm:text-[11px] uppercase tracking-wider text-gray-400">
                <th className="px-6 lg:px-8 py-3 font-medium">ID</th>
                <th className="px-4 py-3 font-medium">
                  {lang === 'ru' ? 'Товары' : 'Items'}
                </th>
                <th className="px-4 py-3 font-medium">
                  {lang === 'ru' ? 'Сумма' : 'Amount'}
                </th>
                <th className="px-4 py-3 font-medium">
                  {lang === 'ru' ? 'Статус' : 'Status'}
                </th>
                <th className="px-6 lg:px-8 py-3 font-medium text-right">
                  {lang === 'ru' ? 'Действия' : 'Actions'}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {ADMIN_RECENT_ORDERS.map((order) => {
                const statusMeta = getOrderStatusMeta(order.status, lang);
                return (
                  <tr
                    key={order.id}
                    className="hover:bg-surface-hover/60 transition-colors font-tech-mono text-xs"
                  >
                    <td className="px-6 lg:px-8 py-3.5 font-bold text-white whitespace-nowrap">
                      {order.orderCode}
                    </td>

                    <td className="px-4 py-3.5 text-gray-200 font-sans text-[13px]">
                      <span>{order.productName}</span>{' '}
                      <span className="text-gray-400">({order.tariffLabel})</span>
                    </td>

                    <td className="px-4 py-3.5 font-bold text-white whitespace-nowrap">
                      {formatAmountRub(order.amountRub)}
                    </td>

                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center gap-1.5 border px-2 py-0.5 text-[10px] uppercase tracking-wider ${statusMeta.badgeCls}`}
                      >
                        <span className={`h-1.5 w-1.5 ${statusMeta.dotCls}`} />
                        {statusMeta.label}
                      </span>
                    </td>

                    <td className="px-6 lg:px-8 py-3.5 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => setSelectedOrder(order)}
                        className="chamfer-dark px-3 py-1.5 font-tech-mono text-[11px] uppercase tracking-wider"
                      >
                        {lang === 'ru' ? 'Открыть' : 'Open'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Mobile Stacked Cards */}
        <div className="md:hidden divide-y divide-line">
          {ADMIN_RECENT_ORDERS.map((order) => {
            const statusMeta = getOrderStatusMeta(order.status, lang);
            return (
              <div key={order.id} className="p-4 space-y-2.5 bg-surface-void">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-tech-mono text-xs font-bold text-white">
                    {order.orderCode}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1.5 border px-2 py-0.5 font-tech-mono text-[10px] uppercase tracking-wider ${statusMeta.badgeCls}`}
                  >
                    <span className={`h-1.5 w-1.5 ${statusMeta.dotCls}`} />
                    {statusMeta.label}
                  </span>
                </div>

                <div className="text-xs text-gray-200">
                  <span>{order.productName}</span>{' '}
                  <span className="text-gray-400">({order.tariffLabel})</span>
                </div>

                <div className="flex items-center justify-between gap-3 pt-1">
                  <span className="font-tech-mono text-xs font-bold text-white">
                    {formatAmountRub(order.amountRub)}
                  </span>
                  <button
                    type="button"
                    onClick={() => setSelectedOrder(order)}
                    className="chamfer-dark px-3 py-1.5 font-tech-mono text-[10px] uppercase tracking-wider"
                  >
                    {lang === 'ru' ? 'Открыть' : 'Open'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* =====================================================================
          4. ORDER QUICK-VIEW MODAL
          ===================================================================== */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <button
            type="button"
            aria-label={lang === 'ru' ? 'Закрыть окно заказа' : 'Close order dialog'}
            onClick={() => setSelectedOrder(null)}
            className="fixed inset-0 bg-black/75 backdrop-blur-[2px]"
          />

          <div
            role="dialog"
            aria-modal="true"
            aria-label={selectedOrder.orderCode}
            className="relative z-10 w-full max-w-lg border border-line-strong bg-surface-solid shadow-2xl"
          >
            <div className="px-5 py-4 border-b border-line bg-surface-cell flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="font-tech-mono text-sm font-bold text-white truncate">
                  {selectedOrder.orderCode}
                </span>
                {(() => {
                  const statusMeta = getOrderStatusMeta(selectedOrder.status, lang);
                  return (
                    <span
                      className={`inline-flex items-center gap-1.5 border px-2 py-0.5 font-tech-mono text-[10px] uppercase shrink-0 ${statusMeta.badgeCls}`}
                    >
                      <span className={`h-1.5 w-1.5 ${statusMeta.dotCls}`} />
                      {statusMeta.label}
                    </span>
                  );
                })()}
              </div>

              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="h-8 w-8 border border-line-strong bg-surface-void text-gray-400 hover:border-accent hover:text-white flex items-center justify-center shrink-0 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="border border-line bg-surface-inset p-3 space-y-0.5">
                  <span className="font-tech-mono text-[10px] uppercase text-gray-500 block">
                    {lang === 'ru' ? 'Товар' : 'Product'}
                  </span>
                  <span className="font-brutal text-xs font-bold uppercase text-white block">
                    {selectedOrder.productName} ({selectedOrder.tariffLabel})
                  </span>
                </div>

                <div className="border border-line bg-surface-inset p-3 space-y-0.5">
                  <span className="font-tech-mono text-[10px] uppercase text-gray-500 block">
                    {lang === 'ru' ? 'Сумма' : 'Amount'}
                  </span>
                  <span className="font-tech-mono text-sm font-bold text-[#38B87C] block">
                    {formatAmountRub(selectedOrder.amountRub)}
                  </span>
                </div>

                <div className="border border-line bg-surface-inset p-3 space-y-0.5">
                  <span className="font-tech-mono text-[10px] uppercase text-gray-500 block">
                    {lang === 'ru' ? 'Клиент' : 'Customer'}
                  </span>
                  <span className="font-tech-mono text-xs text-gray-200 break-all block">
                    {selectedOrder.customerEmail}
                  </span>
                </div>

                <div className="border border-line bg-surface-inset p-3 space-y-0.5">
                  <span className="font-tech-mono text-[10px] uppercase text-gray-500 block">
                    {lang === 'ru' ? 'Платёжный шлюз' : 'Gateway'}
                  </span>
                  <span className="font-tech-mono text-xs text-gray-200 block">
                    {selectedOrder.gateway}
                  </span>
                </div>
              </div>

              {selectedOrder.licenseKey && (
                <div className="border border-line bg-surface-cell p-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <span className="font-tech-mono text-[10px] uppercase text-gray-500 block">
                      {lang === 'ru' ? 'Выданный ключ / активация' : 'Issued key / activation'}
                    </span>
                    <code className="font-tech-mono text-xs text-[#38B87C] block truncate mt-0.5">
                      {selectedOrder.licenseKey}
                    </code>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopy(selectedOrder.id, selectedOrder.licenseKey!)}
                    className="chamfer-dark px-2.5 py-1.5 font-tech-mono text-[10px] uppercase shrink-0"
                  >
                    {copiedKey === selectedOrder.id ? (
                      <>
                        <Check className="h-3 w-3 text-[#38B87C]" />
                        <span>OK</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3" />
                        <span>COPY</span>
                      </>
                    )}
                  </button>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-line">
                <span className="font-tech-mono text-[11px] text-gray-500">
                  {selectedOrder.createdAt} · {selectedOrder.deliveryType}
                </span>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      const code = selectedOrder.orderCode;
                      setSelectedOrder(null);
                      onNavigateToOrders(code);
                    }}
                    className="chamfer-orange px-4 py-2 font-tech-mono text-[11px] uppercase tracking-wider"
                  >
                    <span>{lang === 'ru' ? 'В раздел заказов' : 'Go to orders'}</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
