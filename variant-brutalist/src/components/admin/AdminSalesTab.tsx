import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Check,
  ChevronDown,
  Copy,
  KeyRound,
  Layers,
  Package,
  Search,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import type { AdminLang } from '../../types/admin';
import {
  ADMIN_INITIAL_FULL_ORDERS,
  ADMIN_SALES_CATEGORIES,
} from '../../data/adminData';

interface AdminSalesTabProps {
  lang: AdminLang;
  onNavigateToOrders: (orderCode?: string) => void;
}

type SalesPeriod = 'all' | '30d' | '7d' | 'today';

const PERIOD_MULTIPLIER: Record<SalesPeriod, { rev: number; ord: number }> = {
  all: { rev: 1, ord: 1 },
  '30d': { rev: 1, ord: 1 },
  '7d': { rev: 0.313, ord: 0.31 },
  today: { rev: 0.1044, ord: 0.08 },
};

export const AdminSalesTab: React.FC<AdminSalesTabProps> = ({
  lang,
  onNavigateToOrders,
}) => {
  const [period, setPeriod] = useState<SalesPeriod>('all');
  const [searchInput, setSearchInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const periodFactor = PERIOD_MULTIPLIER[period];

  const categories = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return ADMIN_SALES_CATEGORIES.map((cat) => {
      const revenueRub =
        period === 'all' || period === '30d'
          ? cat.revenueRub
          : Math.round(cat.revenueRub * periodFactor.rev);
      const ordersCount =
        period === 'all' || period === '30d'
          ? cat.ordersCount
          : Math.max(cat.ordersCount > 0 ? 1 : 0, Math.round(cat.ordersCount * periodFactor.ord));
      const netProfitRub =
        period === 'all' || period === '30d'
          ? cat.netProfitRub
          : Number((revenueRub * 0.9929).toFixed(2));
      return {
        ...cat,
        revenueRub,
        ordersCount,
        unitsSold: ordersCount,
        netProfitRub,
      };
    }).filter((cat) => {
      if (!q) return true;
      return cat.name.toLowerCase().includes(q) || cat.slug.toLowerCase().includes(q);
    });
  }, [period, periodFactor, searchQuery]);

  const totals = useMemo(() => {
    const revenue = categories.reduce((s, c) => s + c.revenueRub, 0);
    const orders = categories.reduce((s, c) => s + c.ordersCount, 0);
    const units = categories.reduce((s, c) => s + c.unitsSold, 0);
    return { revenue, orders, units, activeCats: ADMIN_SALES_CATEGORIES.length };
  }, [categories]);

  const paidOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return ADMIN_INITIAL_FULL_ORDERS.filter((o) => o.status === 'completed').filter((o) => {
      if (!q) return true;
      return (
        o.orderCode.toLowerCase().includes(q) ||
        o.productTitle.toLowerCase().includes(q) ||
        o.buyerHandle.toLowerCase().includes(q) ||
        o.buyerId.toLowerCase().includes(q)
      );
    });
  }, [searchQuery]);

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleCopy = (id: string, val: string) => {
    void navigator.clipboard.writeText(val);
    setCopiedId(id);
    window.setTimeout(() => setCopiedId(null), 1500);
  };

  const periodTabs: Array<{ id: SalesPeriod; label: string }> = [
    { id: 'all', label: lang === 'ru' ? 'Всё время' : 'All time' },
    { id: '30d', label: lang === 'ru' ? '30 дней' : '30 days' },
    { id: '7d', label: lang === 'ru' ? '7 дней' : '7 days' },
    { id: 'today', label: lang === 'ru' ? 'Сегодня' : 'Today' },
  ];

  return (
    <div className="w-full">
      {/* =====================================================================
          1. HEADER
          ===================================================================== */}
      <section className="px-4 sm:px-6 lg:px-8 py-4 sm:py-5 border-b border-line bg-surface-cell flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <TrendingUp className="h-4 w-4 text-accent-text shrink-0" />
          <h1 className="heading-page font-extrabold uppercase text-white">
            {lang === 'ru' ? 'Статистика продаж по категориям' : 'Category sales analytics'}
          </h1>
        </div>

        <span className="border border-accent/40 bg-accent/10 px-3 py-1 font-tech-mono text-[10px] sm:text-[11px] uppercase tracking-wider text-accent-text self-start lg:self-auto whitespace-nowrap">
          {lang === 'ru' ? 'Персональная выборка менеджера' : 'Personal manager scope'}
        </span>
      </section>

      {/* =====================================================================
          2. PERIOD FILTER + SEARCH + 4 KPI CARDS
          ===================================================================== */}
      <section className="p-4 sm:p-6 lg:p-8 border-b border-line bg-surface-void space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="inline-flex flex-wrap border border-line bg-surface-cell divide-x divide-line self-start">
            {periodTabs.map((tab) => {
              const active = period === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setPeriod(tab.id)}
                  className={`px-3.5 py-2 font-tech-mono text-[11px] uppercase tracking-wider transition-colors whitespace-nowrap cursor-pointer ${
                    active
                      ? 'bg-accent text-white font-bold'
                      : 'text-gray-400 hover:bg-surface-hover hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              setSearchQuery(searchInput);
            }}
            className="flex items-stretch gap-2 w-full lg:w-auto lg:min-w-[320px]"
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
                    ? 'Поиск по категориям, товарам...'
                    : 'Search categories, products...'
                }
                className="w-full h-9 border border-line bg-surface-cell pl-9 pr-3 font-tech-mono text-xs text-white placeholder-gray-500 focus:outline-none focus:border-accent"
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

        {/* 4 KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
          <div className="relative border border-line bg-surface-cell p-4 sm:p-5 space-y-2 overflow-hidden">
            <span aria-hidden="true" className="absolute top-0 left-0 right-0 h-[2px] bg-[#26A669]" />
            <div className="flex items-center justify-between gap-2">
              <span className="font-tech-mono text-[10px] sm:text-[11px] uppercase tracking-wider text-gray-400">
                {lang === 'ru' ? 'Суммарная выручка' : 'Total revenue'}
              </span>
              <Wallet className="h-4 w-4 text-[#38B87C]" />
            </div>
            <div className="font-tech-mono text-xl sm:text-2xl font-bold text-[#38B87C]">
              {totals.revenue.toFixed(2)} RUB
            </div>
            <p className="text-[11px] sm:text-xs text-gray-500">
              {lang === 'ru' ? 'По успешным заказам' : 'From completed orders'}
            </p>
          </div>

          <div className="relative border border-line bg-surface-cell p-4 sm:p-5 space-y-2 overflow-hidden">
            <span aria-hidden="true" className="absolute top-0 left-0 right-0 h-[2px] bg-accent" />
            <div className="flex items-center justify-between gap-2">
              <span className="font-tech-mono text-[10px] sm:text-[11px] uppercase tracking-wider text-gray-400">
                {lang === 'ru' ? 'Всего заказов' : 'Total orders'}
              </span>
              <Package className="h-4 w-4 text-accent-text" />
            </div>
            <div className="font-tech-mono text-xl sm:text-2xl font-bold text-accent-text">
              {totals.orders}
            </div>
            <p className="text-[11px] sm:text-xs text-gray-500">
              {lang === 'ru' ? 'Оплаченных чеков' : 'Paid receipts'}
            </p>
          </div>

          <div className="relative border border-line bg-surface-cell p-4 sm:p-5 space-y-2 overflow-hidden">
            <span aria-hidden="true" className="absolute top-0 left-0 right-0 h-[2px] bg-[#4E95B8]" />
            <div className="flex items-center justify-between gap-2">
              <span className="font-tech-mono text-[10px] sm:text-[11px] uppercase tracking-wider text-gray-400">
                {lang === 'ru' ? 'Выдано лицензий/ключей' : 'Licenses issued'}
              </span>
              <KeyRound className="h-4 w-4 text-[#6CB2D4]" />
            </div>
            <div className="font-tech-mono text-xl sm:text-2xl font-bold text-[#6CB2D4]">
              {totals.units}
            </div>
            <p className="text-[11px] sm:text-xs text-gray-500">
              {lang === 'ru' ? 'Штучных позиций' : 'Individual items'}
            </p>
          </div>

          <div className="relative border border-line bg-surface-cell p-4 sm:p-5 space-y-2 overflow-hidden">
            <span aria-hidden="true" className="absolute top-0 left-0 right-0 h-[2px] bg-[#C9942E]" />
            <div className="flex items-center justify-between gap-2">
              <span className="font-tech-mono text-[10px] sm:text-[11px] uppercase tracking-wider text-gray-400">
                {lang === 'ru' ? 'Активных категорий' : 'Active categories'}
              </span>
              <Layers className="h-4 w-4 text-[#D8A848]" />
            </div>
            <div className="font-tech-mono text-xl sm:text-2xl font-bold text-[#D8A848]">
              {totals.activeCats}
            </div>
            <p className="text-[11px] sm:text-xs text-gray-500">
              {lang === 'ru' ? 'С продажами в каталоге' : 'Tracked in catalog'}
            </p>
          </div>
        </div>
      </section>

      {/* =====================================================================
          3. CATEGORY BREAKDOWN TABLE
          ===================================================================== */}
      <section className="border-b border-line bg-surface-void">
        <div className="px-4 sm:px-6 lg:px-8 py-4 border-b border-line bg-surface-cell">
          <h2 className="heading-section font-extrabold uppercase text-white">
            {lang === 'ru' ? 'Детализация по категориям' : 'Category breakdown'}
          </h2>
        </div>

        <div className="hidden md:block overflow-x-auto">
          <table className="w-full min-w-[700px] border-collapse text-left">
            <thead>
              <tr className="border-b border-line bg-surface-subtle font-tech-mono text-[10px] sm:text-[11px] uppercase tracking-wider text-gray-400">
                <th className="px-6 lg:px-8 py-3 font-medium">
                  {lang === 'ru' ? 'Категория' : 'Category'}
                </th>
                <th className="px-4 py-3 font-medium">
                  {lang === 'ru' ? 'Выручка' : 'Revenue'}
                </th>
                <th className="px-4 py-3 font-medium">
                  {lang === 'ru' ? 'Доля в продажах' : 'Sales share'}
                </th>
                <th className="px-4 py-3 font-medium">
                  {lang === 'ru' ? 'Заказов' : 'Orders'}
                </th>
                <th className="px-4 py-3 font-medium">
                  {lang === 'ru' ? 'Продано единиц' : 'Units sold'}
                </th>
                <th className="px-6 lg:px-8 py-3 font-medium text-right">
                  {lang === 'ru' ? 'Чистая прибыль' : 'Net profit'}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {categories.map((cat) => (
                <tr
                  key={cat.slug}
                  className="hover:bg-surface-hover/50 transition-colors font-tech-mono text-xs"
                >
                  <td className="px-6 lg:px-8 py-3.5">
                    <div className="font-brutal text-xs sm:text-sm font-bold uppercase text-white">
                      {cat.name}
                    </div>
                    <div className="text-[10px] text-gray-500">slug: {cat.slug}</div>
                  </td>
                  <td className="px-4 py-3.5 font-bold text-[#38B87C] whitespace-nowrap">
                    {cat.revenueRub.toFixed(2)} RUB
                  </td>
                  <td className="px-4 py-3.5 whitespace-nowrap">
                    <div className="flex items-center gap-2.5">
                      <div className="w-24 h-1.5 bg-surface-cell border border-line overflow-hidden">
                        <div
                          className="h-full bg-accent"
                          style={{ width: `${cat.sharePct}%` }}
                        />
                      </div>
                      <span className="text-gray-300">{cat.sharePct.toFixed(1)}%</span>
                    </div>
                  </td>
                  <td className="px-4 py-3.5 font-bold text-white whitespace-nowrap">
                    {cat.ordersCount}
                  </td>
                  <td className="px-4 py-3.5 text-accent-text whitespace-nowrap">
                    {cat.unitsSold}
                  </td>
                  <td className="px-6 lg:px-8 py-3.5 text-right font-bold text-accent-text whitespace-nowrap">
                    {cat.netProfitRub.toFixed(2)} RUB
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile Category Cards */}
        <div className="md:hidden divide-y divide-line">
          {categories.map((cat) => (
            <div key={cat.slug} className="p-4 space-y-2.5 font-tech-mono text-xs">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <div className="font-brutal text-sm font-bold uppercase text-white">
                    {cat.name}
                  </div>
                  <div className="text-[10px] text-gray-500">slug: {cat.slug}</div>
                </div>
                <span className="font-bold text-[#38B87C]">
                  {cat.revenueRub.toFixed(2)} RUB
                </span>
              </div>
              <div className="flex items-center gap-2">
                <div className="flex-1 h-1.5 bg-surface-cell border border-line overflow-hidden">
                  <div className="h-full bg-accent" style={{ width: `${cat.sharePct}%` }} />
                </div>
                <span className="text-[10px] text-gray-400">{cat.sharePct.toFixed(1)}%</span>
              </div>
              <div className="flex items-center justify-between text-[11px] text-gray-400">
                <span>
                  {lang === 'ru' ? 'Заказов' : 'Orders'}: {cat.ordersCount}
                </span>
                <span className="text-accent-text">
                  {lang === 'ru' ? 'Прибыль' : 'Profit'}: {cat.netProfitRub.toFixed(2)} RUB
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* =====================================================================
          4. RECENT PAID ORDERS (WITH BOTTOM "ВЫДАЧА / КЛЮЧ" STRIP)
          ===================================================================== */}
      <section className="border-b border-line bg-surface-void">
        <div className="px-4 sm:px-6 lg:px-8 py-4 border-b border-line bg-surface-cell flex flex-wrap items-center justify-between gap-3">
          <h2 className="heading-section font-extrabold uppercase text-white">
            {lang === 'ru' ? 'Последние оплаченные заказы' : 'Recent paid orders'}
          </h2>
          <button
            type="button"
            onClick={() => onNavigateToOrders()}
            className="chamfer-dark px-3 py-1.5 font-tech-mono text-[11px] uppercase tracking-wider whitespace-nowrap"
          >
            <span>{lang === 'ru' ? 'Все заказы' : 'All orders'}</span>
            <ArrowRight className="h-3 w-3" />
          </button>
        </div>

        {/* Desktop Column Headers (aligned with card inner padding) */}
        <div className="hidden lg:block px-6 lg:px-8 border-b border-line bg-surface-subtle">
          <div className="grid grid-cols-[140px_145px_165px_minmax(180px,1.5fr)_120px_110px] items-center gap-4 px-5 py-3 font-tech-mono text-[10px] sm:text-[11px] uppercase tracking-wider text-gray-400">
            <span>{lang === 'ru' ? 'Номер' : 'Order ID'}</span>
            <span>{lang === 'ru' ? 'Дата' : 'Date'}</span>
            <span>{lang === 'ru' ? 'Покупатель' : 'Buyer'}</span>
            <span>{lang === 'ru' ? 'Товары' : 'Items'}</span>
            <span>{lang === 'ru' ? 'Сумма' : 'Amount'}</span>
            <span className="text-right">{lang === 'ru' ? 'Статус' : 'Status'}</span>
          </div>
        </div>

        <div className="p-4 sm:px-6 lg:px-8 py-4 space-y-2.5">
          {paidOrders.map((order) => {
            const isExpanded = Boolean(expandedIds[order.id]);
            return (
              <article
                key={order.id}
                className="border border-line bg-surface-cell hover:border-line-strong transition-colors"
              >
                {/* Desktop Row */}
                <div className="hidden lg:grid lg:grid-cols-[140px_145px_165px_minmax(180px,1.5fr)_120px_110px] items-center gap-4 px-5 py-3.5 font-tech-mono text-xs">
                  <button
                    type="button"
                    onClick={() => onNavigateToOrders(order.orderCode)}
                    className="font-bold text-accent-text hover:underline text-left truncate cursor-pointer"
                  >
                    {order.orderCode}
                  </button>
                  <span className="text-gray-400 whitespace-nowrap">{order.createdAt}</span>
                  <div className="min-w-0">
                    <div className="text-white truncate">{order.buyerId}</div>
                    <div className="text-[10px] text-gray-500 truncate">{order.buyerHandle}</div>
                  </div>
                  <span className="font-sans text-[13px] font-semibold text-white truncate">
                    {order.productTitle}
                  </span>
                  <span className="font-bold text-[#38B87C] whitespace-nowrap">
                    {order.amountRub.toFixed(2)} RUB
                  </span>
                  <div className="text-right whitespace-nowrap">
                    <span className="inline-flex items-center gap-1.5 border border-[#1F573C] bg-[#0B1711] px-2 py-0.5 text-[10px] uppercase tracking-wider text-[#38B87C]">
                      <span className="h-1.5 w-1.5 bg-[#26A669]" />
                      {lang === 'ru' ? 'Оплачен' : 'Paid'}
                    </span>
                  </div>
                </div>

                {/* Mobile Row */}
                <div className="lg:hidden px-4 pt-3.5 pb-2.5 space-y-2 font-tech-mono text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => onNavigateToOrders(order.orderCode)}
                      className="font-bold text-accent-text hover:underline cursor-pointer"
                    >
                      {order.orderCode}
                    </button>
                    <span className="inline-flex items-center gap-1.5 border border-[#1F573C] bg-[#0B1711] px-2 py-0.5 text-[10px] uppercase text-[#38B87C]">
                      {lang === 'ru' ? 'Оплачен' : 'Paid'}
                    </span>
                  </div>
                  <div className="font-sans text-sm font-semibold text-white">
                    {order.productTitle}
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                    <span className="text-gray-400">
                      {order.buyerId} ({order.buyerHandle}) · {order.createdAt}
                    </span>
                    <span className="font-bold text-[#38B87C]">
                      {order.amountRub.toFixed(2)} RUB
                    </span>
                  </div>
                </div>

                {/* Nested Inset Delivery / Key Bar */}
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
                            className="h-6 px-2 border border-line bg-surface-cell hover:border-accent font-tech-mono text-[10px] uppercase text-gray-300 hover:text-white inline-flex items-center gap-1 cursor-pointer"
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
                      <span className="font-tech-mono text-[10px] uppercase text-gray-500">
                        {lang === 'ru' ? 'Выдача / ключ: нет данных' : 'Delivery / key: none'}
                      </span>
                    )}
                  </div>

                  {isExpanded && order.deliveryText && (
                    <div className="mt-2 border border-white/[0.06] bg-surface-void p-3.5 space-y-1.5">
                      <span className="font-tech-mono text-[10px] uppercase tracking-wider text-accent-text block">
                        {order.deliveryIsLog
                          ? lang === 'ru'
                            ? 'Лог автовыдачи / API-ответ'
                            : 'Auto-delivery / API log'
                          : lang === 'ru'
                            ? 'Выданный лицензионный ключ'
                            : 'Issued license key'}
                      </span>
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
      </section>
    </div>
  );
};
