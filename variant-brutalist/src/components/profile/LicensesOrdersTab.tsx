import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowUpRight,
  Check,
  Coins,
  Copy,
  CreditCard,
  Globe,
  KeyRound,
  ReceiptText,
  Wallet,
  Zap,
} from 'lucide-react';
import { DeliveryBadge } from '../ui/DeliveryBadge';
import { useDeck } from '../../context/DeckContext';

interface TopUpMethod {
  id: string;
  label: string;
  provider: string;
  meta: string;
  minRub: number;
  maxRub?: number;
  icon: 'zap' | 'card' | 'globe' | 'crypto' | 'platega';
  iconClass: string;
}

const TOPUP_METHODS: TopUpMethod[] = [
  {
    id: 'sbp-payhot',
    label: 'СБП',
    provider: 'PayHot',
    meta: '0% · без лимита',
    minRub: 100,
    icon: 'zap',
    iconClass: 'border-accent/40 bg-accent/15 text-accent-text',
  },
  {
    id: 'rf-cards-payhot',
    label: 'Карты РФ',
    provider: 'PayHot',
    meta: 'МИР · Visa · MC',
    minRub: 100,
    icon: 'card',
    iconClass: 'border-[#4E95B8]/40 bg-[#4E95B8]/15 text-[#6CB2D4]',
  },
  {
    id: 'intl-cards-payhot',
    label: 'Зарубежные карты',
    provider: 'PayHot',
    meta: 'от 500 ₽ · Apple Pay',
    minRub: 500,
    icon: 'globe',
    iconClass: 'border-[#C9942E]/40 bg-[#C9942E]/15 text-[#D8A848]',
  },
  {
    id: 'crypto-payhot',
    label: 'Криптовалюта',
    provider: 'PayHot',
    meta: 'от 1 000 ₽',
    minRub: 1000,
    icon: 'crypto',
    iconClass: 'border-[#26A669]/40 bg-[#26A669]/15 text-[#38B87C]',
  },
  {
    id: 'sbp-cards-platega',
    label: 'СБП и карты РФ',
    provider: 'Platega',
    meta: 'до 9 999 ₽',
    minRub: 100,
    maxRub: 9999,
    icon: 'platega',
    iconClass: 'border-accent/40 bg-accent/15 text-accent-text',
  },
];

const renderMethodIcon = (icon: TopUpMethod['icon']) => {
  switch (icon) {
    case 'zap':
      return <Zap className="h-4 w-4" />;
    case 'globe':
      return <Globe className="h-4 w-4" />;
    case 'crypto':
      return <Coins className="h-4 w-4" />;
    case 'card':
    case 'platega':
    default:
      return <CreditCard className="h-4 w-4" />;
  }
};

