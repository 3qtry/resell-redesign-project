import React, { useEffect, useMemo, useState } from 'react';
import {
  Ban,
  CheckCircle2,
  Percent,
  Search,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import type {
  AdminClientRole,
  AdminClientRow,
  AdminLang,
} from '../../types/admin';
import {
  ADMIN_CLIENTS_BASE_BALANCE_OFFSET,
  ADMIN_CLIENTS_TOTAL_REGISTERED,
  ADMIN_INITIAL_CLIENTS,
} from '../../data/adminData';
import { BrutalistSelect, type BrutalistSelectOption } from '../ui/BrutalistSelect';

interface AdminClientsTabProps {
  lang: AdminLang;
}

type RoleFilter = 'all' | AdminClientRole;
type BalanceAction = 'add' | 'set';

function getRoleBadgeMeta(role: AdminClientRole, lang: AdminLang) {
  switch (role) {
    case 'admin':
      return {
        label: 'ADMIN',
        cls: 'border-accent/45 bg-accent/15 text-accent-text',
      };
    case 'owner':
      return {
        label: lang === 'ru' ? 'ВЛАДЕЛЕЦ' : 'OWNER',
        cls: 'border-[#735619] bg-[#1C160A] text-[#D8A848]',
      };
    case 'client':
    default:
      return {
        label: lang === 'ru' ? 'КЛИЕНТ' : 'CLIENT',
        cls: 'border-[#1F573C] bg-[#0B1711] text-[#38B87C]',
      };
  }
}

export const AdminClientsTab: React.FC<AdminClientsTabProps> = ({ lang }) => {
  const [clients, setClients] = useState<AdminClientRow[]>(ADMIN_INITIAL_CLIENTS);
  const [searchInput, setSearchInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<RoleFilter>('all');

  // Balance modal state
  const [balanceTargetId, setBalanceTargetId] = useState<string | null>(null);
  const [balanceAction, setBalanceAction] = useState<BalanceAction>('add');
  const [balanceAmount, setBalanceAmount] = useState('');

  // Discount modal state
  const [discountTargetId, setDiscountTargetId] = useState<string | null>(null);
  const [discountValue, setDiscountValue] = useState('0');

  const balanceTarget = useMemo(
    () => clients.find((c) => c.id === balanceTargetId) ?? null,
    [clients, balanceTargetId]
  );

  const discountTarget = useMemo(
    () => clients.find((c) => c.id === discountTargetId) ?? null,
    [clients, discountTargetId]
  );

  useEffect(() => {
    if (!balanceTargetId && !discountTargetId) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setBalanceTargetId(null);
        setDiscountTargetId(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [balanceTargetId, discountTargetId]);

  const roleOptions: Array<BrutalistSelectOption<RoleFilter>> = useMemo(
    () => [
      { value: 'all', label: lang === 'ru' ? 'Все роли' : 'All roles' },
      { value: 'client', label: lang === 'ru' ? 'Покупатели' : 'Buyers' },
      { value: 'admin', label: lang === 'ru' ? 'Администраторы' : 'Administrators' },
      { value: 'owner', label: lang === 'ru' ? 'Владельцы' : 'Owners' },
    ],
    [lang]
  );

  const balanceActionOptions: Array<BrutalistSelectOption<BalanceAction>> = useMemo(
    () => [
      {
        value: 'add',
        label: lang === 'ru' ? 'Пополнить баланс (+)' : 'Add to balance (+)',
      },
      {
        value: 'set',
        label: lang === 'ru' ? 'Установить точное значение (=)' : 'Set exact value (=)',
      },
    ],
    [lang]
  );

  const totalBalanceRub = useMemo(
    () =>
      ADMIN_CLIENTS_BASE_BALANCE_OFFSET +
      clients.reduce((sum, c) => sum + c.balanceRub, 0),
    [clients]
  );

  const blockedCount = useMemo(
    () => clients.filter((c) => c.blocked).length,
    [clients]
  );

  const filteredClients = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return clients.filter((client) => {
      if (roleFilter !== 'all' && client.role !== roleFilter) return false;
      if (!q) return true;
      return (
        client.username.toLowerCase().includes(q) ||
        (client.email?.toLowerCase().includes(q) ?? false) ||
        (client.telegramId?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [clients, roleFilter, searchQuery]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchQuery(searchInput);
  };

  const openBalanceModal = (client: AdminClientRow) => {
    setBalanceTargetId(client.id);
    setBalanceAction('add');
    setBalanceAmount('');
  };

  const handleApplyBalance = (e: React.FormEvent) => {
    e.preventDefault();
    if (!balanceTarget) return;
    const numeric = Number(balanceAmount.replace(',', '.'));
    if (!Number.isFinite(numeric)) return;

    setClients((prev) =>
      prev.map((c) => {
        if (c.id !== balanceTarget.id) return c;
        const nextBalance =
          balanceAction === 'add'
            ? Math.max(0, c.balanceRub + numeric)
            : Math.max(0, numeric);
        return { ...c, balanceRub: nextBalance };
      })
    );
    setBalanceTargetId(null);
  };

  const openDiscountModal = (client: AdminClientRow) => {
    setDiscountTargetId(client.id);
    setDiscountValue(String(client.discountPct));
  };

  const handleApplyDiscount = (e: React.FormEvent) => {
    e.preventDefault();
    if (!discountTarget) return;
    const numeric = Math.min(100, Math.max(0, Math.round(Number(discountValue) || 0)));

    setClients((prev) =>
      prev.map((c) =>
        c.id === discountTarget.id ? { ...c, discountPct: numeric } : c
      )
    );
    setDiscountTargetId(null);
  };

  const handleToggleBlock = (clientId: string) => {
    setClients((prev) =>
      prev.map((c) => (c.id === clientId ? { ...c, blocked: !c.blocked } : c))
    );
  };

  return (
    <div className="w-full">
      {/* =====================================================================
          1. HEADER
          ===================================================================== */}
      <section className="px-4 sm:px-6 lg:px-8 py-4 sm:py-5 border-b border-line bg-surface-cell flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <Users className="h-4 w-4 text-accent-text shrink-0" />
          <h1 className="heading-page font-extrabold uppercase text-white">
            {lang === 'ru' ? 'База клиентов' : 'Client database'}
          </h1>
        </div>
      </section>

      {/* =====================================================================
          2. 3 KPI CARDS + SEARCH / ROLE FILTER BAR
          ===================================================================== */}
      <section className="p-4 sm:p-6 lg:p-8 border-b border-line bg-surface-void space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="relative border border-line bg-surface-cell p-4 sm:p-5 space-y-2 overflow-hidden">
            <span aria-hidden="true" className="absolute top-0 left-0 right-0 h-[2px] bg-white/60" />
            <span className="font-tech-mono text-[10px] sm:text-[11px] uppercase tracking-wider text-gray-400 block">
              {lang === 'ru' ? 'Всего зарегистрировано' : 'Total registered'}
            </span>
            <div className="font-tech-mono text-2xl font-bold text-white">
              {ADMIN_CLIENTS_TOTAL_REGISTERED}
            </div>
          </div>

          <div className="relative border border-line bg-surface-cell p-4 sm:p-5 space-y-2 overflow-hidden">
            <span aria-hidden="true" className="absolute top-0 left-0 right-0 h-[2px] bg-[#26A669]" />
            <span className="font-tech-mono text-[10px] sm:text-[11px] uppercase tracking-wider text-gray-400 block">
              {lang === 'ru' ? 'Суммарный баланс клиентов' : 'Total client balance'}
            </span>
            <div className="font-tech-mono text-2xl font-bold text-[#38B87C]">
              {totalBalanceRub.toFixed(1)} RUB
            </div>
          </div>

          <div className="relative border border-line bg-surface-cell p-4 sm:p-5 space-y-2 overflow-hidden">
            <span
              aria-hidden="true"
              className={`absolute top-0 left-0 right-0 h-[2px] ${
                blockedCount > 0 ? 'bg-[#C44555]' : 'bg-line-strong'
              }`}
            />
            <span className="font-tech-mono text-[10px] sm:text-[11px] uppercase tracking-wider text-gray-400 block">
              {lang === 'ru' ? 'Заблокировано' : 'Blocked'}
            </span>
            <div
              className={`font-tech-mono text-2xl font-bold ${
                blockedCount > 0 ? 'text-[#E56B7A]' : 'text-white'
              }`}
            >
              {blockedCount}
            </div>
          </div>
        </div>

        {/* Search + Role Filter */}
        <form
          onSubmit={handleSearchSubmit}
          className="border border-line bg-surface-cell p-3 flex flex-col md:flex-row items-stretch gap-2.5"
        >
          <div className="relative flex-1 min-w-0">
            <Search className="h-4 w-4 text-gray-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => {
                setSearchInput(e.target.value);
                setSearchQuery(e.target.value);
              }}
              placeholder={
                lang === 'ru'
                  ? 'Поиск по Telegram ID, логину или email...'
                  : 'Search by Telegram ID, login, or email...'
              }
              className="w-full h-[46px] border border-line bg-surface-void pl-10 pr-3.5 font-tech-mono text-xs text-white placeholder-gray-500 focus:outline-none focus:border-accent"
            />
          </div>

          <div className="w-full md:w-52 border border-line shrink-0">
            <BrutalistSelect
              ariaLabel={lang === 'ru' ? 'Фильтр по роли' : 'Role filter'}
              value={roleFilter}
              options={roleOptions}
              onChange={setRoleFilter}
            />
          </div>

          <button
            type="submit"
            className="chamfer-orange px-5 h-[46px] font-tech-mono text-xs uppercase tracking-wider whitespace-nowrap shrink-0"
          >
            <Search className="h-3.5 w-3.5" />
            <span>{lang === 'ru' ? 'Найти' : 'Find'}</span>
          </button>
        </form>
      </section>

      {/* =====================================================================
          3. USERS LIST TABLE (DESKTOP) + STACKED CARDS (MOBILE)
          ===================================================================== */}
      <section className="border-b border-line bg-surface-void">
        <div className="px-4 sm:px-6 lg:px-8 py-4 border-b border-line bg-surface-cell flex items-center justify-between gap-3">
          <h2 className="heading-section font-extrabold uppercase text-white">
            {lang === 'ru' ? 'Список пользователей' : 'Users list'}
          </h2>
          <span className="border border-accent/40 bg-accent/10 px-2.5 py-0.5 font-tech-mono text-[10px] sm:text-[11px] uppercase text-accent-text whitespace-nowrap">
            {lang === 'ru' ? 'Всего' : 'Total'}: {ADMIN_CLIENTS_TOTAL_REGISTERED}
          </span>
        </div>

        {/* Desktop Table */}
        <div className="hidden xl:block overflow-x-auto">
          <table className="w-full min-w-[980px] border-collapse text-left">
            <thead>
              <tr className="border-b border-line bg-surface-subtle font-tech-mono text-[10px] sm:text-[11px] uppercase tracking-wider text-gray-400">
                <th className="px-6 lg:px-8 py-3 font-medium">
                  {lang === 'ru' ? 'Клиент' : 'Client'}
                </th>
                <th className="px-3 py-3 font-medium">Telegram ID</th>
                <th className="px-3 py-3 font-medium">
                  {lang === 'ru' ? 'Роль' : 'Role'}
                </th>
                <th className="px-3 py-3 font-medium">
                  {lang === 'ru' ? 'Баланс' : 'Balance'}
                </th>
                <th className="px-3 py-3 font-medium">
                  {lang === 'ru' ? 'Скидка' : 'Discount'}
                </th>
                <th className="px-3 py-3 font-medium">
                  {lang === 'ru' ? 'Заказов' : 'Orders'}
                </th>
                <th className="px-3 py-3 font-medium">
                  {lang === 'ru' ? 'Регистрация' : 'Registered'}
                </th>
                <th className="px-3 py-3 font-medium">
                  {lang === 'ru' ? 'Статус' : 'Status'}
                </th>
                <th className="px-6 lg:px-8 py-3 font-medium text-right">
                  {lang === 'ru' ? 'Действия' : 'Actions'}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {filteredClients.length === 0 ? (
                <tr>
                  <td
                    colSpan={9}
                    className="px-6 py-12 text-center font-tech-mono text-xs text-gray-500"
                  >
                    {lang === 'ru' ? 'Пользователи не найдены' : 'No users found'}
                  </td>
                </tr>
              ) : (
                filteredClients.map((client) => {
                  const roleBadge = getRoleBadgeMeta(client.role, lang);
                  return (
                    <tr
                      key={client.id}
                      className="hover:bg-surface-hover/60 transition-colors font-tech-mono text-xs"
                    >
                      <td className="px-6 lg:px-8 py-3.5">
                        <div className="font-sans text-sm font-semibold text-white">
                          {client.username}
                        </div>
                        <div className="text-[11px] text-gray-500">
                          {client.email ?? (lang === 'ru' ? 'Почта не привязана' : 'No email linked')}
                        </div>
                      </td>

                      <td className="px-3 py-3.5 whitespace-nowrap">
                        {client.telegramId ? (
                          <span className="border border-line-strong bg-surface-cell px-2 py-0.5 text-[11px] text-gray-200">
                            {client.telegramId}
                          </span>
                        ) : (
                          <span className="text-gray-600">—</span>
                        )}
                      </td>

                      <td className="px-3 py-3.5 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${roleBadge.cls}`}
                        >
                          {roleBadge.label}
                        </span>
                      </td>

                      <td className="px-3 py-3.5 font-bold text-[#38B87C] whitespace-nowrap">
                        {client.balanceRub.toFixed(2)}{' '}
                        <span className="font-normal text-gray-400">RUB</span>
                      </td>

                      <td className="px-3 py-3.5 text-gray-300 whitespace-nowrap">
                        {client.discountPct}%
                      </td>

                      <td className="px-3 py-3.5 font-bold text-white whitespace-nowrap">
                        {client.ordersCount}
                      </td>

                      <td className="px-3 py-3.5 text-gray-400 whitespace-nowrap">
                        {client.registeredAt}
                      </td>

                      <td className="px-3 py-3.5 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1.5 border px-2 py-0.5 text-[10px] uppercase tracking-wider ${
                            client.blocked
                              ? 'border-[#5E2530] bg-[#1A0D10] text-[#E56B7A]'
                              : 'border-[#1F573C] bg-[#0B1711] text-[#38B87C]'
                          }`}
                        >
                          <span
                            className={`h-1.5 w-1.5 ${
                              client.blocked ? 'bg-[#C44555]' : 'bg-[#26A669]'
                            }`}
                          />
                          {client.blocked
                            ? lang === 'ru'
                              ? 'Заблокирован'
                              : 'Blocked'
                            : lang === 'ru'
                              ? 'Активен'
                              : 'Active'}
                        </span>
                      </td>

                      <td className="px-6 lg:px-8 py-3.5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openBalanceModal(client)}
                            className="chamfer-dark px-2.5 py-1.5 font-tech-mono text-[10px] uppercase tracking-wider"
                          >
                            <Wallet className="h-3 w-3 text-[#38B87C]" />
                            <span>{lang === 'ru' ? 'Баланс' : 'Balance'}</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => openDiscountModal(client)}
                            className="chamfer-dark px-2.5 py-1.5 font-tech-mono text-[10px] uppercase tracking-wider"
                          >
                            <Percent className="h-3 w-3 text-accent-text" />
                            <span>{lang === 'ru' ? 'Скидка' : 'Discount'}</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleToggleBlock(client.id)}
                            className={`border px-2.5 py-1.5 font-tech-mono text-[10px] uppercase tracking-wider transition-colors cursor-pointer ${
                              client.blocked
                                ? 'border-[#1F573C] bg-[#0B1711] hover:border-[#26A669] text-[#38B87C]'
                                : 'border-[#5E2530] bg-[#1A0D10] hover:border-[#C44555] text-[#E56B7A]'
                            }`}
                          >
                            {client.blocked
                              ? lang === 'ru'
                                ? 'Разблок'
                                : 'Unblock'
                              : lang === 'ru'
                                ? 'Блок'
                                : 'Block'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Mobile / Tablet Cards */}
        <div className="xl:hidden divide-y divide-line">
          {filteredClients.length === 0 ? (
            <div className="px-4 py-12 text-center font-tech-mono text-xs text-gray-500">
              {lang === 'ru' ? 'Пользователи не найдены' : 'No users found'}
            </div>
          ) : (
            filteredClients.map((client) => {
              const roleBadge = getRoleBadgeMeta(client.role, lang);
              return (
                <div key={client.id} className="p-4 space-y-3 bg-surface-void">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-sans text-sm font-semibold text-white">
                          {client.username}
                        </span>
                        <span
                          className={`border px-1.5 py-0.5 font-tech-mono text-[9px] font-bold uppercase ${roleBadge.cls}`}
                        >
                          {roleBadge.label}
                        </span>
                      </div>
                      <div className="font-tech-mono text-[11px] text-gray-500 mt-0.5 break-all">
                        {client.email ?? (lang === 'ru' ? 'Почта не привязана' : 'No email linked')}
                      </div>
                    </div>

                    <span
                      className={`inline-flex items-center gap-1.5 border px-2 py-0.5 font-tech-mono text-[10px] uppercase shrink-0 ${
                        client.blocked
                          ? 'border-[#5E2530] bg-[#1A0D10] text-[#E56B7A]'
                          : 'border-[#1F573C] bg-[#0B1711] text-[#38B87C]'
                      }`}
                    >
                      {client.blocked
                        ? lang === 'ru'
                          ? 'Блок'
                          : 'Blocked'
                        : lang === 'ru'
                          ? 'Активен'
                          : 'Active'}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 border border-line bg-surface-cell p-2.5 font-tech-mono text-[11px]">
                    <div>
                      <span className="text-[9px] uppercase text-gray-500 block">TG ID</span>
                      <span className="text-gray-200">{client.telegramId ?? '—'}</span>
                    </div>
                    <div>
                      <span className="text-[9px] uppercase text-gray-500 block">
                        {lang === 'ru' ? 'Баланс' : 'Balance'}
                      </span>
                      <span className="font-bold text-[#38B87C]">
                        {client.balanceRub.toFixed(2)} RUB
                      </span>
                    </div>
                    <div>
                      <span className="text-[9px] uppercase text-gray-500 block">
                        {lang === 'ru' ? 'Скидка' : 'Discount'}
                      </span>
                      <span className="text-gray-200">{client.discountPct}%</span>
                    </div>
                    <div>
                      <span className="text-[9px] uppercase text-gray-500 block">
                        {lang === 'ru' ? 'Заказов' : 'Orders'}
                      </span>
                      <span className="text-white font-bold">
                        {client.ordersCount} · {client.registeredAt}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => openBalanceModal(client)}
                      className="chamfer-dark px-3 py-1.5 font-tech-mono text-[10px] uppercase"
                    >
                      <Wallet className="h-3 w-3 text-[#38B87C]" />
                      <span>{lang === 'ru' ? 'Баланс' : 'Balance'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => openDiscountModal(client)}
                      className="chamfer-dark px-3 py-1.5 font-tech-mono text-[10px] uppercase"
                    >
                      <Percent className="h-3 w-3 text-accent-text" />
                      <span>{lang === 'ru' ? 'Скидка' : 'Discount'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleToggleBlock(client.id)}
                      className={`ml-auto border px-3 py-1.5 font-tech-mono text-[10px] uppercase inline-flex items-center gap-1 cursor-pointer ${
                        client.blocked
                          ? 'border-[#1F573C] bg-[#0B1711] text-[#38B87C]'
                          : 'border-[#5E2530] bg-[#1A0D10] text-[#E56B7A]'
                      }`}
                    >
                      {client.blocked ? (
                        <>
                          <CheckCircle2 className="h-3 w-3" />
                          <span>{lang === 'ru' ? 'Разблок' : 'Unblock'}</span>
                        </>
                      ) : (
                        <>
                          <Ban className="h-3 w-3" />
                          <span>{lang === 'ru' ? 'Блок' : 'Block'}</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </section>

      {/* =====================================================================
          4. MODAL: BALANCE ADJUSTMENT
          ===================================================================== */}
      {balanceTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <button
            type="button"
            aria-label={lang === 'ru' ? 'Закрыть' : 'Close'}
            onClick={() => setBalanceTargetId(null)}
            className="fixed inset-0 bg-black/75 backdrop-blur-[2px]"
          />

          <div
            role="dialog"
            aria-modal="true"
            className="relative z-10 w-full max-w-md border border-line-strong bg-surface-solid shadow-2xl"
          >
            <div className="px-5 py-4 border-b border-line bg-surface-cell flex items-start justify-between gap-3">
              <div className="space-y-1 min-w-0">
                <h2 className="font-brutal text-sm sm:text-base font-extrabold uppercase text-white">
                  {lang === 'ru' ? 'Корректировка баланса клиента' : 'Adjust client balance'}
                </h2>
                <div className="font-tech-mono text-xs text-gray-400">
                  {lang === 'ru' ? 'Клиент' : 'Client'}:{' '}
                  <span className="font-bold text-white">{balanceTarget.username}</span>{' '}
                  <span className="text-gray-600">|</span>{' '}
                  {lang === 'ru' ? 'Баланс' : 'Balance'}:{' '}
                  <span className="font-bold text-[#38B87C]">
                    {balanceTarget.balanceRub} RUB
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setBalanceTargetId(null)}
                className="h-8 w-8 border border-line-strong bg-surface-void text-gray-400 hover:border-accent hover:text-white flex items-center justify-center shrink-0 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleApplyBalance} className="p-5 space-y-4 bg-surface-void">
              <div className="space-y-1.5">
                <span className="font-tech-mono text-[11px] uppercase tracking-wider text-gray-400 block">
                  {lang === 'ru' ? 'Действие' : 'Action'}
                </span>
                <div className="border border-line">
                  <BrutalistSelect
                    ariaLabel={lang === 'ru' ? 'Действие с балансом' : 'Balance action'}
                    value={balanceAction}
                    options={balanceActionOptions}
                    onChange={setBalanceAction}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="client-balance-input"
                  className="font-tech-mono text-[11px] uppercase tracking-wider text-gray-400 block"
                >
                  {lang === 'ru' ? 'Сумма (RUB):' : 'Amount (RUB):'}
                </label>
                <input
                  id="client-balance-input"
                  type="number"
                  step="0.01"
                  required
                  value={balanceAmount}
                  onChange={(e) => setBalanceAmount(e.target.value)}
                  placeholder="500"
                  className="w-full border border-line bg-surface-cell px-3.5 py-2.5 font-tech-mono text-sm text-white placeholder-gray-500 focus:outline-none focus:border-accent"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-line">
                <button
                  type="button"
                  onClick={() => setBalanceTargetId(null)}
                  className="chamfer-dark px-4 py-2 font-tech-mono text-xs uppercase tracking-wider"
                >
                  {lang === 'ru' ? 'Отмена' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  className="chamfer-orange px-5 py-2 font-tech-mono text-xs uppercase tracking-wider"
                >
                  {lang === 'ru' ? 'Применить' : 'Apply'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =====================================================================
          5. MODAL: PERSONAL DISCOUNT
          ===================================================================== */}
      {discountTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <button
            type="button"
            aria-label={lang === 'ru' ? 'Закрыть' : 'Close'}
            onClick={() => setDiscountTargetId(null)}
            className="fixed inset-0 bg-black/75 backdrop-blur-[2px]"
          />

          <div
            role="dialog"
            aria-modal="true"
            className="relative z-10 w-full max-w-md border border-line-strong bg-surface-solid shadow-2xl"
          >
            <div className="px-5 py-4 border-b border-line bg-surface-cell flex items-start justify-between gap-3">
              <div className="space-y-1 min-w-0">
                <h2 className="font-brutal text-sm sm:text-base font-extrabold uppercase text-white">
                  {lang === 'ru' ? 'Персональная скидка клиента' : 'Personal client discount'}
                </h2>
                <div className="font-tech-mono text-xs text-gray-400">
                  {lang === 'ru' ? 'Клиент' : 'Client'}:{' '}
                  <span className="font-bold text-white">{discountTarget.username}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setDiscountTargetId(null)}
                className="h-8 w-8 border border-line-strong bg-surface-void text-gray-400 hover:border-accent hover:text-white flex items-center justify-center shrink-0 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleApplyDiscount} className="p-5 space-y-4 bg-surface-void">
              <div className="space-y-1.5">
                <label
                  htmlFor="client-discount-input"
                  className="font-tech-mono text-[11px] uppercase tracking-wider text-gray-400 block"
                >
                  {lang === 'ru' ? 'Размер скидки (%):' : 'Discount (%):'}
                </label>
                <input
                  id="client-discount-input"
                  type="number"
                  min={0}
                  max={100}
                  step={1}
                  value={discountValue}
                  onChange={(e) => setDiscountValue(e.target.value)}
                  className="w-full border border-line bg-surface-cell px-3.5 py-2.5 font-tech-mono text-sm text-white focus:outline-none focus:border-accent"
                />
                <p className="text-xs text-gray-500 leading-relaxed pt-0.5">
                  {lang === 'ru'
                    ? 'Скидка применяется автоматически при оформлении покупок клиентом.'
                    : 'The discount is applied automatically during checkout.'}
                </p>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-line">
                <button
                  type="button"
                  onClick={() => setDiscountTargetId(null)}
                  className="chamfer-dark px-4 py-2 font-tech-mono text-xs uppercase tracking-wider"
                >
                  {lang === 'ru' ? 'Отмена' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  className="chamfer-orange px-5 py-2 font-tech-mono text-xs uppercase tracking-wider"
                >
                  {lang === 'ru' ? 'Сохранить' : 'Save'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
