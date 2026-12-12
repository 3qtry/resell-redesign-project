import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Hash,
  Plus,
  TrendingUp,
  Wallet,
  X,
} from 'lucide-react';
import type {
  AdminLang,
  AdminWithdrawalRequest,
  WithdrawalMethod,
  WithdrawalStatus,
} from '../../types/admin';
import { ADMIN_WITHDRAWAL_AVAILABLE_RUB } from '../../data/adminData';
import { BrutalistSelect, type BrutalistSelectOption } from '../ui/BrutalistSelect';

interface AdminWithdrawalsTabProps {
  lang: AdminLang;
}

const WITHDRAWAL_METHOD_LABELS: Record<WithdrawalMethod, { ru: string; en: string }> = {
  sbp: {
    ru: 'СБП (Номер телефона + Банк)',
    en: 'SBP (Phone number + Bank)',
  },
  ru_card: {
    ru: 'Банковская карта РФ (МИР/Visa/MasterCard)',
    en: 'RU Bank Card (MIR/Visa/MasterCard)',
  },
  usdt: {
    ru: 'USDT (TRC-20 / TON)',
    en: 'USDT (TRC-20 / TON)',
  },
  ltc: {
    ru: 'Litecoin (LTC)',
    en: 'Litecoin (LTC)',
  },
  yoomoney: {
    ru: 'ЮMoney',
    en: 'YooMoney',
  },
};

function getWithdrawalStatusMeta(status: WithdrawalStatus, lang: AdminLang) {
  switch (status) {
    case 'paid':
      return {
        label: lang === 'ru' ? 'Выплачено' : 'Paid',
        badgeCls: 'border-[#1F573C] bg-[#0B1711] text-[#38B87C]',
        dotCls: 'bg-[#26A669]',
      };
    case 'rejected':
      return {
        label: lang === 'ru' ? 'Отклонено' : 'Rejected',
        badgeCls: 'border-[#5E2530] bg-[#1A0D10] text-[#E56B7A]',
        dotCls: 'bg-[#C44555]',
      };
    case 'pending':
    default:
      return {
        label: lang === 'ru' ? 'На рассмотрении' : 'Pending',
        badgeCls: 'border-[#735619] bg-[#1C160A] text-[#D8A848]',
        dotCls: 'bg-[#C9942E]',
      };
  }
}

function formatDateTime(): string {
  const now = new Date();
  const dd = String(now.getDate()).padStart(2, '0');
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const yyyy = now.getFullYear();
  const hh = String(now.getHours()).padStart(2, '0');
  const min = String(now.getMinutes()).padStart(2, '0');
  return `${dd}.${mm}.${yyyy} ${hh}:${min}`;
}

