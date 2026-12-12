import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Clock,
  RefreshCw,
  Search,
  X,
} from 'lucide-react';
import type {
  AdminLang,
  AdminSubscriptionRow,
  AdminSubscriptionStatus,
} from '../../types/admin';
import { ADMIN_INITIAL_SUBSCRIPTIONS } from '../../data/adminData';

interface AdminSubscriptionsTabProps {
  lang: AdminLang;
  onNavigateToOrders?: (orderCode: string) => void;
}

type SubFilter = 'all' | AdminSubscriptionStatus;

function getSubStatusMeta(status: AdminSubscriptionStatus, lang: AdminLang) {
  switch (status) {
    case 'active':
      return {
        label: lang === 'ru' ? 'Активна' : 'Active',
        badgeCls: 'border-[#1F573C] bg-[#0B1711] text-[#38B87C]',
        dotCls: 'bg-[#26A669]',
      };
    case 'revoked':
      return {
        label: lang === 'ru' ? 'Отозвана' : 'Revoked',
        badgeCls: 'border-[#5E2530] bg-[#1A0D10] text-[#E56B7A]',
        dotCls: 'bg-[#C44555]',
      };
    case 'expired':
    default:
      return {
        label: lang === 'ru' ? 'Истекла' : 'Expired',
        badgeCls: 'border-[#5E2530] bg-[#1A0D10] text-[#D96B78]',
        dotCls: 'bg-[#C44555]',
      };
  }
}

function addDaysToRuDate(dateStr: string, daysToAdd: number): string {
  const [dPart, tPart] = dateStr.split(' ');
  const [dd, mm, yyyy] = (dPart ?? '').split('.').map(Number);
  const base =
    dd && mm && yyyy ? new Date(yyyy, mm - 1, dd) : new Date();
  const now = new Date();
  const start = base > now ? base : now;
  start.setDate(start.getDate() + daysToAdd);
  const nd = String(start.getDate()).padStart(2, '0');
  const nm = String(start.getMonth() + 1).padStart(2, '0');
  const ny = start.getFullYear();
  return `${nd}.${nm}.${ny} ${tPart ?? '12:00'}`;
}

