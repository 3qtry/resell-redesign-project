import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  Bot,
  Check,
  ExternalLink,
  Image as ImageIcon,
  Sparkles,
} from 'lucide-react';
import { PRODUCTS, VALID_PROMO_CODES } from '../data/storeData';
import { DeliveryBadge, StatusLedBadge } from '../components/ui/DeliveryBadge';
import { CrtMascot } from '../components/mascot/CrtMascot';
import { useDeck } from '../context/DeckContext';

type ProductTab = 'overview' | 'guide' | 'reviews' | 'warranty';

export const ProductDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { setMascotMood, addPurchasedLicense } = useDeck();

  const product = useMemo(() => PRODUCTS.find((p) => p.slug === slug), [slug]);

  const [selectedTariffId, setSelectedTariffId] = useState<string>('');
  const [activeTab, setActiveTab] = useState<ProductTab>('overview');
  const [forumNickname, setForumNickname] = useState<string>('');
  const [promoInput, setPromoInput] = useState<string>('');
  const [paymentMethod, setPaymentMethod] = useState<string>('СБП QR');
  const [tosAccepted, setTosAccepted] = useState<boolean>(true);
  const [formError, setFormError] = useState<string>('');

  useEffect(() => {
    if (product && product.tariffs.length > 0) {
      const firstInStock = product.tariffs.find((t) => t.inStock);
      setSelectedTariffId((firstInStock ?? product.tariffs[0]).id);
      setFormError('');
    }
  }, [product]);

  if (!product) {
    return (
      <div className="py-20 px-6 text-center space-y-4 border-b border-[#222733]">
        <CrtMascot size="compact" moodOverride="sleep" statusLine="ERR_404 :: MODULE_MISSING" />
        <h1 className="font-brutal text-3xl font-extrabold uppercase text-white">
          МОДУЛЬ НЕ НАЙДЕН
        </h1>
        <Link
          to="/catalog"
          className="chamfer-orange px-6 py-3 font-tech-mono text-xs uppercase tracking-widest"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>В КАТАЛОГ</span>
        </Link>
      </div>
    );
  }

  const selectedTariff =
    product.tariffs.find((t) => t.id === selectedTariffId) ?? product.tariffs[0];

  const normalizedPromo = promoInput.trim().toUpperCase();
  const matchedPromo = normalizedPromo ? VALID_PROMO_CODES[normalizedPromo] : undefined;
  const discountAmount = matchedPromo
    ? Math.round((selectedTariff.priceRub * matchedPromo.discountPercent) / 100)
    : 0;
  const finalPriceRub = Math.max(1, selectedTariff.priceRub - discountAmount);

  const handleCheckoutSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTariff.inStock) return;

    if (product.deliveryMethod === 'api' && !forumNickname.trim()) {
      setMascotMood('alert');
      setFormError('Укажите точный никнейм вашего аккаунта на форуме разработчика.');
      return;
    }

    if (!tosAccepted) {
      setFormError('Подтвердите согласие с условиями сервиса.');
      return;
    }

    const orderNum = `FZ-${Math.floor(10000 + Math.random() * 89999)}`;
    const generatedKey =
      product.deliveryMethod === 'api'
        ? `API LINKED → forum_user: ${forumNickname.trim()}`
        : `${product.projectName.slice(0, 4).toUpperCase()}-${Math.random()
            .toString(36)
            .slice(2, 6)
            .toUpperCase()}-V3KEY`;

    addPurchasedLicense({
      id: `lic-${Date.now()}`,
      orderNumber: orderNum,
      productSlug: product.slug,
      productTitle: product.title,
      projectName: product.projectName,
      tariffLabel: selectedTariff.label,
      deliveryMethod: product.deliveryMethod,
      licenseValue: generatedKey,
      purchasedAt: 'Только что',
      expiresAt: `${selectedTariff.days} дн.`,
      isActive: true,
    });

    const params = new URLSearchParams({
      product: product.title,
      tariff: selectedTariff.label,
      amount: String(finalPriceRub),
      gateway: paymentMethod,
      key: generatedKey,
    });
    navigate(`/order/${orderNum}?${params.toString()}`);
  };

  return (
    <div className="w-full">
      {/* Top Breadcrumb Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 sm:px-8 py-2.5 border-b border-[#202530] bg-[#0C0E13] font-tech-mono text-[11px] uppercase">
        <div className="flex items-center gap-1.5 sm:gap-2 text-gray-400 min-w-0">
          <Link to="/catalog" className="hover:text-white shrink-0">
            Каталог
          </Link>
          <span className="shrink-0">/</span>
          <Link
            to={`/project/${product.projectSlug}`}
            className="text-[#D44B1E] hover:underline shrink-0"
          >
            {product.projectName}
          </Link>
          <span className="shrink-0">/</span>
          <span className="text-gray-200 truncate">{product.title}</span>
        </div>

        <div className="hidden sm:flex items-center gap-3 shrink-0">
          <Link to="/tickets" className="text-gray-400 hover:text-white">
            Поддержка
          </Link>
          <a
            href="https://t.me/resethwid"
            target="_blank"
            rel="noreferrer"
            className="text-[#38B87C] hover:underline"
          >
            @resethwid ↗
          </a>
        </div>
      </div>

      {/* Full-Bleed 12-Column Split Dossier */}
      <div className="grid grid-cols-1 lg:grid-cols-12 border-b border-[#202530]">
        {/* LEFT 7 COLUMNS: PARTNER COVER BANNER + SPECS + TABS */}
        <div className="lg:col-span-7 border-b lg:border-b-0 lg:border-r border-[#202530] min-w-0">
          {/* Dedicated Partner Cover Slot */}
          <div className="relative aspect-[16/9] sm:aspect-[21/9] w-full overflow-hidden border-b border-[#202530] bg-[#08090C]">
            {product.coverImage ? (
              <img src={product.coverImage} alt={product.title} className="h-full w-full object-cover" />
            ) : (
              <div className="h-full w-full brutal-hatch flex flex-col items-center justify-center gap-2 select-none">
                <div className="flex h-10 w-10 sm:h-12 sm:w-12 items-center justify-center border border-[#262D3C] bg-[#0D0F14] text-gray-500">
                  <ImageIcon className="h-5 w-5" />
                </div>
                <span className="font-tech-mono text-[10px] uppercase tracking-widest text-gray-600">
                  {product.projectName}
                </span>
              </div>
            )}

            <div className="absolute inset-x-3 top-3 sm:inset-x-4 sm:top-4 z-10 flex flex-wrap items-center justify-between gap-2">
              <StatusLedBadge status={product.status} overMedia />
              <DeliveryBadge method={product.deliveryMethod} overMedia />
            </div>

            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-[#0D0F14] via-[#0D0F14]/60 to-transparent"
            />
          </div>

          {/* Solid Dark Title Block */}
          <div className="p-4 sm:p-8 border-b border-[#202530] bg-[#0D0F14] space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 font-tech-mono text-[11px] uppercase">
              <span className="text-gray-400">{product.projectName}</span>
              <span className="text-[#C9942E]">
                ★ {product.rating.toFixed(1)} ({product.reviewsCount})
              </span>
            </div>
            <h1 className="heading-page font-extrabold uppercase text-white">{product.title}</h1>
            <p className="text-xs sm:text-sm text-gray-400 leading-relaxed">
              {product.shortSubtitle}
            </p>
          </div>

          {/* 4 Flush Technical Spec Cells */}
          <div className="grid grid-cols-2 sm:grid-cols-4 divide-x divide-y sm:divide-y-0 divide-[#202530] border-b border-[#202530] bg-[#090A0D] font-tech-mono">
            {[
              ['Система', product.specs.os],
              ['Процессор', product.specs.cpu],
              ['Выдача', product.specs.deliverySpeed],
              ['Тип / Спуфер', product.specs.spoofer],
            ].map(([k, v]) => (
              <div key={k} className="p-3.5 sm:p-4 space-y-1 min-w-0">
                <span className="text-[10px] uppercase text-gray-500 block">{k}</span>
                <span className="text-[11px] sm:text-xs font-bold text-gray-200 block break-words">
                  {v}
                </span>
              </div>
            ))}
          </div>

          {/* 4 Clean Content Tabs */}
          <div className="grid grid-cols-2 sm:grid-cols-4 divide-x divide-y sm:divide-y-0 divide-[#202530] border-b border-[#202530] bg-[#0C0E13]">
            {(
              [
                { id: 'overview', label: 'Описание' },
                { id: 'guide', label: 'Инструкция' },
                { id: 'reviews', label: `Отзывы (${product.reviewsCount})` },
                { id: 'warranty', label: 'Гарантии' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-3 py-2.5 sm:px-4 sm:py-3 font-tech-mono text-[11px] sm:text-xs uppercase tracking-wider transition-colors cursor-pointer ${
                  activeTab === tab.id
                    ? 'bg-[#D44B1E] text-black font-bold'
                    : 'text-gray-400 hover:bg-[#151924] hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Active Tab Content Cell */}
          <div className="p-4 sm:p-8 space-y-5 bg-[#090A0D]">
            {activeTab === 'overview' && (
              <>
                <p className="text-xs sm:text-sm text-gray-300 leading-relaxed">
                  {product.description}
                </p>
                <div className="flex flex-wrap gap-1.5 sm:gap-2">
                  {product.highlights.map((h) => (
                    <span
                      key={h}
                      className="border border-[#262D3C] bg-[#0D0F14] px-2.5 py-1 font-tech-mono text-[11px] text-gray-200"
                    >
                      {h}
                    </span>
                  ))}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 border border-[#202530] divide-y sm:divide-y-0 sm:divide-x divide-[#202530]">
                  {product.features.map((f) => (
                    <div key={f.title} className="p-4 sm:p-5 bg-[#0D0F14] space-y-1.5">
                      <h3 className="heading-card font-bold uppercase text-white">{f.title}</h3>
                      <p className="text-xs text-gray-400 leading-relaxed">{f.description}</p>
                    </div>
                  ))}
                </div>
              </>
            )}

            {activeTab === 'guide' && (
              <div className="space-y-4">
                <div className="divide-y divide-[#202530] border border-[#202530]">
                  {product.activationSteps.map((step, i) => (
                    <div key={step} className="p-3.5 sm:p-4 bg-[#0D0F14] flex items-start gap-3">
                      <span className="bg-[#D44B1E] px-2 py-0.5 font-tech-mono text-[11px] font-bold text-black shrink-0">
                        0{i + 1}
                      </span>
                      <p className="text-xs sm:text-sm text-gray-300 leading-relaxed">{step}</p>
                    </div>
                  ))}
                </div>
                <div className="border-l-2 border-[#4E95B8] bg-[#0D0F14] p-4 text-xs text-gray-300 leading-relaxed">
                  <strong className="font-tech-mono text-[#6CB2D4] block mb-1 uppercase">
                    Примечание:
                  </strong>
                  {product.developerNote}
                </div>
              </div>
            )}

            {activeTab === 'reviews' && (
              <div className="border border-[#202530] bg-[#0D0F14] p-4 sm:p-5 space-y-2">
                <div className="flex items-center justify-between font-tech-mono text-xs">
                  <span className="text-white font-bold">Подтверждённый заказ</span>
                  <span className="text-[#C9942E]">★★★★★ 5.0</span>
                </div>
                <p className="text-xs sm:text-sm text-gray-400 leading-relaxed">
                  Оплата по СБП прошла моментально, ключ появился в хранилище и в Telegram-боте
                  меньше чем за 20 секунд.
                </p>
              </div>
            )}

            {activeTab === 'warranty' && (
              <div className="grid grid-cols-1 sm:grid-cols-3 border border-[#202530] divide-y sm:divide-y-0 sm:divide-x divide-[#202530]">
                {[
                  ['100% валидность', 'Автоматическая замена или полный возврат при нерабочем ключе.'],
                  ['Заморозка времени', 'Компенсация времени подписки при техработах проекта.'],
                  ['Поддержка 24/7', 'Сброс HWID и помощь с запуском в тикетах и @resethwid.'],
                ].map(([t, d]) => (
                  <div key={t} className="p-4 bg-[#0D0F14] space-y-1">
                    <h4 className="font-brutal text-xs sm:text-sm font-bold uppercase text-[#38B87C]">
                      {t}
                    </h4>
                    <p className="text-xs text-gray-400 leading-relaxed">{d}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* RIGHT 5 COLUMNS: FOCUSED CHECKOUT PANEL (ZERO OVERLAPPING BADGES) */}
        <aside className="lg:col-span-5 bg-[#0B0D12] p-4 sm:p-8 space-y-5 min-w-0">
          <div className="pb-3.5 border-b border-[#202530]">
            <h2 className="heading-section font-extrabold uppercase text-white">
              Оформление заказа
            </h2>
            <p className="text-xs text-gray-400 mt-0.5">
              Выберите длительность подписки и удобный способ оплаты
            </p>
          </div>

          {/* Tariff Selector */}
          <div className="space-y-2">
            <span className="font-tech-mono text-[11px] uppercase text-gray-400 block">
              Тариф:
            </span>
            <div className="border border-[#202530] divide-y divide-[#202530]">
              {product.tariffs.map((tariff) => {
                const selected = tariff.id === selectedTariff.id;
                return (
                  <button
                    key={tariff.id}
                    type="button"
                    onClick={() => {
                      setSelectedTariffId(tariff.id);
                      setMascotMood(tariff.inStock ? 'money' : 'sleep');
                      setFormError('');
                    }}
                    className={`w-full px-3.5 sm:px-4 py-3 text-left flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                      selected
                        ? 'bg-[#B84118] text-white font-bold'
                        : 'bg-[#0D0F14] text-gray-200 hover:bg-[#151923]'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="font-brutal text-xs sm:text-sm uppercase truncate">
                        {tariff.label}
                      </div>
                      <div
                        className={`font-tech-mono text-[10px] ${
                          selected ? 'text-white/80' : 'text-gray-500'
                        }`}
                      >
                        {tariff.days} дн.
                      </div>
                    </div>

                    <div className="text-right font-tech-mono space-y-1 shrink-0">
                      <div className="text-sm sm:text-base font-bold whitespace-nowrap">
                        {tariff.priceRub} ₽
                      </div>
                      <span
                        className={`inline-block border px-1.5 sm:px-2 py-0.5 text-[9px] sm:text-[10px] uppercase whitespace-nowrap ${
                          tariff.inStock
                            ? 'bg-[#0B1711] border-[#1F573C] text-[#38B87C]'
                            : 'bg-[#1A0D10] border-[#5E2530] text-[#D96B78]'
                        }`}
                      >
                        {tariff.inStock ? 'В наличии' : 'Нет в наличии'}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {selectedTariff.inStock ? (
            <form onSubmit={handleCheckoutSubmit} className="space-y-4">
              {product.deliveryMethod === 'api' && (
                <div className="space-y-1.5">
                  <label className="font-tech-mono text-[11px] uppercase text-[#6CB2D4] block">
                    Никнейм на форуме (для автовыдачи): *
                  </label>
                  <input
                    type="text"
                    value={forumNickname}
                    onChange={(e) => {
                      setForumNickname(e.target.value);
                      setFormError('');
                    }}
                    placeholder="Введите точный никнейм..."
                    className="w-full border border-[#4E95B8]/50 bg-[#090A0D] px-3.5 py-2.5 font-tech-mono text-xs sm:text-sm text-white focus:outline-none focus:border-[#4E95B8]"
                  />
                </div>
              )}

              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2 font-tech-mono text-[11px]">
                  <span className="uppercase text-gray-400">Промокод:</span>
                  <button
                    type="button"
                    onClick={() => {
                      setPromoInput('FAYZER10');
                      setMascotMood('love');
                    }}
                    className="text-[#D44B1E] hover:underline cursor-pointer"
                  >
                    FAYZER10 (-10%)
                  </button>
                </div>
                <input
                  type="text"
                  value={promoInput}
                  onChange={(e) => setPromoInput(e.target.value)}
                  placeholder="Введите промокод..."
                  className="w-full border border-[#202530] bg-[#090A0D] px-3.5 py-2.5 font-tech-mono text-xs sm:text-sm text-white focus:outline-none focus:border-[#D44B1E]"
                />
                {matchedPromo && (
                  <p className="font-tech-mono text-[11px] text-[#38B87C] flex items-center gap-1.5">
                    <Sparkles className="h-3.5 w-3.5 shrink-0" />
                    <span>{matchedPromo.label}</span>
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <span className="font-tech-mono text-[11px] uppercase text-gray-400 block">
                  Способ оплаты:
                </span>
                <div className="grid grid-cols-2 gap-2">
                  {['СБП QR', 'Карта РФ (МИР)', 'Visa / MC', 'USDT'].map((gw) => (
                    <button
                      key={gw}
                      type="button"
                      onClick={() => setPaymentMethod(gw)}
                      className={`px-2.5 sm:px-3 py-2 border font-tech-mono text-[11px] uppercase flex items-center justify-between gap-1 cursor-pointer ${
                        paymentMethod === gw
                          ? 'border-[#26A669] bg-[#0B1711] text-[#38B87C]'
                          : 'border-[#202530] bg-[#090A0D] text-gray-400'
                      }`}
                    >
                      <span className="truncate">{gw}</span>
                      {paymentMethod === gw && <Check className="h-3.5 w-3.5 shrink-0" />}
                    </button>
                  ))}
                </div>
              </div>

              <div className="border border-[#202530] bg-[#090A0D] p-3.5 sm:p-4 space-y-2 font-tech-mono text-xs">
                <div className="flex justify-between text-gray-400">
                  <span>Комиссия сервиса:</span>
                  <span className="text-[#38B87C]">0 ₽</span>
                </div>
                {discountAmount > 0 && (
                  <div className="flex justify-between text-[#38B87C]">
                    <span>Скидка ({normalizedPromo}):</span>
                    <span>-{discountAmount} ₽</span>
                  </div>
                )}
                <div className="pt-2 border-t border-[#202530] flex items-baseline justify-between gap-2">
                  <span className="text-gray-300 font-bold uppercase">К оплате:</span>
                  <span className="text-xl sm:text-2xl font-bold text-white whitespace-nowrap">
                    {finalPriceRub} ₽
                  </span>
                </div>
              </div>

              {formError && (
                <div className="border border-[#C44555] bg-[#1A0D10] p-3 font-tech-mono text-xs text-[#D96B78] flex items-center gap-2">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              <label className="flex items-start gap-2.5 text-xs text-gray-400 cursor-pointer">
                <input
                  type="checkbox"
                  checked={tosAccepted}
                  onChange={(e) => setTosAccepted(e.target.checked)}
                  className="mt-0.5 h-4 w-4 accent-[#D44B1E]"
                />
                <span>
                  Согласен с{' '}
                  <Link to="/page/tos" className="text-white underline hover:text-[#D44B1E]">
                    пользовательским соглашением
                  </Link>{' '}
                  и моментальной выдачей лицензии.
                </span>
              </label>

              <button
                type="submit"
                className="chamfer-orange w-full py-3.5 sm:py-4 font-tech-mono text-xs uppercase tracking-wider"
              >
                <span>Оплатить {finalPriceRub} ₽ ↗</span>
              </button>
            </form>
          ) : (
            <div className="border border-[#D44B1E]/50 bg-[#090A0D] p-5 text-center space-y-4">
              <CrtMascot size="compact" moodOverride="sleep" statusLine="POOL_EMPTY :: [X_X]" />
              <div className="space-y-1">
                <h3 className="heading-card font-extrabold uppercase text-white">
                  Ключи этого тарифа закончились
                </h3>
                <p className="text-xs text-gray-400">
                  Включите уведомление о пополнении в Telegram-боте:
                </p>
              </div>

              <a
                href={`https://t.me/resellltdbot?start=${product.restockTelegramId ?? 'sub_restock'}`}
                target="_blank"
                rel="noreferrer"
                className="chamfer-orange w-full py-3 font-tech-mono text-[11px] sm:text-xs uppercase tracking-wider"
              >
                <Bot className="h-4 w-4" />
                <span>Уведомить в @resellltdbot</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
};