export const AdminWithdrawalsTab: React.FC<AdminWithdrawalsTabProps> = ({ lang }) => {
  const [requests, setRequests] = useState<AdminWithdrawalRequest[]>([]);
  const [modalOpen, setModalOpen] = useState(false);

  const [amountInput, setAmountInput] = useState('');
  const [method, setMethod] = useState<WithdrawalMethod>('sbp');
  const [requisites, setRequisites] = useState('');
  const [note, setNote] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (!modalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setModalOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [modalOpen]);

  const pendingTotal = useMemo(
    () =>
      requests
        .filter((r) => r.status === 'pending')
        .reduce((acc, r) => acc + r.amountRub, 0),
    [requests]
  );

  const paidTotal = useMemo(
    () =>
      requests
        .filter((r) => r.status === 'paid')
        .reduce((acc, r) => acc + r.amountRub, 0),
    [requests]
  );

  const availableRub = Math.max(0, ADMIN_WITHDRAWAL_AVAILABLE_RUB - pendingTotal - paidTotal);

  const methodOptions: Array<BrutalistSelectOption<WithdrawalMethod>> = useMemo(
    () =>
      (Object.keys(WITHDRAWAL_METHOD_LABELS) as WithdrawalMethod[]).map((key) => ({
        value: key,
        label: lang === 'ru' ? WITHDRAWAL_METHOD_LABELS[key].ru : WITHDRAWAL_METHOD_LABELS[key].en,
      })),
    [lang]
  );

  const openModal = () => {
    setAmountInput('');
    setMethod('sbp');
    setRequisites('');
    setNote('');
    setFormError(null);
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numeric = Number(amountInput.replace(',', '.'));
    if (!Number.isFinite(numeric) || numeric <= 0) {
      setFormError(
        lang === 'ru' ? 'Введите корректную сумму к выводу.' : 'Enter a valid payout amount.'
      );
      return;
    }
    if (numeric > availableRub) {
      setFormError(
        lang === 'ru'
          ? `Сумма превышает доступный остаток (${availableRub.toFixed(2)} RUB).`
          : `Amount exceeds available balance (${availableRub.toFixed(2)} RUB).`
      );
      return;
    }
    if (!requisites.trim()) {
      setFormError(
        lang === 'ru' ? 'Укажите реквизиты получателя.' : 'Enter recipient payment details.'
      );
      return;
    }

    const next: AdminWithdrawalRequest = {
      id: `wd-${Date.now()}`,
      code: `#WD-${Math.floor(100000 + Math.random() * 899999)}`,
      amountRub: numeric,
      method,
      requisites: requisites.trim(),
      note: note.trim(),
      status: 'pending',
      createdAt: formatDateTime(),
    };

    setRequests((prev) => [next, ...prev]);
    setModalOpen(false);
  };

  const kpiCards = [
    {
      key: 'turnover',
      label: lang === 'ru' ? 'ОБОРОТ МОИХ КАТЕГОРИЙ' : 'MY CATEGORIES TURNOVER',
      value: `${ADMIN_WITHDRAWAL_AVAILABLE_RUB.toFixed(2)} RUB`,
      caption: lang === 'ru' ? 'По успешным заказам' : 'From completed orders',
      valueCls: 'text-[#38B87C]',
      accentBarCls: 'bg-[#26A669]',
      icon: <TrendingUp className="h-4 w-4 text-[#38B87C]" />,
    },
    {
      key: 'pending',
      label: lang === 'ru' ? 'ОЖИДАЕТ ВЫВОДА' : 'PENDING PAYOUT',
      value: `${pendingTotal.toFixed(2)} RUB`,
      caption: lang === 'ru' ? 'На рассмотрении' : 'Under review',
      valueCls: 'text-[#D8A848]',
      accentBarCls: 'bg-[#C9942E]',
      icon: <Clock className="h-4 w-4 text-[#D8A848]" />,
    },
    {
      key: 'paid',
      label: lang === 'ru' ? 'ВСЕГО ВЫПЛАЧЕНО' : 'TOTAL PAID OUT',
      value: `${paidTotal.toFixed(2)} RUB`,
      caption: lang === 'ru' ? 'Успешно перечислено' : 'Successfully transferred',
      valueCls: 'text-[#38B87C]',
      accentBarCls: 'bg-[#26A669]',
      icon: <CheckCircle2 className="h-4 w-4 text-[#38B87C]" />,
    },
    {
      key: 'count',
      label: lang === 'ru' ? 'ВСЕГО ЗАПРОСОВ' : 'TOTAL REQUESTS',
      value: String(requests.length),
      caption: lang === 'ru' ? 'В истории операций' : 'In operation history',
      valueCls: 'text-accent-text',
      accentBarCls: 'bg-accent',
      icon: <Hash className="h-4 w-4 text-accent-text" />,
    },
  ];

  return (
    <div className="w-full">
      {/* =====================================================================
          1. HEADER WITH PRIMARY CTA
          ===================================================================== */}
      <section className="px-4 sm:px-6 lg:px-8 py-4 sm:py-5 border-b border-line bg-surface-cell flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <Wallet className="h-4 w-4 text-accent-text shrink-0" />
          <h1 className="heading-page font-extrabold uppercase text-white">
            {lang === 'ru' ? 'Запросы на вывод средств' : 'Withdrawal requests'}
          </h1>
        </div>

        <button
          type="button"
          onClick={openModal}
          className="chamfer-orange px-4 sm:px-5 py-2.5 font-tech-mono text-[11px] sm:text-xs uppercase tracking-wider whitespace-nowrap shrink-0"
        >
          <Plus className="h-4 w-4 shrink-0" />
          <span>{lang === 'ru' ? 'Новая заявка на вывод' : 'New withdrawal'}</span>
        </button>
      </section>

      {/* =====================================================================
          2. 4 KPI CARDS
          ===================================================================== */}
      <section className="p-4 sm:p-6 lg:p-8 border-b border-line bg-surface-void">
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
                <p className="text-[11px] sm:text-xs text-gray-500">{card.caption}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* =====================================================================
          3. WITHDRAWALS HISTORY TABLE
          ===================================================================== */}
      <section className="border-b border-line bg-surface-void">
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full min-w-[700px] border-collapse text-left">
            <thead>
              <tr className="border-b border-line bg-surface-subtle font-tech-mono text-[10px] sm:text-[11px] uppercase tracking-wider text-gray-400">
                <th className="px-6 lg:px-8 py-3 font-medium">ID</th>
                <th className="px-4 py-3 font-medium">
                  {lang === 'ru' ? 'Сумма' : 'Amount'}
                </th>
                <th className="px-4 py-3 font-medium">
                  {lang === 'ru' ? 'Способ' : 'Method'}
                </th>
                <th className="px-4 py-3 font-medium">
                  {lang === 'ru' ? 'Статус' : 'Status'}
                </th>
                <th className="px-6 lg:px-8 py-3 font-medium">
                  {lang === 'ru' ? 'Заметка / Чек' : 'Note / Receipt'}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {requests.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-6 py-12 text-center font-tech-mono text-xs text-gray-500"
                  >
                    {lang === 'ru' ? 'Заявок на вывод пока нет' : 'No withdrawal requests yet'}
                  </td>
                </tr>
              ) : (
                requests.map((req) => {
                  const statusMeta = getWithdrawalStatusMeta(req.status, lang);
                  const methodLabel =
                    lang === 'ru'
                      ? WITHDRAWAL_METHOD_LABELS[req.method].ru
                      : WITHDRAWAL_METHOD_LABELS[req.method].en;
                  return (
                    <tr
                      key={req.id}
                      className="hover:bg-surface-hover/60 transition-colors font-tech-mono text-xs"
                    >
                      <td className="px-6 lg:px-8 py-3.5 whitespace-nowrap">
                        <div className="font-bold text-white">{req.code}</div>
                        <div className="text-[10px] text-gray-500">{req.createdAt}</div>
                      </td>
                      <td className="px-4 py-3.5 font-bold text-[#38B87C] whitespace-nowrap">
                        {req.amountRub.toFixed(2)} RUB
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="font-sans text-[13px] text-gray-200">{methodLabel}</div>
                        <div className="text-[11px] text-gray-400">{req.requisites}</div>
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1.5 border px-2 py-0.5 text-[10px] uppercase tracking-wider ${statusMeta.badgeCls}`}
                        >
                          <span className={`h-1.5 w-1.5 ${statusMeta.dotCls}`} />
                          {statusMeta.label}
                        </span>
                      </td>
                      <td className="px-6 lg:px-8 py-3.5 font-sans text-xs text-gray-400">
                        {req.note || '—'}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Mobile Cards */}
        <div className="md:hidden divide-y divide-line">
          {requests.length === 0 ? (
            <div className="px-4 py-12 text-center font-tech-mono text-xs text-gray-500">
              {lang === 'ru' ? 'Заявок на вывод пока нет' : 'No withdrawal requests yet'}
            </div>
          ) : (
            requests.map((req) => {
              const statusMeta = getWithdrawalStatusMeta(req.status, lang);
              const methodLabel =
                lang === 'ru'
                  ? WITHDRAWAL_METHOD_LABELS[req.method].ru
                  : WITHDRAWAL_METHOD_LABELS[req.method].en;
              return (
                <div key={req.id} className="p-4 space-y-2 bg-surface-void">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-tech-mono text-xs font-bold text-white">{req.code}</span>
                    <span
                      className={`inline-flex items-center gap-1.5 border px-2 py-0.5 font-tech-mono text-[10px] uppercase ${statusMeta.badgeCls}`}
                    >
                      <span className={`h-1.5 w-1.5 ${statusMeta.dotCls}`} />
                      {statusMeta.label}
                    </span>
                  </div>
                  <div className="font-tech-mono text-sm font-bold text-[#38B87C]">
                    {req.amountRub.toFixed(2)} RUB
                  </div>
                  <div className="text-xs text-gray-200">{methodLabel}</div>
                  <div className="font-tech-mono text-[11px] text-gray-400">{req.requisites}</div>
                  {req.note && <div className="text-xs text-gray-500">{req.note}</div>}
                </div>
              );
            })
          )}
        </div>
      </section>

      {/* =====================================================================
          4. MODAL: NEW WITHDRAWAL REQUEST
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
            className="relative z-10 w-full max-w-lg border border-line-strong bg-surface-solid shadow-2xl"
          >
            <div className="px-5 py-4 border-b border-line bg-surface-cell flex items-center justify-between gap-3">
              <h2 className="font-brutal text-sm sm:text-base font-extrabold uppercase text-white">
                {lang === 'ru' ? 'Заявка на вывод средств' : 'Withdrawal request'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="h-8 w-8 border border-line-strong bg-surface-void text-gray-400 hover:border-accent hover:text-white flex items-center justify-center cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-5 space-y-4 bg-surface-void">
              <div className="space-y-1.5">
                <label
                  htmlFor="wd-amount-input"
                  className="font-tech-mono text-[11px] uppercase tracking-wider text-gray-400 block"
                >
                  {lang === 'ru' ? 'Сумма к выводу (RUB) *' : 'Withdrawal amount (RUB) *'}
                </label>
                <input
                  id="wd-amount-input"
                  type="number"
                  min={1}
                  step="0.01"
                  value={amountInput}
                  onChange={(e) => {
                    setAmountInput(e.target.value);
                    setFormError(null);
                  }}
                  placeholder="1000.00"
                  className="w-full border border-line bg-surface-cell px-3.5 py-2.5 font-tech-mono text-sm text-white placeholder-gray-500 focus:outline-none focus:border-accent"
                />
                <span className="font-tech-mono text-[11px] text-[#38B87C] block">
                  {lang === 'ru'
                    ? `Доступно по продажам категорий: ${availableRub.toFixed(2)} RUB`
                    : `Available from category sales: ${availableRub.toFixed(2)} RUB`}
                </span>
              </div>

              <div className="space-y-1.5">
                <span className="font-tech-mono text-[11px] uppercase tracking-wider text-gray-400 block">
                  {lang === 'ru' ? 'Способ выплаты *' : 'Payout method *'}
                </span>
                <div className="border border-line">
                  <BrutalistSelect
                    ariaLabel={lang === 'ru' ? 'Способ выплаты' : 'Payout method'}
                    value={method}
                    options={methodOptions}
                    onChange={setMethod}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="wd-requisites-input"
                  className="font-tech-mono text-[11px] uppercase tracking-wider text-gray-400 block"
                >
                  {lang === 'ru' ? 'Реквизиты получателя *' : 'Recipient details *'}
                </label>
                <input
                  id="wd-requisites-input"
                  type="text"
                  value={requisites}
                  onChange={(e) => {
                    setRequisites(e.target.value);
                    setFormError(null);
                  }}
                  placeholder={
                    lang === 'ru'
                      ? '+7 999 000-00-00 (Тинькофф / Сбер) или номер карты/адрес кошелька'
                      : '+7 999 000-00-00 (Bank) or card number / wallet address'
                  }
                  className="w-full border border-line bg-surface-cell px-3.5 py-2.5 font-tech-mono text-xs sm:text-sm text-white placeholder-gray-500 focus:outline-none focus:border-accent"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="wd-note-input"
                  className="font-tech-mono text-[11px] uppercase tracking-wider text-gray-400 block"
                >
                  {lang === 'ru' ? 'Комментарий / Назначение' : 'Comment / Purpose'}
                </label>
                <textarea
                  id="wd-note-input"
                  rows={3}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder={
                    lang === 'ru'
                      ? 'Например: Вознаграждение за ведение категории CS2'
                      : 'Example: CS2 category management payout'
                  }
                  className="w-full border border-line bg-surface-cell px-3.5 py-2.5 text-xs sm:text-sm text-white placeholder-gray-500 focus:outline-none focus:border-accent resize-y"
                />
              </div>

              {formError && (
                <div className="border border-[#5E2530] bg-[#1A0D10] p-3 font-tech-mono text-xs text-[#E56B7A] flex items-center gap-2">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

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
                  {lang === 'ru' ? 'Отправить заявку' : 'Submit request'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
