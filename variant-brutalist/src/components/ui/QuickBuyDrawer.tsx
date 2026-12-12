import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowUpRight, Bot, Check, ExternalLink, Sparkles, X, Zap } from 'lucide-react';
import { VALID_PROMO_CODES } from '../../data/storeData';
import { useDeck } from '../../context/DeckContext';
import { CrtMascot } from '../mascot/CrtMascot';
import { DeliveryBadge, StatusLedBadge } from './DeliveryBadge';

/**
 * Slide-over Cyber-Brutalist Quick-Checkout Drawer:
 * Lets users configure tariff, API nickname, promo code, and pay directly from any grid cell
 * without navigating away unless they want the full dossier.
 */
export const QuickBuyDrawer: React.FC = () => {
  const { quickBuyProduct, closeQuickBuy, addPurchasedLicense } = useDeck();
  const navigate = useNavigate();

  const [selectedTariffId, setSelectedTariffId] = useState<string>('');
  const [forumNickname, setForumNickname] = useState<string>('');
  const [promoInput, setPromoInput] = useState<string>('');
  const [gateway, setGateway] = useState<string>('СБП QR');
  const [errorText, setErrorText] = useState<string>('');

  useEffect(() => {
    if (quickBuyProduct && quickBuyProduct.tariffs.length > 0) {
      const inStock = quickBuyProduct.tariffs.find((t) => t.inStock);
      setSelectedTariffId((inStock ?? quickBuyProduct.tariffs[0]).id);
      setForumNickname('');
      setPromoInput('');
      setErrorText('');
    }
  }, [quickBuyProduct]);

  if (!quickBuyProduct) return null;

  const selectedTariff =
    quickBuyProduct.tariffs.find((t) => t.id === selectedTariffId) ?? quickBuyProduct.tariffs[0];

  const promoCode = promoInput.trim().toUpperCase();
  const promoObj = promoCode ? VALID_PROMO_CODES[promoCode] : undefined;
  const discount = promoObj
    ? Math.round((selectedTariff.priceRub * promoObj.discountPercent) / 100)
    : 0;
  const totalRub = Math.max(1, selectedTariff.priceRub - discount);

  const handleDeployOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTariff.inStock) return;

    if (quickBuyProduct.deliveryMethod === 'api' && !forumNickname.trim()) {
      setErrorText('Укажите точный никнейм на форуме для API-привязки.');
      return;
    }

    const orderNum = `FZ-${Math.floor(10000 + Math.random() * 89999)}`;
    const issuedKey =
      quickBuyProduct.deliveryMethod === 'api'
        ? `API LINKED → forum_user: ${forumNickname.trim()}`
        : `${quickBuyProduct.projectName.slice(0, 4).toUpperCase()}-${Math.random()
            .toString(36)
            .slice(2, 6)
            .toUpperCase()}-SPINE-V3`;

    addPurchasedLicense({
      id: `lic-${Date.now()}`,
      orderNumber: orderNum,
      productSlug: quickBuyProduct.slug,
      productTitle: quickBuyProduct.title,
      projectName: quickBuyProduct.projectName,
      tariffLabel: selectedTariff.label,
      deliveryMethod: quickBuyProduct.deliveryMethod,
      licenseValue: issuedKey,
      purchasedAt: 'Только что',
      expiresAt: `${selectedTariff.days} дн.`,
      isActive: true,
      priceRub: totalRub,
    });

    const params = new URLSearchParams({
      product: quickBuyProduct.title,
      tariff: selectedTariff.label,
      amount: String(totalRub),
      gateway,
      key: issuedKey,
    });

    closeQuickBuy();
    navigate(`/order/${orderNum}?${params.toString()}`);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Терминал быстрого заказа"
      className="fixed inset-0 z-50 flex justify-end bg-black/75 backdrop-blur-xs"
      onClick={closeQuickBuy}
    >
      <div
        className="h-full w-full max-w-md border-l border-line bg-surface-base flex flex-col justify-between overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div>
          {/* Top Drawer Bar */}
          <div className="flex items-center justify-between px-4 sm:px-5 py-3.5 border-b border-line bg-surface-cell">
            <div className="flex items-center gap-2 font-tech-mono text-xs uppercase tracking-wider text-gray-200 font-bold">
              <Zap className="h-3.5 w-3.5 text-accent-text" />
              <span>Быстрый заказ</span>
            </div>
            <button
              type="button"
              onClick={closeQuickBuy}
              className="border border-line-strong p-1 text-gray-400 hover:border-accent hover:text-white cursor-pointer"
              aria-label="Закрыть панель быстрого заказа"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Product Summary Cell */}
          <div className="p-4 sm:p-5 border-b border-line space-y-2.5 bg-surface-subtle">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <StatusLedBadge status={quickBuyProduct.status} />
              <DeliveryBadge method={quickBuyProduct.deliveryMethod} />
            </div>

            <div>
              <span className="font-tech-mono text-[10px] uppercase tracking-wider text-gray-400 block">
                {quickBuyProduct.projectName}
              </span>
              <h2 className="heading-section font-extrabold text-white mt-0.5">
                {quickBuyProduct.title}
              </h2>
            </div>

            <Link
              to={`/product/${quickBuyProduct.slug}`}
              onClick={closeQuickBuy}
              className="inline-flex items-center gap-1 font-tech-mono text-[11px] uppercase text-[#6CB2D4] hover:underline"
            >
              <span>Описание и инструкция</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {/* Tariff Matrix */}
          <div className="p-4 sm:p-5 space-y-4">
            <div className="space-y-1.5">
              <span className="font-tech-mono text-[11px] uppercase tracking-wider text-gray-400 block">
                Длительность подписки:
              </span>
              <div className="divide-y divide-line border border-line">
                {quickBuyProduct.tariffs.map((t) => {
                  const selected = t.id === selectedTariff.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setSelectedTariffId(t.id)}
                      className={`w-full px-4 py-3 text-left flex items-center justify-between transition-colors cursor-pointer ${
                        selected
                          ? 'bg-accent-row text-white font-bold'
                          : 'bg-surface-cell text-gray-200 hover:bg-surface-hover'
                      }`}
                    >
                      <div>
                        <div className="font-tech-mono text-xs uppercase">{t.label}</div>
                        <div
                          className={`font-tech-mono text-[10px] ${
                            selected ? 'text-white/80' : 'text-gray-500'
                          }`}
                        >
                          {t.days} ДНЕЙ
                        </div>
                      </div>

                      <div className="text-right font-tech-mono space-y-1">
                        <div className="text-sm font-bold">{t.priceRub} RUB</div>
                        <span
                          className={`inline-block border px-1.5 py-0.5 text-[10px] uppercase ${
                            t.inStock
                              ? 'bg-[#0B1711] border-[#1F573C] text-[#38B87C]'
                              : 'bg-[#1A0D10] border-[#5E2530] text-[#D96B78]'
                          }`}
                        >
                          {t.inStock ? '● IN_STOCK' : '[X_X] EMPTY'}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {selectedTariff.inStock ? (
              <form onSubmit={handleDeployOrder} className="space-y-4">
                {quickBuyProduct.deliveryMethod === 'api' && (
                  <div className="space-y-1.5">
                    <label className="font-tech-mono text-[11px] uppercase text-[#4E95B8] block">
                      /02 НИКНЕЙМ НА ФОРУМЕ (API): *
                    </label>
                    <input
                      type="text"
                      value={forumNickname}
                      onChange={(e) => {
                        setForumNickname(e.target.value);
                        setErrorText('');
                      }}
                      placeholder="Точный никнейм..."
                      className="w-full border border-[#4E95B8]/50 bg-surface-cell px-3.5 py-2.5 font-tech-mono text-xs text-white focus:outline-none focus:border-[#4E95B8]"
                    />
                  </div>
                )}

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between font-tech-mono text-[11px]">
                    <span className="uppercase text-gray-400">ПРОМОКОД:</span>
                    <button
                      type="button"
                      onClick={() => setPromoInput('FAYZER10')}
                      className="text-accent-text hover:underline cursor-pointer"
                    >
                      [FAYZER10 -10%]
                    </button>
                  </div>
                  <input
                    type="text"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value)}
                    placeholder="ПРОМОКОД..."
                    className="w-full border border-line bg-surface-cell px-3.5 py-2 font-tech-mono text-xs text-white focus:outline-none focus:border-accent"
                  />
                  {promoObj && (
                    <div className="font-tech-mono text-[10px] text-[#26A669] flex items-center gap-1">
                      <Sparkles className="h-3 w-3" />
                      <span>{promoObj.label}</span>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-1.5">
                  {['СБП QR', 'МИР / РФ', 'Visa / MC', 'USDT'].map((gw) => (
                    <button
                      key={gw}
                      type="button"
                      onClick={() => setGateway(gw)}
                      className={`px-3 py-2 border font-tech-mono text-[11px] uppercase flex items-center justify-between cursor-pointer ${
                        gateway === gw
                          ? 'border-[#26A669] bg-[#26A669]/10 text-[#26A669]'
                          : 'border-line bg-surface-cell text-gray-400'
                      }`}
                    >
                      <span>{gw}</span>
                      {gateway === gw && <Check className="h-3.5 w-3.5" />}
                    </button>
                  ))}
                </div>

                {errorText && (
                  <div className="border border-[#C44555] bg-[#C44555]/10 p-3 font-tech-mono text-xs text-[#D46A78] flex items-center gap-2">
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    <span>{errorText}</span>
                  </div>
                )}

                <div className="border border-line bg-surface-cell p-4 font-tech-mono">
                  <div className="flex items-baseline justify-between">
                    <span className="text-xs uppercase text-gray-400">К ОПЛАТЕ:</span>
                    <span className="text-2xl font-bold text-white">{totalRub} RUB</span>
                  </div>
                </div>

                <button
                  type="submit"
                  className="chamfer-orange w-full py-3.5 font-tech-mono text-xs uppercase tracking-widest"
                >
                  <span>ОПЛАТИТЬ И ПОЛУЧИТЬ КЛЮЧ ↗</span>
                </button>
              </form>
            ) : (
              <div className="border border-accent/50 bg-surface-cell p-5 text-center space-y-3">
                <CrtMascot size="compact" moodOverride="sleep" statusLine="RESTOCK_QUEUE" />
                <p className="font-tech-mono text-xs text-gray-300">
                  КЛЮЧИ ЭТОГО СЛОТА РАСКУПЛЕНЫ. ПОДКЛЮЧИТЕ ПУШ-АЛЕРТ В TELEGRAM:
                </p>
                <a
                  href={`https://t.me/resellltdbot?start=${quickBuyProduct.restockTelegramId ?? 'sub'}`}
                  target="_blank"
                  rel="noreferrer"
                  className="chamfer-orange w-full py-3 font-tech-mono text-xs uppercase tracking-wider"
                >
                  <Bot className="h-4 w-4" />
                  <span>УВЕДОМИТЬ В @RESELLLTDBOT</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            )}
          </div>
        </div>

        <div className="px-5 py-3 border-t border-line bg-surface-base font-tech-mono text-[10px] text-gray-500 flex justify-between">
          <span>100% ГАРАНТИЯ ВАЛИДНОСТИ</span>
          <span>ВЫДАЧА &lt; 60 СЕК</span>
        </div>
      </div>
    </div>
  );
};