export const LicensesOrdersTab: React.FC = () => {
  const { licenses, orders, topUpBalance } = useDeck();

  const [selectedMethodId, setSelectedMethodId] = useState<string>(TOPUP_METHODS[0].id);
  const [amountInput, setAmountInput] = useState<string>('1000');
  const [topUpNotice, setTopUpNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const selectedMethod =
    TOPUP_METHODS.find((m) => m.id === selectedMethodId) ?? TOPUP_METHODS[0];

  const handleTopUpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numeric = Number(amountInput.replace(/\s+/g, ''));

    if (!Number.isFinite(numeric) || numeric <= 0) {
      setTopUpNotice({ type: 'err', text: 'Введите корректную сумму пополнения.' });
      return;
    }

    if (numeric < selectedMethod.minRub) {
      setTopUpNotice({
        type: 'err',
        text: `Минимальная сумма для «${selectedMethod.label}» — ${selectedMethod.minRub.toLocaleString('ru-RU')} ₽.`,
      });
      return;
    }

    if (selectedMethod.maxRub && numeric > selectedMethod.maxRub) {
      setTopUpNotice({
        type: 'err',
        text: `Максимальная сумма для «${selectedMethod.label} (${selectedMethod.provider})» — ${selectedMethod.maxRub.toLocaleString('ru-RU')} ₽.`,
      });
      return;
    }

    topUpBalance(numeric, `${selectedMethod.label} (${selectedMethod.provider})`);
    setTopUpNotice({
      type: 'ok',
      text: `Баланс пополнен на +${Math.round(numeric).toLocaleString('ru-RU')} ₽ через ${selectedMethod.label} (${selectedMethod.provider}).`,
    });
  };

  const copyVal = (id: string, val: string) => {
    void navigator.clipboard.writeText(val);
    setCopiedId(id);
    window.setTimeout(() => setCopiedId(null), 1500);
  };

  return (
    <div className="w-full">
      {/* =====================================================================
          1. ПОПОЛНИТЬ БАЛАНС
          ===================================================================== */}
      <section className="border-b border-line bg-surface-void">
        <div className="px-4 sm:px-8 py-4 border-b border-line bg-surface-cell flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <Wallet className="h-4 w-4 text-accent-text shrink-0" />
            <h2 className="heading-section font-extrabold uppercase text-white">
              Пополнить баланс
            </h2>
          </div>
          <span className="font-tech-mono text-[10px] sm:text-[11px] uppercase tracking-wider text-gray-500">
            Мгновенное зачисление · 24/7
          </span>
        </div>

        <form onSubmit={handleTopUpSubmit} className="p-4 sm:p-8 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {TOPUP_METHODS.map((method) => {
              const active = method.id === selectedMethod.id;
              return (
                <button
                  key={method.id}
                  type="button"
                  onClick={() => {
                    setSelectedMethodId(method.id);
                    setTopUpNotice(null);
                  }}
                  className={`p-4 border text-left transition-colors flex items-start justify-between gap-3 cursor-pointer ${
                    active
                      ? 'border-accent bg-accent-row/40 text-white'
                      : 'border-line bg-surface-cell hover:border-line-strong hover:bg-surface-hover text-gray-200'
                  }`}
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <span
                      className={`h-9 w-9 border flex items-center justify-center shrink-0 ${method.iconClass}`}
                    >
                      {renderMethodIcon(method.icon)}
                    </span>

                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-brutal text-sm font-bold uppercase text-white">
                          {method.label}
                        </span>
                        <span className="border border-line-strong bg-surface-void px-1.5 py-0.5 font-tech-mono text-[9px] uppercase text-gray-400">
                          {method.provider}
                        </span>
                      </div>
                      <span className="font-tech-mono text-[11px] text-gray-400 block">
                        {method.meta}
                      </span>
                    </div>
                  </div>

                  <span
                    aria-hidden="true"
                    className={`mt-1 h-4 w-4 border flex items-center justify-center shrink-0 transition-colors ${
                      active
                        ? 'border-accent bg-accent text-white'
                        : 'border-line-strong bg-surface-void'
                    }`}
                  >
                    {active && <Check className="h-3 w-3" />}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-col sm:flex-row sm:items-stretch gap-3 pt-1">
            <div className="relative flex items-center border border-line-strong bg-surface-inset focus-within:border-accent w-full sm:w-56">
              <input
                type="number"
                min={selectedMethod.minRub}
                max={selectedMethod.maxRub}
                step={1}
                value={amountInput}
                onChange={(e) => {
                  setAmountInput(e.target.value);
                  setTopUpNotice(null);
                }}
                aria-label="Сумма пополнения в рублях"
                placeholder="1000"
                className="w-full bg-transparent px-3.5 py-2.5 font-tech-mono text-sm font-bold text-white placeholder-gray-500 focus:outline-none"
              />
              <span className="pr-3.5 font-tech-mono text-xs text-gray-500 select-none">₽</span>
            </div>

            <button
              type="submit"
              className="chamfer-orange px-6 py-2.5 font-tech-mono text-xs uppercase tracking-wider whitespace-nowrap shrink-0"
            >
              <span>Пополнить</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>

            <div className="flex flex-wrap items-center gap-1.5 sm:ml-auto">
              {[500, 1000, 2500, 5000].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => {
                    setAmountInput(String(preset));
                    setTopUpNotice(null);
                  }}
                  className={`border px-2.5 py-1.5 font-tech-mono text-[11px] transition-colors cursor-pointer whitespace-nowrap ${
                    amountInput === String(preset)
                      ? 'border-accent bg-accent/15 text-white'
                      : 'border-line bg-surface-cell text-gray-400 hover:border-line-strong hover:text-white'
                  }`}
                >
                  {preset.toLocaleString('ru-RU')} ₽
                </button>
              ))}
            </div>
          </div>

          {topUpNotice && (
            <div
              className={`border p-3 font-tech-mono text-xs flex items-center gap-2 ${
                topUpNotice.type === 'ok'
                  ? 'border-[#1F573C] bg-[#0B1711] text-[#38B87C]'
                  : 'border-[#5E2530] bg-[#1A0D10] text-[#D96B78]'
              }`}
            >
              {topUpNotice.type === 'ok' ? (
                <Check className="h-4 w-4 shrink-0" />
              ) : (
                <AlertCircle className="h-4 w-4 shrink-0" />
              )}
              <span>{topUpNotice.text}</span>
            </div>
          )}
        </form>
      </section>

      {/* =====================================================================
          2. ХРАНИЛИЩЕ ЛИЦЕНЗИЙ И КЛЮЧЕЙ
          ===================================================================== */}
      <section className="border-b border-line bg-surface-void">
        <div className="px-4 sm:px-8 py-4 border-b border-line bg-surface-cell flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <KeyRound className="h-4 w-4 text-accent-text shrink-0" />
            <h2 className="heading-section font-extrabold uppercase text-white">
              Хранилище лицензий и ключей
            </h2>
          </div>
          <span className="border border-line-strong bg-surface-void px-2.5 py-0.5 font-tech-mono text-[11px] text-gray-300 shrink-0 whitespace-nowrap">
            {licenses.length} шт.
          </span>
        </div>

        {licenses.length === 0 ? (
          <div className="p-8 sm:p-12 text-center space-y-3">
            <p className="font-tech-mono text-xs sm:text-sm text-gray-400">
              У вас пока нет покупок.
            </p>
            <Link
              to="/catalog"
              className="chamfer-dark px-4 py-2 font-tech-mono text-xs uppercase whitespace-nowrap"
            >
              <span>Перейти в каталог</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2">
            {licenses.map((lic, idx) => (
              <div
                key={lic.id}
                className={`border-b border-line bg-surface-void p-4 sm:p-6 space-y-4 ${
                  idx % 2 === 0 ? 'lg:border-r' : ''
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <span className="font-tech-mono text-[10px] uppercase text-accent-text block truncate">
                      [{lic.projectName}] · ORDER #{lic.orderNumber}
                    </span>
                    <h3 className="heading-card font-extrabold uppercase text-white mt-0.5">
                      {lic.productTitle}
                    </h3>
                    <span className="font-tech-mono text-xs text-gray-400">{lic.tariffLabel}</span>
                  </div>
                  <div className="shrink-0">
                    <DeliveryBadge method={lic.deliveryMethod} />
                  </div>
                </div>

                <div className="border border-line bg-surface-cell p-3 flex items-center justify-between gap-3">
                  <code className="font-tech-mono text-xs text-[#38B87C] truncate">
                    {lic.licenseValue}
                  </code>
                  <button
                    type="button"
                    onClick={() => copyVal(lic.id, lic.licenseValue)}
                    className="chamfer-dark px-3 py-1.5 font-tech-mono text-[11px] uppercase shrink-0 whitespace-nowrap"
                  >
                    {copiedId === lic.id ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-[#38B87C]" />
                        <span>COPIED</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        <span>COPY</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 font-tech-mono text-[11px] text-gray-500">
                  <span>ВЫДАН: {lic.purchasedAt}</span>
                  <span>СРОК: ДО {lic.expiresAt}</span>
                  <Link
                    to={`/product/${lic.productSlug}`}
                    className="text-accent-text hover:underline whitespace-nowrap"
                  >
                    ГАЙД ↗
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* =====================================================================
          3. ИСТОРИЯ ЗАКАЗОВ
          ===================================================================== */}
      <section className="border-b border-line bg-surface-void">
        <div className="px-4 sm:px-8 py-4 border-b border-line bg-surface-cell flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <ReceiptText className="h-4 w-4 text-accent-text shrink-0" />
            <h2 className="heading-section font-extrabold uppercase text-white">История заказов</h2>
          </div>
          <span className="border border-line-strong bg-surface-void px-2.5 py-0.5 font-tech-mono text-[11px] text-gray-300 shrink-0 whitespace-nowrap">
            {orders.length} шт.
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[540px] border-collapse text-left">
            <thead>
              <tr className="border-b border-line bg-surface-subtle font-tech-mono text-[10px] sm:text-[11px] uppercase tracking-wider text-gray-400">
                <th className="px-4 sm:px-8 py-3 font-medium">Заказ</th>
                <th className="px-4 py-3 font-medium">Дата</th>
                <th className="px-4 py-3 font-medium">Сумма</th>
                <th className="px-4 sm:px-8 py-3 font-medium text-right">Статус</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {orders.length === 0 ? (
                <tr>
                  <td
                    colSpan={4}
                    className="px-4 sm:px-8 py-10 text-center font-tech-mono text-xs text-gray-500"
                  >
                    Заказы отсутствуют
                  </td>
                </tr>
              ) : (
                orders.map((ord) => (
                  <tr
                    key={ord.id}
                    className="hover:bg-surface-hover/60 transition-colors font-tech-mono text-xs"
                  >
                    <td className="px-4 sm:px-8 py-3.5">
                      <div className="flex flex-col gap-0.5">
                        <div className="flex items-center gap-2">
                          <span className="text-accent-text font-bold">#{ord.orderNumber}</span>
                          {ord.productSlug ? (
                            <Link
                              to={`/product/${ord.productSlug}`}
                              className="font-brutal text-xs sm:text-sm font-bold uppercase text-white hover:text-accent-hover transition-colors"
                            >
                              {ord.title}
                            </Link>
                          ) : (
                            <span className="font-brutal text-xs sm:text-sm font-bold uppercase text-white">
                              {ord.title}
                            </span>
                          )}
                        </div>
                        <span className="text-[11px] text-gray-500">{ord.subtitle}</span>
                      </div>
                    </td>

                    <td className="px-4 py-3.5 text-gray-400 whitespace-nowrap">{ord.date}</td>

                    <td className="px-4 py-3.5 font-bold text-white whitespace-nowrap">
                      {ord.kind === 'topup' ? '+' : ''}
                      {ord.amountRub.toLocaleString('ru-RU')} ₽
                    </td>

                    <td className="px-4 sm:px-8 py-3.5 text-right whitespace-nowrap">
                      <span
                        className={`inline-flex items-center gap-1.5 border px-2 py-0.5 text-[10px] uppercase ${
                          ord.status === 'pending'
                            ? 'border-[#735619] bg-[#1C160A] text-[#D8A848]'
                            : 'border-[#1F573C] bg-[#0B1711] text-[#38B87C]'
                        }`}
                      >
                        <span
                          className={`h-1.5 w-1.5 ${
                            ord.status === 'pending' ? 'bg-[#C9942E]' : 'bg-[#26A669]'
                          }`}
                        />
                        {ord.status === 'issued'
                          ? 'Выдан'
                          : ord.status === 'paid'
                            ? 'Зачислен'
                            : 'В обработке'}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