export const AdminSubscriptionsTab: React.FC<AdminSubscriptionsTabProps> = ({
  lang,
  onNavigateToOrders,
}) => {
  const [subs, setSubs] = useState<AdminSubscriptionRow[]>(ADMIN_INITIAL_SUBSCRIPTIONS);
  const [filter, setFilter] = useState<SubFilter>('all');
  const [searchInput, setSearchInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [syncedId, setSyncedId] = useState<string | null>(null);

  // Extend modal state
  const [extendTargetId, setExtendTargetId] = useState<string | null>(null);
  const [extendDays, setExtendDays] = useState<string>('30');

  const extendTarget = useMemo(
    () => subs.find((s) => s.id === extendTargetId) ?? null,
    [subs, extendTargetId]
  );

  useEffect(() => {
    if (!extendTargetId) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setExtendTargetId(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [extendTargetId]);

  const counts = useMemo(() => {
    let active = 0;
    let expired = 0;
    let revoked = 0;
    for (const s of subs) {
      if (s.status === 'active') active += 1;
      else if (s.status === 'expired') expired += 1;
      else revoked += 1;
    }
    return { total: subs.length, active, expired, revoked };
  }, [subs]);

  const filteredSubs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return subs.filter((s) => {
      if (filter !== 'all' && s.status !== filter) return false;
      if (!q) return true;
      return (
        s.forumUsername.toLowerCase().includes(q) ||
        s.clientHandle.toLowerCase().includes(q) ||
        s.orderCode.toLowerCase().includes(q) ||
        s.productName.toLowerCase().includes(q) ||
        s.forumName.toLowerCase().includes(q)
      );
    });
  }, [subs, filter, searchQuery]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchQuery(searchInput);
  };

  const openExtendModal = (sub: AdminSubscriptionRow) => {
    setExtendTargetId(sub.id);
    setExtendDays('30');
  };

  const handleConfirmExtend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!extendTarget) return;
    const days = Math.max(1, Math.round(Number(extendDays) || 0));
    setSubs((prev) =>
      prev.map((s) => {
        if (s.id !== extendTarget.id) return s;
        const baseRemaining = s.status === 'active' && s.remainingDays ? s.remainingDays : 0;
        return {
          ...s,
          status: 'active',
          remainingDays: baseRemaining + days,
          expiresAt: addDaysToRuDate(s.expiresAt, days),
        };
      })
    );
    setExtendTargetId(null);
  };

  const handleSync = (id: string) => {
    setSyncedId(id);
    window.setTimeout(() => setSyncedId(null), 1500);
  };

  const handleRevoke = (id: string) => {
    setSubs((prev) =>
      prev.map((s) => (s.id === id ? { ...s, status: 'revoked' } : s))
    );
  };

  const filterTabs: Array<{ id: SubFilter; label: string; count: number }> = [
    { id: 'all', label: lang === 'ru' ? 'Все' : 'All', count: counts.total },
    { id: 'active', label: lang === 'ru' ? 'Активные' : 'Active', count: counts.active },
    { id: 'expired', label: lang === 'ru' ? 'Истекшие' : 'Expired', count: counts.expired },
    {
      id: 'revoked',
      label: lang === 'ru' ? 'Отозваны вручную' : 'Revoked',
      count: counts.revoked,
    },
  ];

  return (
    <div className="w-full">
      {/* =====================================================================
          1. HEADER
          ===================================================================== */}
      <section className="px-4 sm:px-6 lg:px-8 py-4 sm:py-5 border-b border-line bg-surface-cell flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <Clock className="h-4 w-4 text-accent-text shrink-0" />
          <h1 className="heading-page font-extrabold uppercase text-white">
            {lang === 'ru' ? 'Управление подписками' : 'Subscriptions'}
          </h1>
        </div>
      </section>

      {/* =====================================================================
          2. FILTER TABS & SEARCH
          ===================================================================== */}
      <section className="p-4 sm:px-6 lg:px-8 border-b border-line bg-surface-subtle flex flex-col xl:flex-row xl:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center border border-line bg-surface-void divide-x divide-line">
          {filterTabs.map((tab) => {
            const active = filter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`px-3 sm:px-3.5 py-2 font-tech-mono text-[11px] uppercase tracking-wider transition-colors whitespace-nowrap cursor-pointer ${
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
          onSubmit={handleSearchSubmit}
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
                  ? 'Поиск по никнейму, заказу, товару...'
                  : 'Search by nickname, order, product...'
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
      </section>

      {/* =====================================================================
          3. SUBSCRIPTIONS TABLE (DESKTOP) + STACKED CARDS (MOBILE)
          ===================================================================== */}
      <section className="border-b border-line bg-surface-void">
        <div className="hidden lg:block overflow-x-auto">
          <table className="w-full min-w-[880px] border-collapse text-left">
            <thead>
              <tr className="border-b border-line bg-surface-subtle font-tech-mono text-[10px] sm:text-[11px] uppercase tracking-wider text-gray-400">
                <th className="px-6 lg:px-8 py-3 font-medium">
                  {lang === 'ru' ? 'Пользователь форума' : 'Forum user'}
                </th>
                <th className="px-3 py-3 font-medium">
                  {lang === 'ru' ? 'Товар / Тариф' : 'Product / Tariff'}
                </th>
                <th className="px-3 py-3 font-medium">
                  {lang === 'ru' ? 'Заказ' : 'Order'}
                </th>
                <th className="px-3 py-3 font-medium">
                  {lang === 'ru' ? 'Статус' : 'Status'}
                </th>
                <th className="px-3 py-3 font-medium">
                  {lang === 'ru' ? 'Срок действия' : 'Expiration'}
                </th>
                <th className="px-3 py-3 font-medium">
                  {lang === 'ru' ? 'Форум / Роль' : 'Forum / Role'}
                </th>
                <th className="px-6 lg:px-8 py-3 font-medium text-right">
                  {lang === 'ru' ? 'Действия' : 'Actions'}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {filteredSubs.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-6 py-12 text-center font-tech-mono text-xs text-gray-500"
                  >
                    {lang === 'ru' ? 'Подписок не найдено' : 'No subscriptions found'}
                  </td>
                </tr>
              ) : (
                filteredSubs.map((sub) => {
                  const statusMeta = getSubStatusMeta(sub.status, lang);
                  const isExpired = sub.status === 'expired';
                  return (
                    <tr
                      key={sub.id}
                      className="hover:bg-surface-hover/50 transition-colors font-tech-mono text-xs"
                    >
                      <td className="px-6 lg:px-8 py-3.5">
                        <div className="font-sans text-sm font-bold text-[#6CB2D4]">
                          {sub.forumUsername}
                        </div>
                        <div className="text-[10px] text-gray-500">ID: {sub.forumUserId}</div>
                        <div className="text-[10px] text-gray-500">
                          {lang === 'ru' ? 'Клиент' : 'Client'}: {sub.clientHandle}
                        </div>
                      </td>

                      <td className="px-3 py-3.5 whitespace-nowrap">
                        <div className="font-brutal text-xs font-bold uppercase text-white">
                          {sub.productName}
                        </div>
                        <div className="text-[11px] text-gray-500">{sub.tariffLabel}</div>
                      </td>

                      <td className="px-3 py-3.5 whitespace-nowrap">
                        {onNavigateToOrders ? (
                          <button
                            type="button"
                            onClick={() => onNavigateToOrders(sub.orderCode)}
                            className="font-bold text-accent-text hover:underline cursor-pointer"
                          >
                            {sub.orderCode}
                          </button>
                        ) : (
                          <span className="font-bold text-accent-text">{sub.orderCode}</span>
                        )}
                        <div className="text-[10px] text-gray-500">{sub.orderDate}</div>
                      </td>

                      <td className="px-3 py-3.5 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1.5 border px-2 py-0.5 text-[10px] uppercase tracking-wider ${statusMeta.badgeCls}`}
                        >
                          <span className={`h-1.5 w-1.5 ${statusMeta.dotCls}`} />
                          {statusMeta.label}
                        </span>
                      </td>

                      <td className="px-3 py-3.5 whitespace-nowrap">
                        <div
                          className={`font-semibold ${
                            isExpired ? 'text-[#E56B7A]' : 'text-white'
                          }`}
                        >
                          {lang === 'ru' ? 'до' : 'until'} {sub.expiresAt}
                        </div>
                        <div
                          className={`text-[10px] ${
                            isExpired ? 'text-[#E56B7A]/80' : 'text-[#38B87C]'
                          }`}
                        >
                          {isExpired || sub.remainingDays === null
                            ? lang === 'ru'
                              ? 'Завершена'
                              : 'Ended'
                            : lang === 'ru'
                              ? `Осталось: ${sub.remainingDays} дн.`
                              : `${sub.remainingDays}d left`}
                        </div>
                      </td>

                      <td className="px-3 py-3.5 whitespace-nowrap">
                        <div className="font-sans text-xs font-semibold text-gray-200">
                          {sub.forumName}
                        </div>
                        <div className="text-[10px] text-gray-500">
                          {lang === 'ru' ? 'Вторичные группы' : 'Secondary groups'}:{' '}
                          {sub.secondaryGroups}
                        </div>
                      </td>

                      <td className="px-6 lg:px-8 py-3.5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openExtendModal(sub)}
                            title={
                              lang === 'ru'
                                ? 'Продлить подписку (+дни)'
                                : 'Extend subscription (+days)'
                            }
                            aria-label={
                              lang === 'ru'
                                ? 'Продлить подписку'
                                : 'Extend subscription'
                            }
                            className="h-8 w-8 border border-accent/50 bg-accent/15 hover:bg-accent text-accent-text hover:text-white flex items-center justify-center transition-colors cursor-pointer"
                          >
                            <Clock className="h-3.5 w-3.5" />
                          </button>

                          <button
                            type="button"
                            onClick={() => handleSync(sub.id)}
                            title={
                              lang === 'ru'
                                ? 'Синхронизировать группы на форуме'
                                : 'Sync forum groups'
                            }
                            className="h-8 w-8 border border-line-strong bg-surface-cell hover:border-accent text-gray-300 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
                          >
                            {syncedId === sub.id ? (
                              <Check className="h-3.5 w-3.5 text-[#38B87C]" />
                            ) : (
                              <RefreshCw className="h-3.5 w-3.5" />
                            )}
                          </button>

                          {sub.status !== 'revoked' && (
                            <button
                              type="button"
                              onClick={() => handleRevoke(sub.id)}
                              title={
                                lang === 'ru' ? 'Отозвать подписку' : 'Revoke subscription'
                              }
                              className="h-8 w-8 border border-[#5E2530] bg-[#1A0D10] hover:border-[#C44555] text-[#E56B7A] flex items-center justify-center transition-colors cursor-pointer"
                            >
                              <X className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Mobile Cards */}
        <div className="lg:hidden divide-y divide-line">
          {filteredSubs.length === 0 ? (
            <div className="px-4 py-12 text-center font-tech-mono text-xs text-gray-500">
              {lang === 'ru' ? 'Подписок не найдено' : 'No subscriptions found'}
            </div>
          ) : (
            filteredSubs.map((sub) => {
              const statusMeta = getSubStatusMeta(sub.status, lang);
              const isExpired = sub.status === 'expired';
              return (
                <div key={sub.id} className="p-4 space-y-3 bg-surface-void font-tech-mono text-xs">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="font-sans text-sm font-bold text-[#6CB2D4]">
                        {sub.forumUsername}{' '}
                        <span className="font-tech-mono text-[10px] font-normal text-gray-500">
                          ID: {sub.forumUserId}
                        </span>
                      </div>
                      <div className="text-[11px] text-gray-400">
                        {sub.productName} ({sub.tariffLabel}) · {sub.orderCode}
                      </div>
                    </div>
                    <span
                      className={`inline-flex items-center gap-1.5 border px-2 py-0.5 text-[10px] uppercase shrink-0 ${statusMeta.badgeCls}`}
                    >
                      <span className={`h-1.5 w-1.5 ${statusMeta.dotCls}`} />
                      {statusMeta.label}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                    <span className={isExpired ? 'text-[#E56B7A]' : 'text-[#38B87C]'}>
                      {lang === 'ru' ? 'до' : 'until'} {sub.expiresAt}
                    </span>
                    <span className="text-gray-500">
                      {sub.forumName} · {sub.secondaryGroups}
                    </span>
                  </div>

                  <div className="flex items-center justify-end gap-1.5 pt-1">
                    <button
                      type="button"
                      onClick={() => openExtendModal(sub)}
                      title={
                        lang === 'ru'
                          ? 'Продлить подписку (+дни)'
                          : 'Extend subscription (+days)'
                      }
                      aria-label={
                        lang === 'ru' ? 'Продлить подписку' : 'Extend subscription'
                      }
                      className="h-8 w-8 border border-accent/50 bg-accent/15 hover:bg-accent text-accent-text hover:text-white flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <Clock className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSync(sub.id)}
                      className="h-8 w-8 border border-line-strong bg-surface-cell text-gray-300 flex items-center justify-center cursor-pointer"
                    >
                      {syncedId === sub.id ? (
                        <Check className="h-3.5 w-3.5 text-[#38B87C]" />
                      ) : (
                        <RefreshCw className="h-3.5 w-3.5" />
                      )}
                    </button>
                    {sub.status !== 'revoked' && (
                      <button
                        type="button"
                        onClick={() => handleRevoke(sub.id)}
                        className="h-8 w-8 border border-[#5E2530] bg-[#1A0D10] text-[#E56B7A] flex items-center justify-center cursor-pointer"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </section>

      {/* =====================================================================
          4. MODAL: EXTEND SUBSCRIPTION
          ===================================================================== */}
      {extendTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <button
            type="button"
            aria-label={lang === 'ru' ? 'Закрыть' : 'Close'}
            onClick={() => setExtendTargetId(null)}
            className="fixed inset-0 bg-black/75 backdrop-blur-[2px]"
          />

          <div
            role="dialog"
            aria-modal="true"
            className="relative z-10 w-full max-w-md border border-line-strong bg-surface-solid shadow-2xl"
          >
            <div className="px-5 py-4 border-b border-line bg-surface-cell flex items-center justify-between gap-3">
              <h2 className="font-brutal text-sm sm:text-base font-extrabold uppercase text-white">
                {lang === 'ru' ? 'Продление подписки' : 'Extend subscription'}
              </h2>
              <button
                type="button"
                onClick={() => setExtendTargetId(null)}
                className="h-8 w-8 border border-line-strong bg-surface-void text-gray-400 hover:border-accent hover:text-white flex items-center justify-center cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleConfirmExtend} className="p-5 space-y-4 bg-surface-void">
              <p className="text-xs text-gray-400 leading-relaxed">
                {lang === 'ru' ? 'Пользователь:' : 'User:'}{' '}
                <strong className="text-white">{extendTarget.forumUsername}</strong> (
                {extendTarget.productName}).{' '}
                {lang === 'ru'
                  ? 'Срок будет увеличен от текущей даты окончания. Если подписка была отключена, группа на форуме будет выдана заново.'
                  : 'Duration will be added to the current expiration date. If disabled, the forum role will be re-assigned.'}
              </p>

              <div className="space-y-2">
                <label
                  htmlFor="sub-extend-days"
                  className="font-tech-mono text-[11px] uppercase tracking-wider text-gray-400 block"
                >
                  {lang === 'ru' ? 'Количество добавляемых дней:' : 'Days to add:'}
                </label>
                <input
                  id="sub-extend-days"
                  type="number"
                  min={1}
                  required
                  value={extendDays}
                  onChange={(e) => setExtendDays(e.target.value)}
                  className="w-full border border-line bg-surface-cell px-3.5 py-2.5 font-tech-mono text-sm text-white focus:outline-none focus:border-accent"
                />

                <div className="grid grid-cols-4 gap-2 pt-1">
                  {[7, 30, 90, 365].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setExtendDays(String(preset))}
                      className={`border py-2 font-tech-mono text-[11px] transition-colors cursor-pointer ${
                        extendDays === String(preset)
                          ? 'border-accent bg-accent/15 text-white font-bold'
                          : 'border-line bg-surface-cell text-gray-300 hover:border-line-strong hover:text-white'
                      }`}
                    >
                      +{preset} {lang === 'ru' ? 'дн.' : 'd'}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-line">
                <button
                  type="button"
                  onClick={() => setExtendTargetId(null)}
                  className="chamfer-dark px-4 py-2 font-tech-mono text-xs uppercase tracking-wider"
                >
                  {lang === 'ru' ? 'Отмена' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  className="chamfer-orange px-5 py-2 font-tech-mono text-xs uppercase tracking-wider"
                >
                  {lang === 'ru' ? 'Продлить подписку' : 'Extend'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
