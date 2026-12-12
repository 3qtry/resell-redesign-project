import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  ChevronDown,
  Copy,
  Download,
  KeyRound,
  Package,
  Pencil,
  RefreshCw,
  RotateCcw,
  Search,
  X,
} from 'lucide-react';
import type {
  AdminFullOrderRow,
  AdminFullOrderStatus,
  AdminLang,
} from '../../types/admin';
import { ADMIN_INITIAL_FULL_ORDERS } from '../../data/adminData';

interface AdminOrdersTabProps {
  lang: AdminLang;
  initialSearchCode?: string | null;
}

type OrderFilter = 'all' | 'awaiting_payment' | 'paid' | 'completed' | 'delivery_error';

function getOrderStatusMeta(status: AdminFullOrderStatus, lang: AdminLang) {
  switch (status) {
    case 'completed':
      return {
        label: lang === 'ru' ? 'Выполнен' : 'Completed',
        badgeCls: 'border-[#1F573C] bg-[#0B1711] text-[#38B87C]',
        dotCls: 'bg-[#26A669]',
      };
    case 'paid':
      return {
        label: lang === 'ru' ? 'Оплачен' : 'Paid',
        badgeCls: 'border-accent/45 bg-accent/15 text-accent-text',
        dotCls: 'bg-accent',
      };
    case 'awaiting_payment':
      return {
        label: lang === 'ru' ? 'Ожидает оплаты' : 'Awaiting payment',
        badgeCls: 'border-[#735619] bg-[#1C160A] text-[#D8A848]',
        dotCls: 'bg-[#C9942E]',
      };
    case 'delivery_error':
      return {
        label: lang === 'ru' ? 'Ошибка выдачи' : 'Delivery error',
        badgeCls: 'border-[#5E2530] bg-[#1A0D10] text-[#E56B7A]',
        dotCls: 'bg-[#C44555]',
      };
    case 'refunded':
      return {
        label: lang === 'ru' ? 'Возврат' : 'Refunded',
        badgeCls: 'border-[#5E2530] bg-[#1A0D10] text-[#E56B7A]',
        dotCls: 'bg-[#C44555]',
      };
    case 'cancelled':
    default:
      return {
        label: lang === 'ru' ? 'Отменён' : 'Cancelled',
        badgeCls: 'border-line-strong bg-surface-cell text-gray-400',
        dotCls: 'bg-gray-500',
      };
  }
}

