import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Check,
  Copy,
  DollarSign,
  Layers,
} from 'lucide-react';
import type {
  AdminLang,
  AdminSettlementHistoryRow,
  AdminSettlementSupplier,
} from '../../types/admin';
import {
  ADMIN_INITIAL_SETTLEMENT_HISTORY,
  ADMIN_INITIAL_SETTLEMENT_SUPPLIERS,
} from '../../data/adminData';
import { BrutalistSelect, type BrutalistSelectOption } from '../ui/BrutalistSelect';

interface AdminSettlementsTabProps {
  lang: AdminLang;
  onNavigateToProviders: () => void;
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

function shortenTxid(txid: string): string {
  if (txid.length <= 22) return txid;
  return `${txid.slice(0, 10)}...${txid.slice(-8)}`;
}

export const AdminSettlementsTab: React.FC<AdminSettlementsTabProps> = ({
  lang,
  onNavigateToProviders,
}) => {
  const [suppliers, setSuppliers] = useState<AdminSettlementSupplier[]>(
    ADMIN_INITIAL_SETTLEMENT_SUPPLIERS
  );
  const [history, setHistory] = useState<AdminSettlementHistoryRow[]>(
    ADMIN_INITIAL_SETTLEMENT_HISTORY
  );

  const [selectedSupplierId, setSelectedSupplierId] = useState<string>(
    ADMIN_INITIAL_SETTLEMENT_SUPPLIERS[0].id
  );
  const [amountInput, setAmountInput] = useState<string>('8.7');
  const [rateInput, setRateInput] = useState<string>('36.87');
  const [txidInput, setTxidInput] = useState<string>('');
  const [commentInput, setCommentInput] = useState<string>('');
  const [notice, setNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [copiedTxId, setCopiedTxId] = useState<string | null>(null);

  const selectedSupplier = useMemo(
    () => suppliers.find((s) => s.id === selectedSupplierId) ?? suppliers[0],
    [suppliers, selectedSupplierId]
  );

  const supplierOptions: Array<BrutalistSelectOption<string>> = useMemo(
    () =>
      suppliers.map((s) => ({
        value: s.id,
        label: `${s.name} (${lang === 'ru' ? 'Долг' : 'Debt'}: ${s.debtAmount.toFixed(2)} ${
          s.currency
        })`,
      })),
    [suppliers, lang]
  );

  const numericAmount = useMemo(() => {
    const val = Number(amountInput.replace(',', '.'));
    return Number.isFinite(val) && val > 0 ? val : 0;
  }, [amountInput]);

  const numericRate = useMemo(() => {
    const val = Number(rateInput.replace(',', '.'));
    return Number.isFinite(val) && val > 0 ? val : 0;
  }, [rateInput]);

  const calculatedLtc = useMemo(() => {
    if (numericAmount <= 0 || numericRate <= 0) return 0;
    return numericAmount / numericRate;
  }, [numericAmount, numericRate]);

  const handleSelectSupplier = (id: string) => {
    setSelectedSupplierId(id);
    const target = suppliers.find((s) => s.id === id);
    if (target) {
      setAmountInput(target.debtAmount > 0 ? String(target.debtAmount) : '');
    }
    setNotice(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSupplier) return;
    if (numericAmount <= 0) {
      setNotice({
        type: 'err',
        text:
          lang === 'ru'
            ? 'Укажите корректную сумму списания долга.'
            : 'Enter a valid debt write-off amount.',
      });
      return;
    }
    if (numericRate <= 0) {
      setNotice({
        type: 'err',
        text:
          lang === 'ru' ? 'Укажите корректный курс EUR/LTC.' : 'Enter a valid EUR/LTC rate.',
      });
      return;
    }
    const cleanTxid = txidInput.trim();
    if (cleanTxid.length < 8) {
      setNotice({
        type: 'err',
        text:
          lang === 'ru'
            ? 'Введите TXID транзакции в сети Litecoin.'
            : 'Enter the Litecoin transaction TXID.',
      });
      return;
    }

    setSuppliers((prev) =>
      prev.map((s) =>
        s.id === selectedSupplier.id
          ? { ...s, debtAmount: Math.max(0, Number((s.debtAmount - numericAmount).toFixed(2))) }
          : s
      )
    );

    const newRow: AdminSettlementHistoryRow = {
      id: `sh-${Date.now()}`,
      date: formatDateTime(),
      supplierName: selectedSupplier.name,
      writtenOffAmount: numericAmount,
      currency: selectedSupplier.currency,
      sentLtc: calculatedLtc,
      rateEurLtc: numericRate,
      txid: cleanTxid,
      comment: commentInput.trim() || undefined,
    };

    setHistory((prev) => [newRow, ...prev]);
    setTxidInput('');
    setCommentInput('');
    setNotice({
      type: 'ok',
      text:
        lang === 'ru'
          ? `Взаиморасчет с «${selectedSupplier.name}» зафиксирован: -${numericAmount.toFixed(
              2
            )} ${selectedSupplier.currency} (${calculatedLtc.toFixed(6)} LTC).`
          : `Settlement with "${selectedSupplier.name}" recorded: -${numericAmount.toFixed(
              2
            )} ${selectedSupplier.currency} (${calculatedLtc.toFixed(6)} LTC).`,
    });
  };

  const handleCopyTxid = (id: string, txid: string) => {
    void navigator.clipboard.writeText(txid);
    setCopiedTxId(id);
    window.setTimeout(() => setCopiedTxId(null), 1500);
  };

  return (
    <div className="w-full">
      {/* =====================================================================
          1. HEADER
          ===================================================================== */}
      <section className="px-4 sm:px-6 lg:px-8 py-4 sm:py-5 border-b border-line bg-surface-cell flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <DollarSign className="h-4 w-4 text-accent-text shrink-0" />
          <h1 className="heading-page font-extrabold uppercase text-white">
            {lang === 'ru' ? 'Взаиморасчеты с поставщиками' : 'Supplier settlements'}
          </h1>
        </div>

        <button
          type="button"
          onClick={onNavigateToProviders}
          className="chamfer-dark px-3.5 py-2 font-tech-mono text-[10px] sm:text-[11px] uppercase tracking-wider whitespace-nowrap shrink-0"
        >
          <Layers className="h-3.5 w-3.5 text-accent-text shrink-0" />
          <span>
            {lang === 'ru' ? 'Поставщики и XenForo API' : 'Suppliers & XenForo API'}
          </span>
          <ArrowRight className="h-3 w-3 shrink-0" />
        </button>
      </section>

      {/* =====================================================================
          2. 4 SUPPLIER DEBT CARDS + CALCULATOR FORM
          ===================================================================== */}
      <section className="p-4 sm:p-6 lg:p-8 border-b border-line bg-surface-void space-y-6">
        {/* 4 Supplier Debt Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
          {suppliers.map((sup) => {
            const hasDebt = sup.debtAmount > 0;
            const isSelected = sup.id === selectedSupplier?.id;
            return (
              <button
                key={sup.id}
                type="button"
                onClick={() => handleSelectSupplier(sup.id)}
                className={`relative border bg-surface-cell p-4 sm:p-5 text-left flex flex-col justify-between gap-4 transition-colors cursor-pointer border-l-[3px] ${
                  hasDebt ? 'border-l-[#C44555]' : 'border-l-[#26A669]'
                } ${
                  isSelected
                    ? 'border-accent bg-accent/5'
                    : 'border-line hover:border-line-strong'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 space-y-0.5">
                    <div className="font-sans text-sm font-bold text-white leading-snug">
                      {sup.name}
                    </div>
                    <div className="font-tech-mono text-[10px] uppercase text-gray-500">
                      {lang === 'ru' ? 'Тип' : 'Type'}: {sup.type}
                    </div>
                  </div>

                  <span
                    className={`border px-2 py-0.5 font-tech-mono text-[9px] font-bold uppercase tracking-wider shrink-0 whitespace-nowrap ${
                      hasDebt
                        ? 'border-[#5E2530] bg-[#1A0D10] text-[#E56B7A]'
                        : 'border-[#1F573C] bg-[#0B1711] text-[#38B87C]'
                    }`}
                  >
                    {hasDebt
                      ? lang === 'ru'
                        ? 'К выплате'
                        : 'Due'
                      : lang === 'ru'
                        ? 'Закрыто'
                        : 'Settled'}
                  </span>
                </div>

                <div className="space-y-0.5">
                  <span className="font-tech-mono text-[10px] uppercase text-gray-500 block">
                    {lang === 'ru' ? 'Текущий долг:' : 'Current debt:'}
                  </span>
                  <div className="font-tech-mono text-xl font-bold text-white whitespace-nowrap">
                    {sup.debtAmount.toFixed(2)}{' '}
                    <span className="text-xs font-bold text-accent-text">{sup.currency}</span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Calculator & Payout Recording Card */}
        <form
          onSubmit={handleSubmit}
          className="border border-line bg-surface-cell p-4 sm:p-6 space-y-5"
        >
          <h2 className="heading-section font-extrabold uppercase text-white">
            {lang === 'ru'
              ? 'Калькулятор и фиксация выплаты'
              : 'Payout calculator & settlement'}
          </h2>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <span className="font-tech-mono text-[11px] uppercase tracking-wider text-gray-400 block">
                {lang === 'ru' ? 'Поставщик / Проект:' : 'Supplier / Project:'}
              </span>
              <div className="border border-line">
                <BrutalistSelect
                  ariaLabel={lang === 'ru' ? 'Поставщик' : 'Supplier'}
                  value={selectedSupplier?.id ?? ''}
                  options={supplierOptions}
                  onChange={handleSelectSupplier}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="settle-amount-input"
                className="font-tech-mono text-[11px] uppercase tracking-wider text-gray-400 block"
              >
                {lang === 'ru'
                  ? `Сумма списания долга (${selectedSupplier?.currency ?? 'EUR'}):`
                  : `Debt write-off (${selectedSupplier?.currency ?? 'EUR'}):`}
              </label>
              <input
                id="settle-amount-input"
                type="text"
                inputMode="decimal"
                value={amountInput}
                onChange={(e) => {
                  setAmountInput(e.target.value);
                  setNotice(null);
                }}
                placeholder="8.7"
                className="w-full h-[46px] border border-line bg-surface-void px-3.5 font-tech-mono text-sm text-white placeholder-gray-500 focus:outline-none focus:border-accent"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="settle-rate-input"
                className="font-tech-mono text-[11px] uppercase tracking-wider text-gray-400 block"
              >
                {lang === 'ru' ? 'Курс CoinGecko (EUR/LTC):' : 'CoinGecko rate (EUR/LTC):'}
              </label>
              <input
                id="settle-rate-input"
                type="text"
                inputMode="decimal"
                value={rateInput}
                onChange={(e) => {
                  setRateInput(e.target.value);
                  setNotice(null);
                }}
                placeholder="36.87"
                className="w-full h-[46px] border border-line bg-surface-void px-3.5 font-tech-mono text-sm text-white placeholder-gray-500 focus:outline-none focus:border-accent"
              />
            </div>
          </div>

          {/* Live LTC Output Banner */}
          <div className="border border-accent/40 bg-accent/10 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="space-y-0.5">
              <span className="font-tech-mono text-[10px] uppercase tracking-wider text-gray-400 block">
                {lang === 'ru'
                  ? 'Фактическая сумма к отправке в блокчейне:'
                  : 'Actual blockchain transfer amount:'}
              </span>
              <div className="font-tech-mono text-xl sm:text-2xl font-bold text-[#6CB2D4]">
                {calculatedLtc.toFixed(6)} LTC
              </div>
            </div>

            <div className="font-tech-mono text-xs text-gray-400">
              {lang === 'ru' ? 'Долг уменьшится на:' : 'Debt reduction:'}{' '}
              <strong className="text-white">
                {numericAmount.toFixed(2)} {selectedSupplier?.currency ?? 'EUR'}
              </strong>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-[1.6fr_1fr] gap-4">
            <div className="space-y-1.5">
              <label
                htmlFor="settle-txid-input"
                className="font-tech-mono text-[11px] uppercase tracking-wider text-gray-400 block"
              >
                {lang === 'ru'
                  ? 'TXID транзакции в сети Litecoin (обязательно):'
                  : 'Litecoin transaction TXID (required):'}
              </label>
              <input
                id="settle-txid-input"
                type="text"
                value={txidInput}
                onChange={(e) => {
                  setTxidInput(e.target.value);
                  setNotice(null);
                }}
                placeholder="e.g. 4a5e1e4baab89f3a32518a88c31bc87f618f76673e2cc77ab2127b7afdeda33b"
                className="w-full border border-line bg-surface-void px-3.5 py-2.5 font-tech-mono text-xs text-white placeholder-gray-600 focus:outline-none focus:border-accent"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="settle-comment-input"
                className="font-tech-mono text-[11px] uppercase tracking-wider text-gray-400 block"
              >
                {lang === 'ru' ? 'Комментарий к взаиморасчету:' : 'Settlement comment:'}
              </label>
              <input
                id="settle-comment-input"
                type="text"
                value={commentInput}
                onChange={(e) => setCommentInput(e.target.value)}
                placeholder={
                  lang === 'ru'
                    ? 'Например: Частичная выплата за неделю'
                    : 'Example: Weekly partial payout'
                }
                className="w-full border border-line bg-surface-void px-3.5 py-2.5 text-xs sm:text-sm text-white placeholder-gray-600 focus:outline-none focus:border-accent"
              />
            </div>
          </div>

          {notice && (
            <div
              className={`border p-3 font-tech-mono text-xs flex items-center gap-2 ${
                notice.type === 'ok'
                  ? 'border-[#1F573C] bg-[#0B1711] text-[#38B87C]'
                  : 'border-[#5E2530] bg-[#1A0D10] text-[#E56B7A]'
              }`}
            >
              {notice.type === 'ok' ? (
                <Check className="h-4 w-4 shrink-0" />
              ) : (
                <AlertCircle className="h-4 w-4 shrink-0" />
              )}
              <span>{notice.text}</span>
            </div>
          )}

          <div>
            <button
              type="submit"
              className="chamfer-orange px-5 py-2.5 font-tech-mono text-xs uppercase tracking-wider whitespace-nowrap"
            >
              <span>
                {lang === 'ru' ? 'Зафиксировать взаиморасчет' : 'Record settlement'}
              </span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </form>
      </section>

      {/* =====================================================================
          3. DEVELOPER PAYOUT HISTORY TABLE
          ===================================================================== */}
      <section className="border-b border-line bg-surface-void">
        <div className="px-4 sm:px-6 lg:px-8 py-4 border-b border-line bg-surface-cell flex items-center justify-between gap-3">
          <h2 className="heading-section font-extrabold uppercase text-white">
            {lang === 'ru' ? 'История выплат разработчикам' : 'Developer payout history'}
          </h2>
          <span className="border border-line-strong bg-surface-void px-2.5 py-0.5 font-tech-mono text-[10px] sm:text-[11px] text-gray-300">
            {history.length} {lang === 'ru' ? 'шт.' : 'items'}
          </span>
        </div>

        <div className="hidden md:block overflow-x-auto">
          <table className="w-full min-w-[720px] border-collapse text-left">
            <thead>
              <tr className="border-b border-line bg-surface-subtle font-tech-mono text-[10px] sm:text-[11px] uppercase tracking-wider text-gray-400">
                <th className="px-6 lg:px-8 py-3 font-medium">
                  {lang === 'ru' ? 'Дата' : 'Date'}
                </th>
                <th className="px-4 py-3 font-medium">
                  {lang === 'ru' ? 'Поставщик' : 'Supplier'}
                </th>
                <th className="px-4 py-3 font-medium">
                  {lang === 'ru' ? 'Списано долга' : 'Debt written off'}
                </th>
                <th className="px-4 py-3 font-medium">
                  {lang === 'ru' ? 'Отправлено LTC' : 'Sent LTC'}
                </th>
                <th className="px-4 py-3 font-medium">
                  {lang === 'ru' ? 'Курс' : 'Rate'}
                </th>
                <th className="px-6 lg:px-8 py-3 font-medium text-right">TXID</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {history.map((row) => (
                <tr
                  key={row.id}
                  className="hover:bg-surface-hover/50 transition-colors font-tech-mono text-xs"
                >
                  <td className="px-6 lg:px-8 py-3.5 text-gray-400 whitespace-nowrap">
                    {row.date}
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="font-sans text-[13px] font-bold text-white">
                      {row.supplierName}
                    </div>
                    {row.comment && (
                      <div className="font-sans text-[11px] text-gray-500">{row.comment}</div>
                    )}
                  </td>
                  <td className="px-4 py-3.5 font-bold text-[#38B87C] whitespace-nowrap">
                    -{row.writtenOffAmount.toFixed(2)} {row.currency}
                  </td>
                  <td className="px-4 py-3.5 font-bold text-[#6CB2D4] whitespace-nowrap">
                    {row.sentLtc.toFixed(8)} LTC
                  </td>
                  <td className="px-4 py-3.5 text-gray-300 whitespace-nowrap">
                    {row.rateEurLtc.toFixed(4)}
                  </td>
                  <td className="px-6 lg:px-8 py-3.5 text-right whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => handleCopyTxid(row.id, row.txid)}
                      title={row.txid}
                      className="inline-flex items-center gap-1.5 text-gray-400 hover:text-white transition-colors cursor-pointer"
                    >
                      <span>{shortenTxid(row.txid)}</span>
                      {copiedTxId === row.id ? (
                        <Check className="h-3.5 w-3.5 text-[#38B87C]" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile History Cards */}
        <div className="md:hidden divide-y divide-line">
          {history.map((row) => (
            <div key={row.id} className="p-4 space-y-2 font-tech-mono text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="font-sans text-sm font-bold text-white">
                  {row.supplierName}
                </span>
                <span className="text-[11px] text-gray-500">{row.date}</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-[#38B87C]">
                  -{row.writtenOffAmount.toFixed(2)} {row.currency}
                </span>
                <span className="font-bold text-[#6CB2D4]">{row.sentLtc.toFixed(6)} LTC</span>
              </div>
              <div className="flex items-center justify-between gap-2 text-[11px] text-gray-400">
                <span>
                  {lang === 'ru' ? 'Курс' : 'Rate'}: {row.rateEurLtc.toFixed(4)}
                </span>
                <button
                  type="button"
                  onClick={() => handleCopyTxid(row.id, row.txid)}
                  className="inline-flex items-center gap-1 text-gray-300 cursor-pointer"
                >
                  <span>{shortenTxid(row.txid)}</span>
                  {copiedTxId === row.id ? (
                    <Check className="h-3 w-3 text-[#38B87C]" />
                  ) : (
                    <Copy className="h-3 w-3" />
                  )}
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
