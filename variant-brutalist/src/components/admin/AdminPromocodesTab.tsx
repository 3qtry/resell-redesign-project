import React, { useState } from 'react';
import { AlertCircle, Check, Gift, Plus, Trash2 } from 'lucide-react';
import type { AdminLang, AdminPromocodeItem } from '../../types/admin';
import { ADMIN_INITIAL_PROMOCODES } from '../../data/adminData';

interface AdminPromocodesTabProps {
  lang: AdminLang;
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

export const AdminPromocodesTab: React.FC<AdminPromocodesTabProps> = ({ lang }) => {
  const [promocodes, setPromocodes] = useState<AdminPromocodeItem[]>(ADMIN_INITIAL_PROMOCODES);
  const [codeInput, setCodeInput] = useState('');
  const [percentInput, setPercentInput] = useState('');
  const [fixedInput, setFixedInput] = useState('');
  const [limitInput, setLimitInput] = useState('');
  const [notice, setNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedCode = codeInput.trim().toUpperCase();
    if (!cleanedCode) {
      setNotice({
        type: 'err',
        text: lang === 'ru' ? 'Укажите код промокода.' : 'Enter a promo code.',
      });
      return;
    }

    if (promocodes.some((p) => p.code.toUpperCase() === cleanedCode)) {
      setNotice({
        type: 'err',
        text:
          lang === 'ru'
            ? `Промокод ${cleanedCode} уже существует.`
            : `Promo code ${cleanedCode} already exists.`,
      });
      return;
    }

    const pct = Number(percentInput);
    const fixed = Number(fixedInput);
    const hasPct = Number.isFinite(pct) && pct > 0;
    const hasFixed = Number.isFinite(fixed) && fixed > 0;

    if (!hasPct && !hasFixed) {
      setNotice({
        type: 'err',
        text:
          lang === 'ru'
            ? 'Укажите процент скидки или фиксированную сумму в RUB.'
            : 'Specify a percentage or fixed RUB discount.',
      });
      return;
    }

    if (hasPct && pct > 100) {
      setNotice({
        type: 'err',
        text:
          lang === 'ru'
            ? 'Процент скидки не может превышать 100%.'
            : 'Percentage discount cannot exceed 100%.',
      });
      return;
    }

    const parsedLimit = limitInput.trim() ? Number(limitInput) : null;
    const maxUses =
      parsedLimit !== null && Number.isFinite(parsedLimit) && parsedLimit > 0
        ? Math.round(parsedLimit)
        : null;

    const created: AdminPromocodeItem = {
      id: `promo-${Date.now()}`,
      code: cleanedCode,
      discountType: hasPct ? 'percent' : 'fixed',
      discountValue: hasPct ? pct : fixed,
      usedCount: 0,
      maxUses,
      active: true,
      createdAt: formatDateTime(),
    };

    setPromocodes((prev) => [created, ...prev]);
    setCodeInput('');
    setPercentInput('');
    setFixedInput('');
    setLimitInput('');
    setNotice({
      type: 'ok',
      text:
        lang === 'ru'
          ? `Промокод ${cleanedCode} создан и активирован.`
          : `Promo code ${cleanedCode} created and activated.`,
    });
  };

  const handleDelete = (id: string) => {
    setPromocodes((prev) => prev.filter((p) => p.id !== id));
  };

  return (
    <div className="w-full">
      {/* =====================================================================
          1. HEADER
          ===================================================================== */}
      <section className="px-4 sm:px-6 lg:px-8 py-4 sm:py-5 border-b border-line bg-surface-cell flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <Gift className="h-4 w-4 text-accent-text shrink-0" />
          <h1 className="heading-page font-extrabold uppercase text-white">
            {lang === 'ru' ? 'Управление промокодами' : 'Promo codes'}
          </h1>
        </div>
      </section>

      {/* =====================================================================
          2. CREATE PROMOCODE FORM
          ===================================================================== */}
      <section className="p-4 sm:p-6 lg:p-8 border-b border-line bg-surface-void">
        <form
          onSubmit={handleCreate}
          className="border border-line bg-surface-cell p-4 sm:p-6 space-y-5"
        >
          <div className="flex items-center gap-2">
            <Plus className="h-4 w-4 text-accent-text shrink-0" />
            <h2 className="heading-card font-extrabold uppercase text-white">
              {lang === 'ru' ? 'Создать новый промокод' : 'Create new promo code'}
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5">
            <div className="space-y-1.5">
              <label
                htmlFor="promo-code-input"
                className="font-tech-mono text-[10px] sm:text-[11px] uppercase tracking-wider text-gray-400 block"
              >
                {lang === 'ru' ? 'Код промокода:' : 'Promo code:'}
              </label>
              <input
                id="promo-code-input"
                type="text"
                value={codeInput}
                onChange={(e) => {
                  setCodeInput(e.target.value.toUpperCase());
                  setNotice(null);
                }}
                placeholder="E.G. FAYZER15"
                className="w-full border border-line bg-surface-void px-3.5 py-2.5 font-tech-mono text-xs sm:text-sm uppercase text-white placeholder-gray-500 focus:outline-none focus:border-accent"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="promo-pct-input"
                className="font-tech-mono text-[10px] sm:text-[11px] uppercase tracking-wider text-gray-400 block"
              >
                {lang === 'ru' ? 'Скидка (%):' : 'Discount (%):'}
              </label>
              <input
                id="promo-pct-input"
                type="number"
                min={0}
                max={100}
                step="0.01"
                value={percentInput}
                onChange={(e) => {
                  setPercentInput(e.target.value);
                  if (e.target.value) setFixedInput('');
                  setNotice(null);
                }}
                placeholder="15"
                className="w-full border border-line bg-surface-void px-3.5 py-2.5 font-tech-mono text-xs sm:text-sm text-white placeholder-gray-500 focus:outline-none focus:border-accent"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="promo-fixed-input"
                className="font-tech-mono text-[10px] sm:text-[11px] uppercase tracking-wider text-gray-400 block"
              >
                {lang === 'ru' ? 'Фиксированная скидка (RUB):' : 'Fixed discount (RUB):'}
              </label>
              <input
                id="promo-fixed-input"
                type="number"
                min={0}
                step="0.01"
                value={fixedInput}
                onChange={(e) => {
                  setFixedInput(e.target.value);
                  if (e.target.value) setPercentInput('');
                  setNotice(null);
                }}
                placeholder="0.00"
                className="w-full border border-line bg-surface-void px-3.5 py-2.5 font-tech-mono text-xs sm:text-sm text-white placeholder-gray-500 focus:outline-none focus:border-accent"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="promo-limit-input"
                className="font-tech-mono text-[10px] sm:text-[11px] uppercase tracking-wider text-gray-400 block"
              >
                {lang === 'ru' ? 'Лимит активаций (макс. шт.):' : 'Activation limit:'}
              </label>
              <input
                id="promo-limit-input"
                type="number"
                min={1}
                step={1}
                value={limitInput}
                onChange={(e) => {
                  setLimitInput(e.target.value);
                  setNotice(null);
                }}
                placeholder={lang === 'ru' ? 'Пусто = без ограничений' : 'Empty = unlimited'}
                className="w-full border border-line bg-surface-void px-3.5 py-2.5 font-tech-mono text-xs sm:text-sm text-white placeholder-gray-500 focus:outline-none focus:border-accent"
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
              <Check className="h-4 w-4 shrink-0" />
              <span>
                {lang === 'ru'
                  ? 'Сохранить и активировать промокод'
                  : 'Save and activate promo code'}
              </span>
            </button>
          </div>
        </form>
      </section>

      {/* =====================================================================
          3. ACTIVE PROMOCODES TABLE
          ===================================================================== */}
      <section className="border-b border-line bg-surface-void">
        <div className="px-4 sm:px-6 lg:px-8 py-4 border-b border-line bg-surface-cell flex items-center justify-between gap-3">
          <h2 className="heading-section font-extrabold uppercase text-white">
            {lang === 'ru' ? 'Действующие промокоды' : 'Active promo codes'}
          </h2>
          <span className="border border-accent/40 bg-accent/10 px-2.5 py-0.5 font-tech-mono text-[10px] sm:text-[11px] uppercase text-accent-text whitespace-nowrap">
            {lang === 'ru' ? 'Всего' : 'Total'}: {promocodes.length}
          </span>
        </div>

        <div className="hidden md:block overflow-x-auto">
          <table className="w-full min-w-[660px] border-collapse text-left">
            <thead>
              <tr className="border-b border-line bg-surface-subtle font-tech-mono text-[10px] sm:text-[11px] uppercase tracking-wider text-gray-400">
                <th className="px-6 lg:px-8 py-3 font-medium">
                  {lang === 'ru' ? 'Код' : 'Code'}
                </th>
                <th className="px-4 py-3 font-medium">
                  {lang === 'ru' ? 'Тип скидки' : 'Discount'}
                </th>
                <th className="px-4 py-3 font-medium">
                  {lang === 'ru' ? 'Использовано' : 'Used'}
                </th>
                <th className="px-4 py-3 font-medium">
                  {lang === 'ru' ? 'Статус' : 'Status'}
                </th>
                <th className="px-4 py-3 font-medium">
                  {lang === 'ru' ? 'Дата' : 'Created'}
                </th>
                <th className="px-6 lg:px-8 py-3 font-medium text-right">
                  {lang === 'ru' ? 'Действия' : 'Actions'}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {promocodes.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-6 py-12 text-center font-tech-mono text-xs text-gray-500"
                  >
                    {lang === 'ru' ? 'Промокодов пока нет' : 'No promo codes yet'}
                  </td>
                </tr>
              ) : (
                promocodes.map((promo) => (
                  <tr
                    key={promo.id}
                    className="hover:bg-surface-hover/60 transition-colors font-tech-mono text-xs"
                  >
                    <td className="px-6 lg:px-8 py-3.5 font-bold text-accent-text whitespace-nowrap">
                      {promo.code}
                    </td>
                    <td className="px-4 py-3.5 font-bold text-[#38B87C] whitespace-nowrap">
                      {promo.discountType === 'percent'
                        ? `${promo.discountValue.toFixed(2)}%`
                        : `${promo.discountValue.toFixed(2)} RUB`}
                    </td>
                    <td className="px-4 py-3.5 text-gray-200 whitespace-nowrap">
                      <span className="font-bold text-white">{promo.usedCount}</span>{' '}
                      <span className="text-gray-500">/ {promo.maxUses ?? '∞'}</span>
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <span className="inline-flex items-center gap-1.5 border border-[#1F573C] bg-[#0B1711] px-2 py-0.5 text-[10px] uppercase tracking-wider text-[#38B87C]">
                        <span className="h-1.5 w-1.5 bg-[#26A669]" />
                        {lang === 'ru' ? 'Активен' : 'Active'}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-gray-400 whitespace-nowrap">
                      {promo.createdAt}
                    </td>
                    <td className="px-6 lg:px-8 py-3.5 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => handleDelete(promo.id)}
                        className="border border-[#5E2530] bg-[#1A0D10] hover:border-[#C44555] text-[#E56B7A] px-3 py-1.5 font-tech-mono text-[11px] uppercase tracking-wider transition-colors cursor-pointer"
                      >
                        {lang === 'ru' ? 'Удалить' : 'Delete'}
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Mobile Cards */}
        <div className="md:hidden divide-y divide-line">
          {promocodes.length === 0 ? (
            <div className="px-4 py-12 text-center font-tech-mono text-xs text-gray-500">
              {lang === 'ru' ? 'Промокодов пока нет' : 'No promo codes yet'}
            </div>
          ) : (
            promocodes.map((promo) => (
              <div key={promo.id} className="p-4 space-y-2.5 bg-surface-void font-tech-mono text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-accent-text">{promo.code}</span>
                  <span className="font-bold text-[#38B87C]">
                    {promo.discountType === 'percent'
                      ? `${promo.discountValue.toFixed(2)}%`
                      : `${promo.discountValue.toFixed(2)} RUB`}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2 text-[11px] text-gray-400">
                  <span>
                    {lang === 'ru' ? 'Использовано' : 'Used'}: {promo.usedCount} /{' '}
                    {promo.maxUses ?? '∞'}
                  </span>
                  <span>{promo.createdAt}</span>
                </div>
                <div className="flex items-center justify-between gap-2 pt-1">
                  <span className="inline-flex items-center gap-1.5 border border-[#1F573C] bg-[#0B1711] px-2 py-0.5 text-[10px] uppercase text-[#38B87C]">
                    <span className="h-1.5 w-1.5 bg-[#26A669]" />
                    {lang === 'ru' ? 'Активен' : 'Active'}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleDelete(promo.id)}
                    className="h-8 px-3 border border-[#5E2530] bg-[#1A0D10] text-[#E56B7A] inline-flex items-center gap-1.5 text-[10px] uppercase cursor-pointer"
                  >
                    <Trash2 className="h-3 w-3" />
                    <span>{lang === 'ru' ? 'Удалить' : 'Delete'}</span>
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
};