export const AdminOrdersTab: React.FC<AdminOrdersTabProps> = ({
  lang,
  initialSearchCode,
}) => {
  const [orders, setOrders] = useState<AdminFullOrderRow[]>(ADMIN_INITIAL_FULL_ORDERS);
  const [filter, setFilter] = useState<OrderFilter>('all');
  const [searchInput, setSearchInput] = useState<string>(initialSearchCode ?? '');
  const [searchQuery, setSearchQuery] = useState<string>(initialSearchCode ?? '');
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Manual key modal state
  const [manualTargetId, setManualTargetId] = useState<string | null>(null);
  const [manualKeyText, setManualKeyText] = useState<string>('');

  useEffect(() => {
    if (initialSearchCode) {
      setSearchInput(initialSearchCode);
      setSearchQuery(initialSearchCode);
    }
  }, [initialSearchCode]);

  const manualTarget = useMemo(
    () => orders.find((o) => o.id === manualTargetId) ?? null,
    [orders, manualTargetId]
  );

  useEffect(() => {
    if (!manualTargetId) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setManualTargetId(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [manualTargetId]);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => setToastMsg(null), 2600);
  };

  const counts = useMemo(() => {
    const awaiting = orders.filter((o) => o.status === 'awaiting_payment').length;
    const paid = orders.filter((o) => o.status === 'paid' || o.status === 'completed').length;
    const completed = orders.filter((o) => o.status === 'completed').length;
    const errors = orders.filter((o) => o.status === 'delivery_error').length;
    return {
      all: orders.length,
      awaiting,
      paid,
      completed,
      errors,
    };
  }, [orders]);

  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return orders.filter((ord) => {
      if (filter === 'awaiting_payment' && ord.status !== 'awaiting_payment') return false;
      if (filter === 'paid' && ord.status !== 'paid' && ord.status !== 'completed') return false;
      if (filter === 'completed' && ord.status !== 'completed') return false;
      if (filter === 'delivery_error' && ord.status !== 'delivery_error') return false;
      if (!q) return true;
      return (
        ord.orderCode.toLowerCase().includes(q) ||
        ord.buyerId.toLowerCase().includes(q) ||
        ord.buyerHandle.toLowerCase().includes(q) ||
        ord.productTitle.toLowerCase().includes(q) ||
        (ord.forumNick?.toLowerCase().includes(q) ?? false) ||
        (ord.deliveryText?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [orders, filter, searchQuery]);

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleCopy = (id: string, value: string) => {
    void navigator.clipboard.writeText(value);
    setCopiedId(id);
    window.setTimeout(() => setCopiedId(null), 1500);
  };

  // Button 1: Retry auto-delivery
  const handleRetryAutoDelivery = (order: AdminFullOrderRow) => {
    const generatedKey = `AUTO-${Math.random().toString(36).slice(2, 6).toUpperCase()}-${Math.random()
      .toString(36)
      .slice(2, 6)
      .toUpperCase()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
    setOrders((prev) =>
      prev.map((o) =>
        o.id === order.id
          ? {
              ...o,
              status: 'completed',
              deliveryText: generatedKey,
              deliveryIsLog: false,
            }
          : o
      )
    );
    showToast(
      lang === 'ru'
        ? `Автовыдача по ${order.orderCode} выполнена: ${generatedKey}`
        : `Auto-delivery completed for ${order.orderCode}: ${generatedKey}`
    );
  };

  // Button 2: Open manual key modal
  const openManualModal = (order: AdminFullOrderRow) => {
    setManualTargetId(order.id);
    setManualKeyText(order.deliveryText ?? '');
  };

  const handleConfirmManualKey = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualTarget || !manualKeyText.trim()) return;
    const keyVal = manualKeyText.trim();
    setOrders((prev) =>
      prev.map((o) =>
        o.id === manualTarget.id
          ? {
              ...o,
              status: 'completed',
              deliveryText: keyVal,
              deliveryIsLog: keyVal.length > 48,
            }
          : o
      )
    );
    showToast(
      lang === 'ru'
        ? `Ключ выдан вручную по заказу ${manualTarget.orderCode}`
        : `Manual key issued for ${manualTarget.orderCode}`
    );
    setManualTargetId(null);
  };

  // Button 3: Refund order
  const handleRefundOrder = (order: AdminFullOrderRow) => {
    setOrders((prev) =>
      prev.map((o) =>
        o.id === order.id
          ? {
              ...o,
              status: 'refunded',
              deliveryText:
                lang === 'ru'
                  ? `Оформлен возврат средств (${order.amountRub.toFixed(2)} RUB)`
                  : `Refund processed (${order.amountRub.toFixed(2)} RUB)`,
              deliveryIsLog: true,
            }
          : o
      )
    );
    showToast(
      lang === 'ru'
        ? `Возврат оформлен для ${order.orderCode}`
        : `Refund issued for ${order.orderCode}`
    );
  };

  const handleExportCsv = () => {
    const header = 'Order,BuyerID,Handle,Product,AmountRUB,Status,Delivery\n';
    const body = filteredOrders
      .map(
        (o) =>
          `"${o.orderCode}","${o.buyerId}","${o.buyerHandle}","${o.productTitle}",${o.amountRub.toFixed(
            2
          )},"${o.status}","${(o.deliveryText ?? '').replace(/"/g, '""')}"`
      )
      .join('\n');
    const blob = new Blob([header + body], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'fayzer-orders-export.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  const filterTabs: Array<{ id: OrderFilter; label: string; count: number }> = [
    { id: 'all', label: lang === 'ru' ? 'Все' : 'All', count: counts.all },
    {
      id: 'awaiting_payment',
      label: lang === 'ru' ? 'Ожидают оплаты' : 'Awaiting',
      count: counts.awaiting,
    },
    { id: 'paid', label: lang === 'ru' ? 'Оплачены' : 'Paid', count: counts.paid },
    {
      id: 'completed',
      label: lang === 'ru' ? 'Завершены' : 'Completed',
      count: counts.completed,
    },
    {
      id: 'delivery_error',
      label: lang === 'ru' ? 'Ошибки выдачи' : 'Errors',
      count: counts.errors,
    },
  ];

  return (
    <div className="w-full">
      {/* =====================================================================
          1. HEADER WITH CSV EXPORT
          ===================================================================== */}
      <section className="px-4 sm:px-6 lg:px-8 py-4 sm:py-5 border-b border-line bg-surface-cell flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <Package className="h-4 w-4 text-accent-text shrink-0" />
          <h1 className="heading-page font-extrabold uppercase text-white">
            {lang === 'ru' ? 'Управление заказами' : 'Orders management'}
          </h1>
        </div>

        <button
          type="button"
          onClick={handleExportCsv}
          className="chamfer-dark px-3.5 py-2 font-tech-mono text-[11px] uppercase tracking-wider whitespace-nowrap shrink-0"
        >
          <Download className="h-3.5 w-3.5 text-accent-text shrink-0" />
          <span>{lang === 'ru' ? 'Экспорт в CSV' : 'Export CSV'}</span>
        </button>
      </section>

      {/* =====================================================================
          2. FILTER TABS & SEARCH BAR
          ===================================================================== */}
      <section className="p-4 sm:px-6 lg:px-8 border-b border-line bg-surface-subtle space-y-3">
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center border border-line bg-surface-void divide-x divide-line">
            {filterTabs.map((tab) => {
              const active = filter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilter(tab.id)}
                  className={`px-3 py-2 font-tech-mono text-[11px] uppercase tracking-wider transition-colors whitespace-nowrap cursor-pointer ${
                    active
                      ? 'bg-accent text-white font-bold'
                      : 'text-gray-400 hover:bg-surface-hover hover:text-white'
                  }`}
                >
                  {tab.label} ({tab.count})
                </button>
              );
            })}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              setSearchQuery(searchInput);
            }}
            className="flex items-stretch gap-2 w-full xl:w-auto xl:min-w-[360px]"
          >
            <div className="relative flex-1 min-w-0">
              <Search className="h-3.5 w-3.5 text-gray-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => {
                  setSearchInput(e.target.value);
                  setSearchQuery(e.target.value);
                }}
                placeholder={
                  lang === 'ru'
                    ? 'Поиск по номеру, товару, ключу, юзернейму...'
                    : 'Search by order ID, product, key, username...'
                }
                className="w-full h-9 border border-line bg-surface-void pl-9 pr-3 font-tech-mono text-xs text-white placeholder-gray-500 focus:outline-none focus:border-accent"
              />
            </div>
            <button
              type="submit"
              className="chamfer-dark px-4 h-9 font-tech-mono text-[11px] uppercase tracking-wider whitespace-nowrap shrink-0"
            >
              {lang === 'ru' ? 'Найти' : 'Find'}
            </button>
          </form>
        </div>

        {toastMsg && (
          <div className="border border-[#1F573C] bg-[#0B1711] px-3.5 py-2.5 font-tech-mono text-xs text-[#38B87C] flex items-center gap-2">
            <Check className="h-4 w-4 shrink-0" />
            <span>{toastMsg}</span>
          </div>
        )}
      </section>

      {/* =====================================================================
          3. ORDERS LIST (DISTINCT BORDERED CARDS + NESTED "ВЫДАЧА / КЛЮЧ" BAR)
          ===================================================================== */}
      <section className="border-b border-line bg-surface-void">
        {/* Desktop Header Columns (aligned with card inner padding) */}
        <div className="hidden lg:block px-6 lg:px-8 border-b border-line bg-surface-subtle">
          <div className="grid grid-cols-[140px_145px_minmax(200px,1.5fr)_110px_150px_135px] items-center gap-4 px-5 py-3 font-tech-mono text-[10px] sm:text-[11px] uppercase tracking-wider text-gray-400">
            <span>{lang === 'ru' ? 'Номер' : 'Order ID'}</span>
            <span>{lang === 'ru' ? 'Покупатель' : 'Buyer'}</span>
            <span>{lang === 'ru' ? 'Товары' : 'Items'}</span>
            <span>{lang === 'ru' ? 'Сумма' : 'Amount'}</span>
            <span>{lang === 'ru' ? 'Статус' : 'Status'}</span>
            <span className="text-right">{lang === 'ru' ? 'Действие' : 'Action'}</span>
          </div>
        </div>

        {filteredOrders.length === 0 ? (
          <div className="px-6 py-12 text-center font-tech-mono text-xs text-gray-500">
            {lang === 'ru' ? 'Заказов не найдено' : 'No orders found'}
          </div>
        ) : (
          <div className="p-4 sm:px-6 lg:px-8 py-4 space-y-2.5">
            {filteredOrders.map((order) => {
              const statusMeta = getOrderStatusMeta(order.status, lang);
              const isExpanded = Boolean(expandedIds[order.id]);
              const isActionable =
                order.status === 'awaiting_payment' ||
                order.status === 'paid' ||
                order.status === 'delivery_error';

              return (
                <article
                  key={order.id}
                  className="border border-line bg-surface-cell hover:border-line-strong transition-colors"
                >
                  {/* Primary Row — Desktop */}
                  <div className="hidden lg:grid lg:grid-cols-[140px_145px_minmax(200px,1.5fr)_110px_150px_135px] items-center gap-4 px-5 py-3.5 font-tech-mono text-xs">
                    <div className="min-w-0">
                      <div className="font-bold text-accent-text truncate">{order.orderCode}</div>
                      <div className="text-[10px] text-gray-500">{order.createdAt}</div>
                    </div>

                    <div className="min-w-0">
                      <div className="text-white truncate">{order.buyerId}</div>
                      <div className="text-[10px] text-gray-500 truncate">{order.buyerHandle}</div>
                    </div>

                    <div className="min-w-0 space-y-0.5">
                      <div className="font-sans text-[13px] font-semibold text-white truncate">
                        {order.productTitle}
                      </div>
                      {order.forumNick && (
                        <div className="flex flex-wrap items-center gap-x-2 text-[10px]">
                          <span className="text-[#6CB2D4]">
                            {lang === 'ru' ? 'Ник' : 'Nick'}: {order.forumNick}
                          </span>
                          {order.subscriptionUntil && (
                            <span className="text-[#38B87C]">
                              {lang === 'ru' ? 'Подписка до' : 'Until'}: {order.subscriptionUntil}
                            </span>
                          )}
                        </div>
                      )}
                    </div>

                    <div className="font-bold text-white whitespace-nowrap">
                      {order.amountRub.toFixed(2)} RUB
                    </div>

                    <div className="whitespace-nowrap">
                      <span
                        className={`inline-flex items-center gap-1.5 border px-2 py-0.5 text-[10px] uppercase tracking-wider ${statusMeta.badgeCls}`}
                      >
                        <span className={`h-1.5 w-1.5 ${statusMeta.dotCls}`} />
                        {statusMeta.label}
                      </span>
                    </div>

                    <div className="flex items-center justify-end gap-1.5 whitespace-nowrap">
                      {order.status === 'completed' ? (
                        <span className="text-[11px] font-semibold text-[#38B87C]">
                          {lang === 'ru' ? 'Завершён' : 'Done'}
                        </span>
                      ) : isActionable ? (
                        <>
                          <button
                            type="button"
                            onClick={() => handleRetryAutoDelivery(order)}
                            title={
                              lang === 'ru' ? 'Повторить автовыдачу' : 'Retry auto-delivery'
                            }
                            aria-label={
                              lang === 'ru' ? 'Повторить автовыдачу' : 'Retry auto-delivery'
                            }
                            className="h-8 w-8 border border-accent bg-accent hover:bg-accent-hover text-white flex items-center justify-center transition-colors cursor-pointer"
                          >
                            <RefreshCw className="h-3.5 w-3.5" />
                          </button>

                          <button
                            type="button"
                            onClick={() => openManualModal(order)}
                            title={
                              lang === 'ru' ? 'Вручную ввести ключ' : 'Enter key manually'
                            }
                            aria-label={
                              lang === 'ru' ? 'Вручную ввести ключ' : 'Enter key manually'
                            }
                            className="h-8 w-8 border border-line-strong bg-surface-void hover:border-accent text-gray-200 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>

                          <button
                            type="button"
                            onClick={() => handleRefundOrder(order)}
                            title={lang === 'ru' ? 'Возврат' : 'Refund'}
                            aria-label={lang === 'ru' ? 'Возврат' : 'Refund'}
                            className="h-8 w-8 border border-[#5E2530] bg-[#1A0D10] hover:border-[#C44555] text-[#E56B7A] flex items-center justify-center transition-colors cursor-pointer"
                          >
                            <RotateCcw className="h-3.5 w-3.5" />
                          </button>
                        </>
                      ) : (
                        <span className="text-gray-600">—</span>
                      )}
                    </div>
                  </div>

                  {/* Primary Row — Mobile / Tablet */}
                  <div className="lg:hidden px-4 pt-3.5 pb-2.5 space-y-2.5 font-tech-mono text-xs">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="font-bold text-accent-text">{order.orderCode}</div>
                        <div className="text-[10px] text-gray-500">
                          {order.buyerId} · {order.buyerHandle}
                        </div>
                      </div>
                      <span
                        className={`inline-flex items-center gap-1.5 border px-2 py-0.5 text-[10px] uppercase shrink-0 ${statusMeta.badgeCls}`}
                      >
                        <span className={`h-1.5 w-1.5 ${statusMeta.dotCls}`} />
                        {statusMeta.label}
                      </span>
                    </div>

                    <div className="font-sans text-sm font-semibold text-white">
                      {order.productTitle}
                    </div>
                    {order.forumNick && (
                      <div className="text-[11px] text-[#6CB2D4]">
                        {lang === 'ru' ? 'Ник' : 'Nick'}: {order.forumNick}
                        {order.subscriptionUntil ? ` · до ${order.subscriptionUntil}` : ''}
                      </div>
                    )}

                    <div className="flex items-center justify-between gap-2 pt-1">
                      <span className="font-bold text-white">
                        {order.amountRub.toFixed(2)} RUB
                      </span>

                      <div className="flex items-center gap-1.5">
                        {order.status === 'completed' ? (
                          <span className="text-[11px] font-semibold text-[#38B87C]">
                            {lang === 'ru' ? 'Завершён' : 'Done'}
                          </span>
                        ) : isActionable ? (
                          <>
                            <button
                              type="button"
                              onClick={() => handleRetryAutoDelivery(order)}
                              title={
                                lang === 'ru' ? 'Повторить автовыдачу' : 'Retry auto-delivery'
                              }
                              className="h-8 w-8 border border-accent bg-accent text-white flex items-center justify-center cursor-pointer"
                            >
                              <RefreshCw className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => openManualModal(order)}
                              title={
                                lang === 'ru' ? 'Вручную ввести ключ' : 'Enter key manually'
                              }
                              className="h-8 w-8 border border-line-strong bg-surface-void text-gray-200 flex items-center justify-center cursor-pointer"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleRefundOrder(order)}
                              title={lang === 'ru' ? 'Возврат' : 'Refund'}
                              className="h-8 w-8 border border-[#5E2530] bg-[#1A0D10] text-[#E56B7A] flex items-center justify-center cursor-pointer"
                            >
                              <RotateCcw className="h-3.5 w-3.5" />
                            </button>
                          </>
                        ) : null}
                      </div>
                    </div>
                  </div>

                  {/* Nested Inset Delivery / Key Bar (clearly grouped inside its parent order card) */}
                  <div className="px-4 lg:px-5 pb-3">
                    <div className="border border-white/[0.06] bg-surface-inset px-3 py-2 flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3">
                      {order.deliveryText ? (
                        <>
                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              type="button"
                              onClick={() => toggleExpand(order.id)}
                              aria-expanded={isExpanded}
                              className={`inline-flex items-center gap-1.5 border px-2.5 py-1 font-tech-mono text-[10px] uppercase tracking-wider transition-colors whitespace-nowrap cursor-pointer ${
                                isExpanded
                                  ? 'border-accent bg-accent/15 text-white'
                                  : 'border-line bg-surface-cell text-gray-300 hover:border-accent hover:text-white'
                              }`}
                            >
                              <KeyRound className="h-3 w-3 text-accent-text shrink-0" />
                              <span>
                                {isExpanded
                                  ? lang === 'ru'
                                    ? 'Скрыть выдачу'
                                    : 'Hide delivery'
                                  : lang === 'ru'
                                    ? 'Выдача / ключ'
                                    : 'Delivery / key'}
                              </span>
                              <ChevronDown
                                className={`h-3 w-3 transition-transform duration-150 ${
                                  isExpanded ? 'rotate-180 text-accent-text' : 'text-gray-400'
                                }`}
                              />
                            </button>

                            <button
                              type="button"
                              onClick={() => handleCopy(order.id, order.deliveryText!)}
                              title={lang === 'ru' ? 'Копировать' : 'Copy'}
                              className="h-6 px-2 border border-line bg-surface-cell hover:border-accent font-tech-mono text-[10px] uppercase text-gray-300 hover:text-white inline-flex items-center gap-1 transition-colors cursor-pointer"
                            >
                              {copiedId === order.id ? (
                                <>
                                  <Check className="h-3 w-3 text-[#38B87C]" />
                                  <span>OK</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="h-3 w-3" />
                                  <span className="hidden sm:inline">COPY</span>
                                </>
                              )}
                            </button>
                          </div>

                          <code
                            className={`min-w-0 flex-1 font-tech-mono text-[11px] truncate ${
                              order.deliveryIsLog ? 'text-gray-300' : 'text-[#6CB2D4]'
                            }`}
                          >
                            {order.deliveryText}
                          </code>
                        </>
                      ) : (
                        <div className="flex items-center gap-2 font-tech-mono text-[10px] uppercase tracking-wider text-gray-500">
                          <KeyRound className="h-3 w-3 text-gray-600 shrink-0" />
                          <span>
                            {lang === 'ru'
                              ? 'Выдача / ключ: не выполнялась'
                              : 'Delivery / key: none'}
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Expanded Full Delivery / API Log Panel */}
                    {isExpanded && order.deliveryText && (
                      <div className="mt-2 border border-white/[0.06] bg-surface-void p-3.5 space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-tech-mono text-[10px] uppercase tracking-wider text-accent-text">
                            {order.deliveryIsLog
                              ? lang === 'ru'
                                ? 'Лог автовыдачи / API-ответ'
                                : 'Auto-delivery / API log'
                              : lang === 'ru'
                                ? 'Выданный лицензионный ключ'
                                : 'Issued license key'}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleCopy(order.id, order.deliveryText!)}
                            className="font-tech-mono text-[10px] uppercase text-gray-400 hover:text-white inline-flex items-center gap-1 cursor-pointer"
                          >
                            {copiedId === order.id ? (
                              <>
                                <Check className="h-3 w-3 text-[#38B87C]" />
                                <span>COPIED</span>
                              </>
                            ) : (
                              <>
                                <Copy className="h-3 w-3" />
                                <span>COPY</span>
                              </>
                            )}
                          </button>
                        </div>
                        <p
                          className={`font-tech-mono text-xs leading-relaxed break-words ${
                            order.deliveryIsLog ? 'text-gray-200' : 'text-[#38B87C]'
                          }`}
                        >
                          {order.deliveryText}
                        </p>
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* =====================================================================
          4. MODAL: MANUAL KEY ENTRY (#FZ-...)
          ===================================================================== */}
      {manualTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <button
            type="button"
            aria-label={lang === 'ru' ? 'Закрыть' : 'Close'}
            onClick={() => setManualTargetId(null)}
            className="fixed inset-0 bg-black/75 backdrop-blur-[2px]"
          />

          <div
            role="dialog"
            aria-modal="true"
            className="relative z-10 w-full max-w-lg border border-line-strong bg-surface-solid shadow-2xl"
          >
            <div className="px-5 py-4 border-b border-line bg-surface-cell flex items-center justify-between gap-3">
              <h2 className="font-brutal text-sm sm:text-base font-extrabold uppercase text-white">
                {lang === 'ru'
                  ? `Ввести ключ вручную ${manualTarget.orderCode}`
                  : `Manual key entry ${manualTarget.orderCode}`}
              </h2>
              <button
                type="button"
                onClick={() => setManualTargetId(null)}
                className="h-8 w-8 border border-line-strong bg-surface-void text-gray-400 hover:border-accent hover:text-white flex items-center justify-center cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleConfirmManualKey} className="p-5 space-y-4 bg-surface-void">
              <p className="text-xs text-gray-400 leading-relaxed">
                {lang === 'ru'
                  ? 'Введите ключ активации или ссылку на выдачу. Пользователь моментально получит результат в Telegram и на сайте.'
                  : 'Enter an activation key or delivery link. The buyer will receive it immediately in Telegram and on the website.'}
              </p>

              <div className="space-y-1.5">
                <label
                  htmlFor="manual-key-textarea"
                  className="font-tech-mono text-[11px] uppercase tracking-wider text-gray-400 block"
                >
                  {lang === 'ru' ? 'Ключ / Лицензия / Ссылка:' : 'Key / License / Link:'}
                </label>
                <textarea
                  id="manual-key-textarea"
                  rows={4}
                  required
                  value={manualKeyText}
                  onChange={(e) => setManualKeyText(e.target.value)}
                  placeholder="EXAMPLE-1111-2222-3333"
                  className="w-full border border-line bg-surface-cell px-3.5 py-2.5 font-tech-mono text-xs sm:text-sm text-white placeholder-gray-600 focus:outline-none focus:border-accent resize-y"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-line">
                <button
                  type="button"
                  onClick={() => setManualTargetId(null)}
                  className="chamfer-dark px-4 py-2 font-tech-mono text-xs uppercase tracking-wider"
                >
                  {lang === 'ru' ? 'Отмена' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  className="chamfer-orange px-5 py-2 font-tech-mono text-xs uppercase tracking-wider"
                >
                  {lang === 'ru' ? 'Выдать клиенту' : 'Issue to buyer'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
