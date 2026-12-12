import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Check,
  Copy,
  CreditCard,
  Layers,
  Power,
  ShieldCheck,
} from 'lucide-react';
import type { AdminLang, AdminPaymentGateway } from '../../types/admin';
import { ADMIN_INITIAL_PAYMENT_GATEWAYS } from '../../data/adminData';

interface AdminPaymentsTabProps {
  lang: AdminLang;
  onNavigateToProviders: () => void;
  onNavigateToOrders: () => void;
}

export const AdminPaymentsTab: React.FC<AdminPaymentsTabProps> = ({
  lang,
  onNavigateToProviders,
  onNavigateToOrders,
}) => {
  const [gateways, setGateways] = useState<AdminPaymentGateway[]>(
    ADMIN_INITIAL_PAYMENT_GATEWAYS
  );
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const activeCount = useMemo(
    () => gateways.filter((g) => g.enabled).length,
    [gateways]
  );

  const handleToggleGateway = (id: string) => {
    setGateways((prev) =>
      prev.map((g) => (g.id === id ? { ...g, enabled: !g.enabled } : g))
    );
  };

  const handleToggleTestMode = (id: string) => {
    setGateways((prev) =>
      prev.map((g) => (g.id === id ? { ...g, testMode: !g.testMode } : g))
    );
  };

  const handleCopyWebhook = (id: string, url: string) => {
    void navigator.clipboard.writeText(url);
    setCopiedId(id);
    window.setTimeout(() => setCopiedId(null), 1500);
  };

  return (
    <div className="w-full">
      {/* =====================================================================
          1. HEADER WITH SHORTCUT BUTTONS
          ===================================================================== */}
      <section className="px-4 sm:px-6 lg:px-8 py-4 sm:py-5 border-b border-line bg-surface-cell flex flex-col xl:flex-row xl:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <CreditCard className="h-4 w-4 text-accent-text shrink-0" />
          <h1 className="heading-page font-extrabold uppercase text-white">
            {lang === 'ru' ? 'Управление платёжными провайдерами' : 'Payment gateways'}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onNavigateToProviders}
            className="chamfer-dark px-3 py-2 font-tech-mono text-[10px] sm:text-[11px] uppercase tracking-wider whitespace-nowrap"
          >
            <Layers className="h-3.5 w-3.5 text-accent-text shrink-0" />
            <span>
              {lang === 'ru' ? 'Поставщики и XenForo API' : 'Suppliers & XenForo API'}
            </span>
            <ArrowRight className="h-3 w-3 shrink-0" />
          </button>

          <button
            type="button"
            onClick={onNavigateToOrders}
            className="chamfer-dark px-3 py-2 font-tech-mono text-[10px] sm:text-[11px] uppercase tracking-wider whitespace-nowrap"
          >
            <span>{lang === 'ru' ? 'К заказам' : 'To orders'}</span>
            <ArrowRight className="h-3 w-3 shrink-0" />
          </button>
        </div>
      </section>

      {/* =====================================================================
          2. 4 KPI CARDS
          ===================================================================== */}
      <section className="p-4 sm:p-6 lg:p-8 border-b border-line bg-surface-void space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
          <div className="relative border border-line bg-surface-cell p-4 sm:p-5 space-y-2 overflow-hidden">
            <span aria-hidden="true" className="absolute top-0 left-0 right-0 h-[2px] bg-white/60" />
            <span className="font-tech-mono text-[10px] sm:text-[11px] uppercase tracking-wider text-gray-400 block">
              {lang === 'ru' ? 'Всего платёжных шлюзов' : 'Total gateways'}
            </span>
            <div className="font-tech-mono text-2xl font-bold text-white">
              {gateways.length}
            </div>
            <p className="font-tech-mono text-[11px] text-accent-text">
              Platega, CryptoCloud, ЮKassa, AAIO
            </p>
          </div>

          <div className="relative border border-line bg-surface-cell p-4 sm:p-5 space-y-2 overflow-hidden">
            <span aria-hidden="true" className="absolute top-0 left-0 right-0 h-[2px] bg-[#26A669]" />
            <span className="font-tech-mono text-[10px] sm:text-[11px] uppercase tracking-wider text-gray-400 block">
              {lang === 'ru' ? 'Активно для покупателей' : 'Active for buyers'}
            </span>
            <div className="font-tech-mono text-2xl font-bold text-[#38B87C]">
              {activeCount} {lang === 'ru' ? 'из' : 'of'} {gateways.length}
            </div>
            <p className="text-[11px] sm:text-xs text-gray-500">
              {lang === 'ru'
                ? 'Доступны на чекауте и пополнении'
                : 'Available at checkout & top-up'}
            </p>
          </div>

          <div className="relative border border-line bg-surface-cell p-4 sm:p-5 space-y-2 overflow-hidden">
            <span aria-hidden="true" className="absolute top-0 left-0 right-0 h-[2px] bg-accent" />
            <span className="font-tech-mono text-[10px] sm:text-[11px] uppercase tracking-wider text-gray-400 block">
              {lang === 'ru' ? 'Прием СБП и Карт РФ' : 'SBP & RU cards'}
            </span>
            <div className="font-tech-mono text-2xl font-bold text-accent-text">
              {lang === 'ru' ? '3 провайдера' : '3 providers'}
            </div>
            <p className="text-[11px] sm:text-xs text-gray-500">Platega, ЮKassa, AAIO</p>
          </div>

          <div className="relative border border-line bg-surface-cell p-4 sm:p-5 space-y-2 overflow-hidden">
            <span aria-hidden="true" className="absolute top-0 left-0 right-0 h-[2px] bg-[#4E95B8]" />
            <span className="font-tech-mono text-[10px] sm:text-[11px] uppercase tracking-wider text-gray-400 block">
              {lang === 'ru' ? 'Криптовалютный эквайринг' : 'Crypto acquiring'}
            </span>
            <div className="font-tech-mono text-xl sm:text-2xl font-bold text-[#6CB2D4]">
              USDT / TON / BTC
            </div>
            <p className="text-[11px] sm:text-xs text-gray-500">
              {lang === 'ru' ? 'CryptoCloud (без лимитов)' : 'CryptoCloud (no limits)'}
            </p>
          </div>
        </div>

        {/* =====================================================================
            3. PAYMENT GATEWAY CARDS GRID
            ===================================================================== */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {gateways.map((gw) => (
            <article
              key={gw.id}
              className={`border flex flex-col justify-between bg-surface-cell transition-colors ${
                gw.enabled
                  ? 'border-[#1F573C]/80'
                  : 'border-line opacity-90'
              }`}
            >
              <div className="p-4 sm:p-5 space-y-4">
                {/* Top row: Title, Code, Status */}
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-brutal text-base font-extrabold uppercase text-white">
                        {gw.name}
                      </h2>
                      <span className="border border-accent/40 bg-accent/10 px-1.5 py-0.5 font-tech-mono text-[10px] uppercase text-accent-text">
                        {gw.code}
                      </span>
                    </div>
                    <p className="font-tech-mono text-[11px] text-gray-500 leading-snug">
                      {gw.methodsShort}
                    </p>
                  </div>

                  <span
                    className={`inline-flex items-center gap-1.5 border px-2 py-0.5 font-tech-mono text-[10px] uppercase tracking-wider shrink-0 whitespace-nowrap ${
                      gw.enabled
                        ? 'border-[#1F573C] bg-[#0B1711] text-[#38B87C]'
                        : 'border-line-strong bg-surface-void text-gray-400'
                    }`}
                  >
                    <span
                      className={`h-1.5 w-1.5 ${
                        gw.enabled ? 'bg-[#26A669]' : 'bg-gray-500'
                      }`}
                    />
                    {gw.enabled
                      ? lang === 'ru'
                        ? 'Включен'
                        : 'Enabled'
                      : lang === 'ru'
                        ? 'Отключен'
                        : 'Disabled'}
                  </span>
                </div>

                <p className="text-xs text-gray-300 leading-relaxed">{gw.description}</p>

                {/* API Keys Status Box */}
                {gw.keysConfigured ? (
                  <div className="border border-accent/35 bg-accent/10 px-3 py-2.5 flex items-center gap-2 font-tech-mono text-[11px] text-accent-text">
                    <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
                    <span>
                      {lang === 'ru' ? 'API-ключи настроены' : 'API keys configured'}
                    </span>
                  </div>
                ) : (
                  <div className="border border-[#735619] bg-[#1C160A]/80 px-3 py-2.5 space-y-1">
                    <div className="flex items-center gap-1.5 font-tech-mono text-[11px] font-semibold text-[#D8A848]">
                      <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                      <span>
                        {lang === 'ru'
                          ? 'Отсутствуют ключи в конфигурации (.env):'
                          : 'Missing keys in (.env) config:'}
                      </span>
                    </div>
                    {gw.missingEnvKeys && (
                      <code className="font-tech-mono text-[10px] text-[#D8A848]/85 block break-all">
                        {gw.missingEnvKeys.join(', ')}
                      </code>
                    )}
                  </div>
                )}

                {/* Fee & Max Limit */}
                <div className="grid grid-cols-2 gap-3 border border-line bg-surface-inset p-3">
                  <div className="space-y-0.5">
                    <span className="font-tech-mono text-[10px] uppercase text-gray-500 block">
                      {lang === 'ru' ? 'Комиссия шлюза' : 'Gateway fee'}
                    </span>
                    <span className="font-tech-mono text-sm font-bold text-[#38B87C] block">
                      {gw.feePercent.toFixed(1)}%
                    </span>
                  </div>
                  <div className="space-y-0.5">
                    <span className="font-tech-mono text-[10px] uppercase text-gray-500 block">
                      {lang === 'ru' ? 'Макс. сумма' : 'Max limit'}
                    </span>
                    <span className="font-tech-mono text-sm font-bold text-accent-text block">
                      {gw.maxAmountRub !== null
                        ? `${gw.maxAmountRub.toFixed(1)} ₽`
                        : lang === 'ru'
                          ? 'Без лимита'
                          : 'No limit'}
                    </span>
                  </div>
                </div>

                {/* Webhook URL */}
                <div className="space-y-1.5">
                  <span className="font-tech-mono text-[10px] uppercase tracking-wider text-gray-500 block">
                    {lang === 'ru' ? 'Webhook URL для личного кабинета:' : 'Webhook URL:'}
                  </span>
                  <div className="flex items-stretch gap-1.5">
                    <code className="flex-1 min-w-0 border border-line bg-surface-void px-2.5 py-2 font-tech-mono text-[11px] text-gray-300 truncate">
                      {gw.webhookUrl}
                    </code>
                    <button
                      type="button"
                      onClick={() => handleCopyWebhook(gw.id, gw.webhookUrl)}
                      className="chamfer-dark px-2.5 py-1.5 font-tech-mono text-[10px] uppercase shrink-0"
                    >
                      {copiedId === gw.id ? (
                        <>
                          <Check className="h-3 w-3 text-[#38B87C]" />
                          <span>OK</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3 w-3" />
                          <span>{lang === 'ru' ? 'Копировать' : 'Copy'}</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* PayHot Live / Test Mode Switch */}
                {gw.supportsTestMode && (
                  <div className="border border-line bg-surface-inset p-3 flex flex-wrap items-center justify-between gap-2.5">
                    <div className="space-y-0.5">
                      <span className="font-tech-mono text-[10px] uppercase text-gray-500 block">
                        {lang === 'ru' ? 'Режим обработки платежей' : 'Processing mode'}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1.5 font-tech-mono text-xs font-bold ${
                          gw.testMode ? 'text-[#D8A848]' : 'text-[#38B87C]'
                        }`}
                      >
                        <span
                          className={`h-1.5 w-1.5 ${
                            gw.testMode ? 'bg-[#C9942E]' : 'bg-[#26A669]'
                          }`}
                        />
                        {gw.testMode
                          ? lang === 'ru'
                            ? 'Тестовый режим (Test)'
                            : 'Sandbox mode (Test)'
                          : lang === 'ru'
                            ? 'Боевой режим (Live)'
                            : 'Production (Live)'}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleToggleTestMode(gw.id)}
                      className="chamfer-dark px-2.5 py-1.5 font-tech-mono text-[10px] uppercase tracking-wider"
                    >
                      {gw.testMode
                        ? lang === 'ru'
                          ? 'В боевой режим'
                          : 'Switch to Live'
                        : lang === 'ru'
                          ? 'В тестовый режим'
                          : 'Switch to Test'}
                    </button>
                  </div>
                )}
              </div>

              {/* Card Footer */}
              <div className="px-4 sm:px-5 py-3 border-t border-line bg-surface-subtle/60 flex items-center justify-between gap-3">
                <span className="font-tech-mono text-[11px] text-gray-500">
                  {gw.enabled
                    ? lang === 'ru'
                      ? 'Шлюз активен на сайте'
                      : 'Active on storefront'
                    : lang === 'ru'
                      ? 'Шлюз отключен'
                      : 'Gateway disabled'}
                </span>

                <button
                  type="button"
                  onClick={() => handleToggleGateway(gw.id)}
                  className={`border px-3 py-1.5 font-tech-mono text-[11px] uppercase tracking-wider inline-flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer ${
                    gw.enabled
                      ? 'border-[#5E2530] bg-[#1A0D10] hover:border-[#C44555] text-[#E56B7A]'
                      : 'border-[#1F573C] bg-[#0B1711] hover:border-[#26A669] text-[#38B87C]'
                  }`}
                >
                  <Power className="h-3.5 w-3.5 shrink-0" />
                  <span>
                    {gw.enabled
                      ? lang === 'ru'
                        ? 'Отключить шлюз'
                        : 'Disable gateway'
                      : lang === 'ru'
                        ? 'Включить шлюз'
                        : 'Enable gateway'}
                  </span>
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
};
