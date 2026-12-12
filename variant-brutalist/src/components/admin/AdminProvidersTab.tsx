import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Check,
  Layers,
  Pencil,
  Plus,
  Power,
  RefreshCw,
  Trash2,
  Wifi,
  X,
} from 'lucide-react';
import type {
  AdminLang,
  AdminProviderCurrency,
  AdminProviderIntegration,
  AdminProviderRow,
} from '../../types/admin';
import {
  ADMIN_INITIAL_PROVIDERS,
  ADMIN_PROJECT_BINDINGS,
} from '../../data/adminData';
import { BrutalistSelect, type BrutalistSelectOption } from '../ui/BrutalistSelect';

interface AdminProvidersTabProps {
  lang: AdminLang;
  onNavigateToCatalog: () => void;
}

export const AdminProvidersTab: React.FC<AdminProvidersTabProps> = ({
  lang,
  onNavigateToCatalog,
}) => {
  const [providers, setProviders] = useState<AdminProviderRow[]>(ADMIN_INITIAL_PROVIDERS);
  const [pingResult, setPingResult] = useState<Record<string, 'checking' | 'ok'>>({});

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [nameInput, setNameInput] = useState('');
  const [enabledInput, setEnabledInput] = useState(true);
  const [integrationInput, setIntegrationInput] =
    useState<AdminProviderIntegration>('xenforo');
  const [forumUrlInput, setForumUrlInput] = useState('');
  const [insecureSslInput, setInsecureSslInput] = useState(false);
  const [apiKeyInput, setApiKeyInput] = useState('');
  const [botUserIdInput, setBotUserIdInput] = useState('1');
  const [groupsInput, setGroupsInput] = useState('');
  const [groupLabelsInput, setGroupLabelsInput] = useState('');
  const [currencyInput, setCurrencyInput] = useState<AdminProviderCurrency>('EUR');

  useEffect(() => {
    if (!modalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setModalOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [modalOpen]);

  const integrationOptions: Array<BrutalistSelectOption<AdminProviderIntegration>> = useMemo(
    () => [
      {
        value: 'xenforo',
        label:
          lang === 'ru'
            ? 'XenForo REST API (Автовыдача подписок)'
            : 'XenForo REST API (Auto subscriptions)',
      },
      {
        value: 'manual',
        label:
          lang === 'ru'
            ? 'Ручная выдача / Пул ключей (Manual)'
            : 'Manual delivery / Key pool',
      },
    ],
    [lang]
  );

  const currencyOptions: Array<BrutalistSelectOption<AdminProviderCurrency>> = useMemo(
    () => [
      { value: 'EUR', label: 'EUR (€)' },
      { value: 'RUB', label: 'RUB (₽)' },
      { value: 'USD', label: 'USD ($)' },
    ],
    []
  );

  const openCreateModal = () => {
    setEditingId(null);
    setNameInput('');
    setEnabledInput(true);
    setIntegrationInput('xenforo');
    setForumUrlInput('');
    setInsecureSslInput(false);
    setApiKeyInput('');
    setBotUserIdInput('1');
    setGroupsInput('');
    setGroupLabelsInput('');
    setCurrencyInput('EUR');
    setModalOpen(true);
  };

  const openEditModal = (prov: AdminProviderRow) => {
    setEditingId(prov.id);
    setNameInput(prov.name);
    setEnabledInput(prov.enabled);
    setIntegrationInput(prov.integration);
    setForumUrlInput(prov.forumUrl ?? '');
    setInsecureSslInput(Boolean(prov.insecureSsl));
    setApiKeyInput(prov.apiKey ?? '');
    setBotUserIdInput(prov.botUserId ?? '1');
    setGroupsInput(prov.defaultGroups ?? '');
    setGroupLabelsInput(prov.groupLabels);
    setCurrencyInput(prov.currency);
    setModalOpen(true);
  };

  const handleSaveProvider = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedName = nameInput.trim();
    if (!cleanedName) return;

    const payload: Omit<AdminProviderRow, 'id' | 'linkedProjects'> = {
      name: cleanedName,
      enabled: enabledInput,
      integration: integrationInput,
      forumUrl: integrationInput === 'xenforo' ? forumUrlInput.trim() || null : null,
      defaultGroups: groupsInput.trim() || null,
      groupLabels: groupLabelsInput,
      currency: currencyInput,
      insecureSsl: insecureSslInput,
      apiKey: apiKeyInput.trim() || undefined,
      botUserId: botUserIdInput.trim() || '1',
    };

    if (editingId) {
      setProviders((prev) =>
        prev.map((p) => (p.id === editingId ? { ...p, ...payload } : p))
      );
    } else {
      setProviders((prev) => [
        {
          id: `prov-${Date.now()}`,
          linkedProjects: [],
          ...payload,
        },
        ...prev,
      ]);
    }
    setModalOpen(false);
  };

  const handleToggleEnabled = (id: string) => {
    setProviders((prev) =>
      prev.map((p) => (p.id === id ? { ...p, enabled: !p.enabled } : p))
    );
  };

  const handleCheckConnection = (id: string) => {
    setPingResult((prev) => ({ ...prev, [id]: 'checking' }));
    window.setTimeout(() => {
      setPingResult((prev) => ({ ...prev, [id]: 'ok' }));
      window.setTimeout(() => {
        setPingResult((prev) => {
          const next = { ...prev };
          delete next[id];
          return next;
        });
      }, 2000);
    }, 500);
  };

  const handleDelete = (id: string) => {
    setProviders((prev) => prev.filter((p) => p.id !== id));
  };

  const handleLoadGroupsDemo = () => {
    setGroupsInput('5, 7');
    setGroupLabelsInput('5: VIP Подписка\n7: Resell');
  };

  return (
    <div className="w-full">
      {/* =====================================================================
          1. HEADER
          ===================================================================== */}
      <section className="px-4 sm:px-6 lg:px-8 py-4 sm:py-5 border-b border-line bg-surface-cell flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <Layers className="h-4 w-4 text-accent-text shrink-0" />
          <h1 className="heading-page font-extrabold uppercase text-white">
            {lang === 'ru' ? 'Поставщики и интеграции API' : 'Suppliers & API'}
          </h1>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="chamfer-orange px-4 sm:px-5 py-2.5 font-tech-mono text-[11px] sm:text-xs uppercase tracking-wider whitespace-nowrap shrink-0"
        >
          <Plus className="h-4 w-4 shrink-0" />
          <span>{lang === 'ru' ? 'Подключить поставщика' : 'Connect supplier'}</span>
        </button>
      </section>

      {/* =====================================================================
          2. CONNECTED PROVIDERS TABLE (COMPACT ICON ACTIONS — NO SCROLLBAR!)
          ===================================================================== */}
      <section className="border-b border-line bg-surface-void">
        <div className="px-4 sm:px-6 lg:px-8 py-4 border-b border-line bg-surface-cell flex flex-wrap items-center justify-between gap-3">
          <h2 className="heading-section font-extrabold uppercase text-white">
            {lang === 'ru'
              ? `Список подключенных поставщиков (${providers.length})`
              : `Connected suppliers (${providers.length})`}
          </h2>
        </div>

        {/* Desktop Table — Compact Icon Buttons Fit Cleanly Without Scrollbar */}
        <div className="hidden lg:block">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-line bg-surface-subtle font-tech-mono text-[10px] uppercase tracking-wider text-gray-400">
                <th className="px-6 lg:px-8 py-3 font-medium">
                  {lang === 'ru' ? 'Поставщик' : 'Supplier'}
                </th>
                <th className="px-3 py-3 font-medium">
                  {lang === 'ru' ? 'Статус' : 'Status'}
                </th>
                <th className="px-3 py-3 font-medium">
                  {lang === 'ru' ? 'Интеграция' : 'Type'}
                </th>
                <th className="px-3 py-3 font-medium">
                  {lang === 'ru' ? 'URL форума' : 'Forum URL'}
                </th>
                <th className="px-3 py-3 font-medium">
                  {lang === 'ru' ? 'Валюта' : 'Cur.'}
                </th>
                <th className="px-3 py-3 font-medium">
                  {lang === 'ru' ? 'Проекты' : 'Projects'}
                </th>
                <th className="px-6 lg:px-8 py-3 font-medium text-right">
                  {lang === 'ru' ? 'Действия' : 'Actions'}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {providers.map((prov) => {
                const ping = pingResult[prov.id];
                return (
                  <tr
                    key={prov.id}
                    className="hover:bg-surface-hover/50 transition-colors font-tech-mono text-xs"
                  >
                    <td className="px-6 lg:px-8 py-3.5">
                      <div className="font-sans text-[13px] font-bold text-white">
                        {prov.name}
                      </div>
                      <div className="text-[10px] text-gray-500">
                        {lang === 'ru' ? 'Группы' : 'Groups'}:{' '}
                        {prov.defaultGroups ?? (lang === 'ru' ? 'не заданы' : 'none')}
                      </div>
                    </td>

                    <td className="px-3 py-3.5 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center gap-1.5 border px-2 py-0.5 text-[10px] uppercase tracking-wider ${
                          prov.enabled
                            ? 'border-[#1F573C] bg-[#0B1711] text-[#38B87C]'
                            : 'border-line-strong bg-surface-cell text-gray-400'
                        }`}
                      >
                        <span
                          className={`h-1.5 w-1.5 ${
                            prov.enabled ? 'bg-[#26A669]' : 'bg-gray-500'
                          }`}
                        />
                        {prov.enabled
                          ? lang === 'ru'
                            ? 'Включен'
                            : 'Enabled'
                          : lang === 'ru'
                            ? 'Выкл.'
                            : 'Off'}
                      </span>
                    </td>

                    <td className="px-3 py-3.5 whitespace-nowrap">
                      <span className="border border-accent/40 bg-accent/10 px-2 py-0.5 text-[10px] uppercase text-accent-text">
                        {prov.integration === 'xenforo' ? 'XENFORO API' : 'MANUAL'}
                      </span>
                    </td>

                    <td className="px-3 py-3.5 max-w-[200px] truncate">
                      {prov.forumUrl ? (
                        <a
                          href={prov.forumUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="text-accent-text hover:underline"
                        >
                          {prov.forumUrl}
                        </a>
                      ) : (
                        <span className="text-gray-600">
                          {lang === 'ru' ? '— не указан —' : '— none —'}
                        </span>
                      )}
                    </td>

                    <td className="px-3 py-3.5 whitespace-nowrap">
                      <span className="border border-[#1F573C] bg-[#0B1711] px-2 py-0.5 text-[10px] font-bold text-[#38B87C]">
                        {prov.currency}
                      </span>
                    </td>

                    <td className="px-3 py-3.5 whitespace-nowrap">
                      {prov.linkedProjects.length > 0 ? (
                        <div className="flex flex-wrap gap-1">
                          {prov.linkedProjects.map((proj) => (
                            <span
                              key={proj}
                              className="border border-[#4E95B8]/40 bg-[#4E95B8]/10 px-2 py-0.5 text-[10px] uppercase text-[#6CB2D4]"
                            >
                              {proj}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <span className="text-[11px] text-gray-500">
                          {lang === 'ru' ? 'Нет привязанных' : 'Unbound'}
                        </span>
                      )}
                    </td>

                    <td className="px-6 lg:px-8 py-3.5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleToggleEnabled(prov.id)}
                          title={
                            prov.enabled
                              ? lang === 'ru'
                                ? 'Отключить поставщика'
                                : 'Disable supplier'
                              : lang === 'ru'
                                ? 'Включить поставщика'
                                : 'Enable supplier'
                          }
                          aria-label={
                            prov.enabled
                              ? lang === 'ru'
                                ? 'Отключить'
                                : 'Disable'
                              : lang === 'ru'
                                ? 'Включить'
                                : 'Enable'
                          }
                          className={`h-8 w-8 border flex items-center justify-center transition-colors cursor-pointer ${
                            prov.enabled
                              ? 'border-[#5E2530] bg-[#1A0D10] hover:border-[#C44555] text-[#E56B7A]'
                              : 'border-[#1F573C] bg-[#0B1711] hover:border-[#26A669] text-[#38B87C]'
                          }`}
                        >
                          <Power className="h-3.5 w-3.5" />
                        </button>

                        <button
                          type="button"
                          onClick={() => handleCheckConnection(prov.id)}
                          title={
                            lang === 'ru' ? 'Проверить связь' : 'Check connection'
                          }
                          aria-label={
                            lang === 'ru' ? 'Проверить связь' : 'Check connection'
                          }
                          className="h-8 w-8 border border-[#1F573C] bg-[#0B1711] hover:border-[#26A669] text-[#38B87C] flex items-center justify-center transition-colors cursor-pointer"
                        >
                          {ping === 'checking' ? (
                            <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                          ) : ping === 'ok' ? (
                            <Check className="h-3.5 w-3.5" />
                          ) : (
                            <Wifi className="h-3.5 w-3.5" />
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => openEditModal(prov)}
                          title={lang === 'ru' ? 'Редактировать' : 'Edit'}
                          aria-label={lang === 'ru' ? 'Редактировать' : 'Edit'}
                          className="h-8 w-8 border border-line-strong bg-surface-cell hover:border-accent text-gray-200 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDelete(prov.id)}
                          title={lang === 'ru' ? 'Удалить' : 'Delete'}
                          aria-label={lang === 'ru' ? 'Удалить' : 'Delete'}
                          className="h-8 w-8 border border-[#5E2530] bg-surface-void hover:border-[#C44555] hover:bg-[#1A0D10] text-gray-400 hover:text-[#E56B7A] flex items-center justify-center transition-colors cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Mobile / Tablet Cards */}
        <div className="lg:hidden divide-y divide-line">
          {providers.map((prov) => {
            const ping = pingResult[prov.id];
            return (
              <div key={prov.id} className="p-4 space-y-3 font-tech-mono text-xs">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="font-sans text-sm font-bold text-white">{prov.name}</div>
                    <div className="text-[11px] text-accent-text truncate mt-0.5">
                      {prov.forumUrl ?? (lang === 'ru' ? '— не указан —' : '— none —')}
                    </div>
                  </div>
                  <span
                    className={`border px-2 py-0.5 text-[10px] uppercase shrink-0 ${
                      prov.enabled
                        ? 'border-[#1F573C] bg-[#0B1711] text-[#38B87C]'
                        : 'border-line-strong bg-surface-cell text-gray-400'
                    }`}
                  >
                    {prov.enabled
                      ? lang === 'ru'
                        ? 'Включен'
                        : 'Enabled'
                      : lang === 'ru'
                        ? 'Выкл.'
                        : 'Off'}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="border border-accent/40 bg-accent/10 px-2 py-0.5 text-[10px] uppercase text-accent-text">
                    {prov.integration === 'xenforo' ? 'XENFORO API' : 'MANUAL'}
                  </span>
                  <span className="border border-[#1F573C] bg-[#0B1711] px-2 py-0.5 text-[10px] font-bold text-[#38B87C]">
                    {prov.currency}
                  </span>
                  {prov.linkedProjects.map((proj) => (
                    <span
                      key={proj}
                      className="border border-[#4E95B8]/40 bg-[#4E95B8]/10 px-2 py-0.5 text-[10px] uppercase text-[#6CB2D4]"
                    >
                      {proj}
                    </span>
                  ))}
                </div>

                <div className="flex items-center justify-end gap-1.5 pt-1">
                  <button
                    type="button"
                    onClick={() => handleToggleEnabled(prov.id)}
                    className={`h-8 w-8 border flex items-center justify-center cursor-pointer ${
                      prov.enabled
                        ? 'border-[#5E2530] bg-[#1A0D10] text-[#E56B7A]'
                        : 'border-[#1F573C] bg-[#0B1711] text-[#38B87C]'
                    }`}
                  >
                    <Power className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleCheckConnection(prov.id)}
                    className="h-8 w-8 border border-[#1F573C] bg-[#0B1711] text-[#38B87C] flex items-center justify-center cursor-pointer"
                  >
                    {ping === 'checking' ? (
                      <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                    ) : ping === 'ok' ? (
                      <Check className="h-3.5 w-3.5" />
                    ) : (
                      <Wifi className="h-3.5 w-3.5" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => openEditModal(prov)}
                    className="h-8 w-8 border border-line-strong bg-surface-cell text-gray-200 flex items-center justify-center cursor-pointer"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(prov.id)}
                    className="h-8 w-8 border border-[#5E2530] bg-surface-void text-[#E56B7A] flex items-center justify-center cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* =====================================================================
          3. PROJECT-TO-PROVIDER BINDINGS TABLE
          ===================================================================== */}
      <section className="border-b border-line bg-surface-void">
        <div className="px-4 sm:px-6 lg:px-8 py-4 border-b border-line bg-surface-cell space-y-0.5">
          <h2 className="heading-section font-extrabold uppercase text-white">
            {lang === 'ru'
              ? 'Связка проектов магазина с поставщиками'
              : 'Store project bindings'}
          </h2>
          <p className="text-xs text-gray-400">
            {lang === 'ru'
              ? 'Когда проект привязан к поставщику XenForo, все его товары могут использовать автовыдачу через API форума.'
              : 'When a project is bound to a XenForo supplier, all its products support forum API auto-delivery.'}
          </p>
        </div>

        <div className="hidden md:block overflow-x-auto">
          <table className="w-full min-w-[660px] border-collapse text-left">
            <thead>
              <tr className="border-b border-line bg-surface-subtle font-tech-mono text-[10px] sm:text-[11px] uppercase tracking-wider text-gray-400">
                <th className="px-6 lg:px-8 py-3 font-medium">
                  {lang === 'ru' ? 'Проект' : 'Project'}
                </th>
                <th className="px-4 py-3 font-medium">
                  {lang === 'ru' ? 'Связанный поставщик' : 'Linked supplier'}
                </th>
                <th className="px-4 py-3 font-medium">
                  {lang === 'ru' ? 'Товаров в проекте' : 'Products'}
                </th>
                <th className="px-6 lg:px-8 py-3 font-medium text-right">
                  {lang === 'ru' ? 'Действие' : 'Action'}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {ADMIN_PROJECT_BINDINGS.map((row) => (
                <tr
                  key={row.id}
                  className="hover:bg-surface-hover/50 transition-colors font-tech-mono text-xs"
                >
                  <td className="px-6 lg:px-8 py-3.5 font-brutal text-xs sm:text-sm font-bold uppercase text-white">
                    {row.projectName}
                  </td>
                  <td className="px-4 py-3.5">
                    {row.providerName ? (
                      <div className="space-y-0.5">
                        <span className="inline-flex border border-accent/40 bg-accent/10 px-2 py-0.5 text-[10px] uppercase text-accent-text">
                          {row.providerName}
                        </span>
                        {row.providerType && (
                          <span className="block text-[10px] text-gray-500">
                            {row.providerType}
                          </span>
                        )}
                      </div>
                    ) : (
                      <span className="inline-flex border border-[#4E95B8]/35 bg-[#4E95B8]/10 px-2 py-0.5 text-[10px] uppercase text-[#6CB2D4]">
                        {lang === 'ru' ? 'Ручная выдача / Пул ключей' : 'Manual / Key pool'}
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3.5 text-gray-300 whitespace-nowrap">
                    {row.productsCount} {lang === 'ru' ? 'шт.' : 'pcs'}
                  </td>
                  <td className="px-6 lg:px-8 py-3.5 text-right whitespace-nowrap">
                    <button
                      type="button"
                      onClick={onNavigateToCatalog}
                      className="chamfer-dark px-3 py-1.5 font-tech-mono text-[10px] uppercase tracking-wider"
                    >
                      <span>{lang === 'ru' ? 'Настроить в проектах' : 'Configure'}</span>
                      <ArrowRight className="h-3 w-3" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile Project Cards */}
        <div className="md:hidden divide-y divide-line">
          {ADMIN_PROJECT_BINDINGS.map((row) => (
            <div key={row.id} className="p-4 space-y-2.5 font-tech-mono text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="font-brutal text-sm font-bold uppercase text-white">
                  {row.projectName}
                </span>
                <span className="text-gray-400">
                  {row.productsCount} {lang === 'ru' ? 'шт.' : 'pcs'}
                </span>
              </div>
              <div>
                <span className="inline-flex border border-accent/40 bg-accent/10 px-2 py-0.5 text-[10px] uppercase text-accent-text">
                  {row.providerName ??
                    (lang === 'ru' ? 'Ручная выдача / Пул ключей' : 'Manual / Key pool')}
                </span>
              </div>
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={onNavigateToCatalog}
                  className="chamfer-dark px-3 py-1.5 text-[10px] uppercase"
                >
                  <span>{lang === 'ru' ? 'Настроить' : 'Configure'}</span>
                  <ArrowRight className="h-3 w-3" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* =====================================================================
          4. MODAL: CONNECT / EDIT SUPPLIER
          ===================================================================== */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <button
            type="button"
            aria-label={lang === 'ru' ? 'Закрыть' : 'Close'}
            onClick={() => setModalOpen(false)}
            className="fixed inset-0 bg-black/75 backdrop-blur-[2px]"
          />

          <div
            role="dialog"
            aria-modal="true"
            className="relative z-10 w-full max-w-xl max-h-[90vh] flex flex-col border border-line-strong bg-surface-solid shadow-2xl"
          >
            <div className="px-5 py-4 border-b border-line bg-surface-cell flex items-start justify-between gap-3 shrink-0">
              <div className="space-y-0.5">
                <h2 className="font-brutal text-sm sm:text-base font-extrabold uppercase text-white">
                  {editingId
                    ? lang === 'ru'
                      ? 'Редактирование поставщика'
                      : 'Edit supplier'
                    : lang === 'ru'
                      ? 'Подключение нового поставщика'
                      : 'Connect new supplier'}
                </h2>
                <p className="text-xs text-gray-400">
                  {lang === 'ru'
                    ? 'Интеграция с форумным движком для автовыдачи'
                    : 'Forum engine integration for automated delivery'}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="h-8 w-8 border border-line-strong bg-surface-void text-gray-400 hover:border-accent hover:text-white flex items-center justify-center shrink-0 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form
              onSubmit={handleSaveProvider}
              className="p-5 space-y-4 overflow-y-auto bg-surface-void"
            >
              <div className="space-y-1.5">
                <label
                  htmlFor="prov-name-input"
                  className="font-tech-mono text-[11px] uppercase tracking-wider text-gray-400 block"
                >
                  {lang === 'ru' ? 'Название поставщика *' : 'Supplier name *'}
                </label>
                <input
                  id="prov-name-input"
                  type="text"
                  required
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  placeholder={
                    lang === 'ru'
                      ? 'Например: Luminary, Midnight, Victoria'
                      : 'Example: Luminary, Midnight, Victoria'
                  }
                  className="w-full border border-line bg-surface-cell px-3.5 py-2.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-accent"
                />
              </div>

              {/* Active toggle box */}
              <button
                type="button"
                role="checkbox"
                aria-checked={enabledInput}
                onClick={() => setEnabledInput((v) => !v)}
                className="w-full border border-[#1F573C] bg-[#0B1711] px-3.5 py-2.5 flex items-center gap-2.5 text-left cursor-pointer"
              >
                <span
                  className={`h-4 w-4 border flex items-center justify-center shrink-0 ${
                    enabledInput
                      ? 'border-accent bg-accent text-white'
                      : 'border-line-strong bg-surface-void'
                  }`}
                >
                  {enabledInput && <Check className="h-3 w-3 stroke-[3]" />}
                </span>
                <span className="font-tech-mono text-xs uppercase tracking-wider text-[#38B87C]">
                  {lang === 'ru' ? 'Поставщик активен' : 'Supplier enabled'}
                </span>
              </button>

              {/* Integration type */}
              <div className="space-y-1.5">
                <span className="font-tech-mono text-[11px] uppercase tracking-wider text-gray-400 block">
                  {lang === 'ru' ? 'Тип интеграции:' : 'Integration type:'}
                </span>
                <div className="border border-line">
                  <BrutalistSelect
                    ariaLabel={lang === 'ru' ? 'Тип интеграции' : 'Integration type'}
                    value={integrationInput}
                    options={integrationOptions}
                    onChange={setIntegrationInput}
                  />
                </div>
              </div>

              {integrationInput === 'xenforo' && (
                <>
                  <div className="space-y-1.5">
                    <label
                      htmlFor="prov-url-input"
                      className="font-tech-mono text-[11px] uppercase tracking-wider text-gray-400 block"
                    >
                      {lang === 'ru'
                        ? 'URL форума поставщика (с http:// или https://):'
                        : 'Supplier forum URL (http:// or https://):'}
                    </label>
                    <input
                      id="prov-url-input"
                      type="text"
                      value={forumUrlInput}
                      onChange={(e) => setForumUrlInput(e.target.value)}
                      placeholder="https://forum.example.com"
                      className="w-full border border-line bg-surface-cell px-3.5 py-2.5 font-tech-mono text-xs text-white placeholder-gray-500 focus:outline-none focus:border-accent"
                    />
                  </div>

                  {/* Insecure SSL checkbox box */}
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={insecureSslInput}
                    onClick={() => setInsecureSslInput((v) => !v)}
                    className="w-full border border-[#5E2530] bg-[#1A0D10] px-3.5 py-2.5 flex items-center gap-2.5 text-left cursor-pointer"
                  >
                    <span
                      className={`h-4 w-4 border flex items-center justify-center shrink-0 ${
                        insecureSslInput
                          ? 'border-[#C44555] bg-[#C44555] text-white'
                          : 'border-[#5E2530] bg-surface-void'
                      }`}
                    >
                      {insecureSslInput && <Check className="h-3 w-3 stroke-[3]" />}
                    </span>
                    <span className="font-tech-mono text-[11px] text-[#E56B7A]">
                      {lang === 'ru'
                        ? 'Небезопасный режим (отключить проверку SSL-сертификата)'
                        : 'Insecure mode (disable SSL certificate verification)'}
                    </span>
                  </button>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="prov-apikey-input"
                      className="font-tech-mono text-[11px] uppercase tracking-wider text-gray-400 block"
                    >
                      {lang === 'ru'
                        ? 'Ключ API XenForo (Super User):'
                        : 'XenForo Super User API key:'}
                    </label>
                    <input
                      id="prov-apikey-input"
                      type="password"
                      value={apiKeyInput}
                      onChange={(e) => setApiKeyInput(e.target.value)}
                      placeholder={
                        lang === 'ru'
                          ? 'Вставьте сгенерированный API-ключ форума'
                          : 'Paste generated forum API key'
                      }
                      className="w-full border border-line bg-surface-cell px-3.5 py-2.5 font-tech-mono text-xs text-white placeholder-gray-500 focus:outline-none focus:border-accent"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="prov-botid-input"
                      className="font-tech-mono text-[11px] uppercase tracking-wider text-gray-400 block"
                    >
                      {lang === 'ru'
                        ? 'ID форумного аккаунта бота (User ID для ЛС и колокольчика):'
                        : 'Bot forum User ID (for DMs & alerts):'}
                    </label>
                    <input
                      id="prov-botid-input"
                      type="text"
                      value={botUserIdInput}
                      onChange={(e) => setBotUserIdInput(e.target.value)}
                      className="w-full border border-line bg-surface-cell px-3.5 py-2.5 font-tech-mono text-xs text-white focus:outline-none focus:border-accent"
                    />
                  </div>

                  {/* Target XenForo groups box */}
                  <div className="border border-accent/35 bg-accent/5 p-4 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-tech-mono text-[11px] uppercase tracking-wider text-accent-text font-semibold">
                        {lang === 'ru'
                          ? 'Целевые группы подписки XenForo (ID через запятую):'
                          : 'Target XenForo groups (comma-separated IDs):'}
                      </span>
                      <button
                        type="button"
                        onClick={handleLoadGroupsDemo}
                        className="border border-accent/50 bg-accent/15 hover:bg-accent/25 px-2.5 py-1 font-tech-mono text-[10px] uppercase text-accent-text hover:text-white transition-colors cursor-pointer"
                      >
                        {lang === 'ru' ? 'Загрузить группы с форума' : 'Fetch forum groups'}
                      </button>
                    </div>

                    <input
                      type="text"
                      value={groupsInput}
                      onChange={(e) => setGroupsInput(e.target.value)}
                      placeholder={lang === 'ru' ? 'Например: 5 или 5, 8' : 'Example: 5 or 5, 8'}
                      className="w-full border border-line bg-surface-cell px-3 py-2 font-tech-mono text-xs text-white placeholder-gray-500 focus:outline-none focus:border-accent"
                    />

                    <div className="space-y-1">
                      <label
                        htmlFor="prov-grouplabels-input"
                        className="font-tech-mono text-[10px] uppercase tracking-wider text-gray-400 block"
                      >
                        {lang === 'ru'
                          ? 'Метки (названия) групп для подсказок:'
                          : 'Group labels for hints:'}
                      </label>
                      <textarea
                        id="prov-grouplabels-input"
                        rows={3}
                        value={groupLabelsInput}
                        onChange={(e) => setGroupLabelsInput(e.target.value)}
                        placeholder={'5: VIP Подписка\n7: Resell'}
                        className="w-full border border-line bg-surface-cell px-3 py-2 font-tech-mono text-xs text-white placeholder-gray-500 focus:outline-none focus:border-accent resize-y"
                      />
                    </div>
                  </div>
                </>
              )}

              {/* Currency */}
              <div className="space-y-1.5">
                <span className="font-tech-mono text-[11px] uppercase tracking-wider text-gray-400 block">
                  {lang === 'ru' ? 'Валюта расчетов:' : 'Settlement currency:'}
                </span>
                <div className="border border-line">
                  <BrutalistSelect
                    ariaLabel={lang === 'ru' ? 'Валюта расчетов' : 'Settlement currency'}
                    value={currencyInput}
                    options={currencyOptions}
                    onChange={setCurrencyInput}
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-line">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="chamfer-dark px-4 py-2 font-tech-mono text-xs uppercase tracking-wider"
                >
                  {lang === 'ru' ? 'Отмена' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  className="chamfer-orange px-5 py-2 font-tech-mono text-xs uppercase tracking-wider"
                >
                  {editingId
                    ? lang === 'ru'
                      ? 'Сохранить изменения'
                      : 'Save changes'
                    : lang === 'ru'
                      ? 'Сохранить и подключить'
                      : 'Save and connect'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
