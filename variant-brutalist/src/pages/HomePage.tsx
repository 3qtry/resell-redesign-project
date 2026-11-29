import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowUpRight,
  Bot,
  ChevronDown,
  Cpu,
  Grid,
  List,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import { CrtMascot } from '../components/mascot/CrtMascot';
import { InteractiveControlKeys } from '../components/ui/InteractiveControlKeys';
import { BrutalistPartnerWeb } from '../components/ui/BrutalistPartnerWeb';
import { BrutalistProductCell, BrutalistProductRow } from '../components/ui/BrutalistProductCell';
import { CATEGORIES, NEWS_POSTS, PRODUCTS } from '../data/storeData';
import { useDeck } from '../context/DeckContext';

export const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const { openQuickBuy } = useDeck();

  const [viewMode, setViewMode] = useState<'matrix' | 'index'>('matrix');
  const [hoveredControlKey, setHoveredControlKey] = useState<'ctrl' | 'cmd' | null>(null);
  const [newsExpanded, setNewsExpanded] = useState<boolean>(false);

  const featuredProducts = PRODUCTS.slice(0, 6);
  const yukiConfigs = PRODUCTS.filter((p) => p.projectSlug === 'yukicfg').slice(0, 4);

  return (
    <div className="w-full">
      {/* =====================================================================
          HERO POSTER STAGE: LOCKUP-INVARIANT VECTOR STAGE + STRICT PAINT ISOLATION
          ===================================================================== */}
      <section
        style={{ contain: 'layout paint', isolation: 'isolate' }}
        className="relative overflow-hidden border-b border-[#202530] bg-[#090A0D]"
      >
        {/* Subtle Warm Industrial Ambient Glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-75"
          style={{
            background:
              'radial-gradient(circle at 50% 42%, rgba(212, 75, 30, 0.14) 0%, rgba(9, 10, 13, 0) 62%)',
          }}
        />

        {/* Quiet Top Status Bar */}
        <div className="relative z-20 flex flex-wrap items-center justify-between gap-2 px-4 sm:px-8 py-2.5 border-b border-[#202530] bg-[#0B0D12]/80 font-tech-mono text-[10px] sm:text-[11px] uppercase tracking-wider text-gray-400">
          <div className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 bg-[#26A669] shrink-0" />
            <span className="text-gray-300">Официальный реселлер</span>
            <span className="hidden sm:inline text-gray-600">·</span>
            <span className="hidden sm:inline">Автовыдача ключей и подписок 24/7</span>
          </div>
          <span className="text-gray-500 hidden md:inline">Выдача &lt; 60 сек</span>
        </div>

        {/* Poster Centerpiece: Bold Full-Scale Welcome Feature (Zero Pulse, Full Presence on Mobile & Desktop) */}
        <div className="relative py-5 sm:py-6 lg:py-5 px-4 sm:px-8">
          <div
            style={{ isolation: 'isolate' }}
            className="relative w-full lg:h-[315px] xl:h-[342px] flex flex-col justify-between items-center"
          >
            <div
              aria-hidden="true"
              className="gpu-layer-locked pointer-events-none select-none relative lg:absolute lg:top-2 xl:top-2.5 lg:right-[calc(50%+122px)] xl:right-[calc(50%+138px)] z-10 self-start pl-1 lg:pl-0 whitespace-nowrap font-poster-pixel font-black uppercase leading-[0.78] tracking-tight text-[#E5E7EB]/90 text-[76px] sm:text-[120px] lg:text-[148px] xl:text-[176px]"
            >
              FAYZER
            </div>

            <div
              style={{ isolation: 'isolate', willChange: 'transform', backfaceVisibility: 'hidden' }}
              className="relative lg:absolute lg:left-1/2 lg:top-1/2 lg:-translate-x-1/2 lg:-translate-y-1/2 z-20 -mt-9 -mb-9 sm:-mt-12 sm:-mb-12 lg:m-0"
            >
              <CrtMascot size="poster" statusLine="KEY_POOL :: <60S READY" />
            </div>

            <div
              aria-hidden="true"
              className="gpu-layer-locked pointer-events-none select-none relative lg:absolute lg:bottom-2 xl:bottom-2.5 lg:left-[calc(50%+102px)] xl:left-[calc(50%+112px)] z-10 self-end pr-1 lg:pr-0 whitespace-nowrap text-right font-poster-pixel font-black uppercase leading-[0.78] tracking-tight text-[#D44B1E] text-[76px] sm:text-[120px] lg:text-[148px] xl:text-[176px]"
            >
              RESELL
            </div>
          </div>

          {/* Primary Value Proposition & Clean CTAs */}
          <div className="relative z-20 w-full mt-4 lg:mt-5 pt-5 border-t border-[#202530]/80 grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-8 items-end">
            <div className="lg:col-span-7 space-y-3.5">
              <h1 className="heading-hero font-extrabold uppercase text-white max-w-2xl">
                Лицензионные подписки и ключи с моментальной выдачей
              </h1>

              <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
                <Link
                  to="/catalog"
                  className="chamfer-orange px-5 sm:px-6 py-3 font-tech-mono text-[11px] sm:text-xs uppercase tracking-wider whitespace-nowrap"
                >
                  <span>Перейти в каталог</span>
                  <ArrowUpRight className="h-4 w-4" />
                </Link>

                <Link
                  to="/page/faq"
                  className="chamfer-dark px-4 sm:px-5 py-3 font-tech-mono text-[11px] sm:text-xs uppercase tracking-wider whitespace-nowrap"
                >
                  <span>Документация</span>
                </Link>
              </div>

              <div className="flex flex-wrap gap-1.5 pt-0.5">
                {CATEGORIES.slice(1, 7).map((cat) => (
                  <button
                    key={cat.slug}
                    type="button"
                    onClick={() => navigate(`/catalog?category=${cat.slug}`)}
                    className="border border-[#242A38] bg-[#0D0F14] hover:border-[#D44B1E] hover:text-white px-2.5 py-1 font-tech-mono text-[10px] sm:text-[11px] uppercase text-gray-400 transition-colors cursor-pointer"
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5 flex flex-wrap items-center lg:justify-end gap-2.5 sm:gap-3">
              <Link
                to="/page/faq#api-keypool"
                className="chamfer-dark px-4 sm:px-5 py-3 font-tech-mono text-[11px] sm:text-xs uppercase tracking-wider whitespace-nowrap"
              >
                <Cpu className="h-3.5 w-3.5 text-[#4E95B8] shrink-0" />
                <span>API &amp; Key Pool</span>
                <ArrowUpRight className="h-3.5 w-3.5 text-gray-400" />
              </Link>

              <a
                href="https://t.me/resellltdbot"
                target="_blank"
                rel="noreferrer"
                className="chamfer-dark px-4 sm:px-5 py-3 font-tech-mono text-[11px] sm:text-xs uppercase tracking-wider whitespace-nowrap hover:border-[#4E95B8]"
              >
                <Bot className="h-3.5 w-3.5 text-[#38B87C] shrink-0" />
                <span>TG App</span>
                <ArrowUpRight className="h-3.5 w-3.5 text-gray-400" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          SCROLLING NEWS MARQUEE + EXPANDABLE "ПОДРОБНЕЕ" DRAWER (PAINT-ISOLATED)
          ===================================================================== */}
      <section
        aria-label="Лента новостей и обновлений"
        style={{ contain: 'layout paint', isolation: 'isolate' }}
        className="border-b border-[#202530] bg-[#0B0D12]"
      >
        {/* Moving News Ticker Line */}
        <div className="flex items-stretch overflow-hidden bg-[#0C0E13]">
          <div className="hidden sm:flex items-center gap-2 px-4 border-r border-[#202530] bg-[#090A0D] font-tech-mono text-[10px] uppercase tracking-wider text-[#38B87C] shrink-0 z-10">
            <span className="h-1.5 w-1.5 bg-[#26A669]" />
            <span>Обновления</span>
          </div>

          <div className="flex-1 min-w-0 overflow-hidden">
            <div className="news-marquee-track py-2.5">
              {[0, 1].map((pass) => (
                <div
                  key={pass}
                  aria-hidden={pass === 1 ? 'true' : undefined}
                  className="flex items-center shrink-0"
                >
                  {NEWS_POSTS.map((post) => (
                    <button
                      key={`${pass}-${post.slug}`}
                      type="button"
                      onClick={() => setNewsExpanded(true)}
                      className="inline-flex items-center gap-2.5 px-5 font-tech-mono text-[11px] text-gray-300 hover:text-white transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <span className="text-[#D44B1E] font-bold uppercase">[{post.tag}]</span>
                      <span className="text-gray-200 font-medium">{post.title}</span>
                      <span className="text-gray-500">— {post.date}</span>
                      <span className="text-gray-700 pl-3">//</span>
                    </button>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Expandable "Что нового на сайте" Content */}
        {newsExpanded && (
          <div className="border-t border-[#202530] bg-[#090A0D]">
            <div className="flex flex-wrap items-center justify-between gap-2 px-4 sm:px-8 py-3 border-b border-[#202530] bg-[#0D0F14]">
              <span className="font-tech-mono text-[11px] uppercase tracking-wider text-gray-300 font-bold">
                Что нового на сайте
              </span>
              <Link
                to="/news"
                className="font-tech-mono text-[11px] uppercase text-[#D44B1E] hover:underline"
              >
                Все новости ↗
              </Link>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 divide-y lg:divide-y-0 lg:divide-x divide-[#202530]">
              {NEWS_POSTS.map((post) => (
                <div key={post.slug} className="p-4 sm:p-6 flex flex-col justify-between gap-3 bg-[#0B0D12]">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between font-tech-mono text-[10px] uppercase">
                      <span className="text-[#38B87C]">{post.tag}</span>
                      <span className="text-gray-500">{post.date}</span>
                    </div>
                    <h3 className="heading-card font-bold uppercase text-white">{post.title}</h3>
                    <p className="text-xs text-gray-300 leading-relaxed">{post.excerpt}</p>
                    {post.paragraphs[0] && (
                      <p className="text-xs text-gray-400 leading-relaxed">{post.paragraphs[0]}</p>
                    )}
                  </div>

                  <div className="pt-2 border-t border-[#1A1F2B]">
                    <Link
                      to={`/news/${post.slug}`}
                      className="inline-flex items-center gap-1 font-tech-mono text-[11px] uppercase text-[#D44B1E] hover:underline"
                    >
                      <span>Читать полностью</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Below-Ticker Toggle Bar ("Подробнее" / "Свернуть") */}
        <div className="border-t border-[#1C212D] bg-[#0A0C10] flex justify-center">
          <button
            type="button"
            aria-expanded={newsExpanded}
            onClick={() => setNewsExpanded((prev) => !prev)}
            className="w-full sm:w-auto px-6 py-1.5 inline-flex items-center justify-center gap-1.5 font-tech-mono text-[11px] uppercase tracking-wider text-gray-400 hover:text-white transition-colors cursor-pointer"
          >
            <span>{newsExpanded ? 'Свернуть' : 'Подробнее'}</span>
            <ChevronDown
              className={`h-3.5 w-3.5 text-[#D44B1E] transition-transform duration-200 ${
                newsExpanded ? 'rotate-180' : ''
              }`}
            />
          </button>
        </div>
      </section>

      {/* =====================================================================
          POPULAR PRODUCTS: CLEAN 3-COLUMN GRID FOCUSED ON ITEMS & PRICES
          ===================================================================== */}
      <section className="relative border-b border-[#202530]">
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-8 py-4 border-b border-[#202530] bg-[#0D0F14]">
          <div>
            <h2 className="heading-section font-extrabold uppercase text-white">
              Популярные товары
            </h2>
            <p className="text-xs text-gray-400 mt-0.5 hidden sm:block">
              Актуальные подписки, ключи активации и пакеты настроек
            </p>
          </div>

          <div className="flex items-center gap-2">
            <div className="inline-flex border border-[#282F3E] bg-[#090A0D]">
              <button
                type="button"
                onClick={() => setViewMode('matrix')}
                className={`px-2.5 sm:px-3 py-1.5 font-tech-mono text-[10px] sm:text-[11px] uppercase flex items-center gap-1.5 cursor-pointer ${
                  viewMode === 'matrix' ? 'bg-[#D44B1E] text-black font-bold' : 'text-gray-400'
                }`}
              >
                <Grid className="h-3.5 w-3.5" />
                <span>Плитка</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('index')}
                className={`px-2.5 sm:px-3 py-1.5 font-tech-mono text-[10px] sm:text-[11px] uppercase flex items-center gap-1.5 border-l border-[#282F3E] cursor-pointer ${
                  viewMode === 'index' ? 'bg-[#D44B1E] text-black font-bold' : 'text-gray-400'
                }`}
              >
                <List className="h-3.5 w-3.5" />
                <span>Список</span>
              </button>
            </div>

            <Link
              to="/catalog"
              className="chamfer-dark px-3.5 py-1.5 font-tech-mono text-[11px] sm:text-xs uppercase whitespace-nowrap shrink-0"
            >
              <span>КАТАЛОГ</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        {viewMode === 'matrix' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3">
            {featuredProducts.map((prod, idx) => (
              <BrutalistProductCell key={prod.id} product={prod} slotIndex={idx} />
            ))}
          </div>
        ) : (
          <div>
            {PRODUCTS.slice(0, 8).map((prod, idx) => (
              <BrutalistProductRow key={prod.id} product={prod} slotIndex={idx} />
            ))}
          </div>
        )}

        {/* Compact YukiCFG Strip */}
        <div className="grid grid-cols-1 lg:grid-cols-12 border-t border-[#202530] bg-[#0B0D12]">
          <div className="lg:col-span-4 p-4 sm:p-6 border-b lg:border-b-0 lg:border-r border-[#202530] flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <img
                src={`${import.meta.env.BASE_URL}assets/3d/badge-manual.png`}
                alt="YukiCFG"
                className="h-10 w-10 sm:h-11 sm:w-11 object-contain shrink-0"
              />
              <div className="min-w-0">
                <span className="font-tech-mono text-[10px] uppercase text-[#C9942E] block">
                  Готовые пресеты · от 99 ₽
                </span>
                <h3 className="heading-card font-extrabold uppercase text-white truncate">
                  Пакеты YukiCFG
                </h3>
              </div>
            </div>

            <Link
              to="/project/yukicfg"
              className="chamfer-dark px-3 py-1.5 font-tech-mono text-[11px] uppercase whitespace-nowrap shrink-0"
            >
              Все 8 ↗
            </Link>
          </div>

          <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#202530]">
            {yukiConfigs.map((cfg) => (
              <div
                key={cfg.id}
                className="p-4 flex flex-col justify-between gap-2.5 hover:bg-[#121620] transition-colors"
              >
                <div>
                  <span className="font-tech-mono text-[10px] text-gray-500 block mb-1">
                    {cfg.specs.spoofer}
                  </span>
                  <Link
                    to={`/product/${cfg.slug}`}
                    className="font-brutal text-xs sm:text-sm font-bold uppercase text-white hover:text-[#D44B1E] line-clamp-2"
                  >
                    {cfg.title}
                  </Link>
                </div>

                <div className="flex items-center justify-between font-tech-mono pt-2 border-t border-[#1A1F2B]">
                  <span className="text-sm font-bold text-white">{cfg.startingPriceRub} ₽</span>
                  <button
                    type="button"
                    onClick={() => openQuickBuy(cfg)}
                    className="text-[11px] text-[#D44B1E] hover:underline uppercase font-bold cursor-pointer"
                  >
                    Купить ⚡
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =====================================================================
          PARTNER PROJECTS SPIDERWEB
          ===================================================================== */}
      <BrutalistPartnerWeb mode="home" />

      {/* =====================================================================
          CONTROL & AUTOMATION SECTION (CLEAN 2-COLUMN SPLIT, ZERO TECH CLUTTER)
          ===================================================================== */}
      <section className="grid grid-cols-1 lg:grid-cols-12 border-b border-[#202530] bg-[#090A0D]">
        <div className="lg:col-span-5 p-5 sm:p-8 border-b lg:border-b-0 lg:border-r border-[#202530] flex flex-col justify-between">
          <div className="space-y-2 mb-4">
            <span className="font-tech-mono text-[10px] sm:text-xs uppercase tracking-wider text-gray-500 block">
              Как работает выдача
            </span>
            <h2 className="heading-section font-extrabold uppercase text-white">
              Автоматика на каждом этапе покупки
            </h2>
            <p className="text-xs sm:text-sm text-gray-400 leading-relaxed">
              Без ручных переводов и ожидания оператора: от оплаты до получения ключа или роли на
              форуме проходит меньше минуты.
            </p>
          </div>

          <InteractiveControlKeys externalPressedKey={hoveredControlKey} />
        </div>

        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-[#202533]">
          {[
            {
              num: '01',
              keyTarget: 'cmd' as const,
              title: 'Прямое API подключение',
              desc: 'Для проектов с форумной выдачей подписка начисляется напрямую на ваш аккаунт по никнейму сразу после оплаты.',
            },
            {
              num: '02',
              keyTarget: 'ctrl' as const,
              title: 'Защищённый Key Pool',
              desc: 'Ключи проходят предварительную проверку и мгновенно резервируются под ваш заказ в момент транзакции.',
            },
            {
              num: '03',
              keyTarget: 'cmd' as const,
              title: 'Синхронизация с Telegram',
              desc: 'Все купленные ключи, инструкции запуска и история заказов доступны одновременно на сайте и в @resellltdbot.',
            },
            {
              num: '04',
              keyTarget: 'ctrl' as const,
              title: '100% гарантия валидности',
              desc: 'Круглосуточная выдача без выходных, оперативный сброс HWID через тикеты и полная гарантия замены ключа.',
            },
          ].map((row, idx) => (
            <div
              key={row.num}
              onMouseEnter={() => setHoveredControlKey(row.keyTarget)}
              onMouseLeave={() => setHoveredControlKey(null)}
              className={`p-5 sm:p-7 bg-[#0D0F14] hover:bg-[#121620] transition-colors flex flex-col justify-between gap-3 ${
                idx >= 2 ? 'sm:border-t sm:border-[#202530]' : ''
              }`}
            >
              <span className="font-tech-mono text-xs text-[#D44B1E] font-bold">{row.num}</span>
              <div className="space-y-1.5">
                <h3 className="heading-card font-extrabold uppercase text-white">{row.title}</h3>
                <p className="text-xs sm:text-sm text-gray-400 leading-relaxed">{row.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* =====================================================================
          TELEGRAM MINI APP + NEWS LEDGER
          ===================================================================== */}
      <section className="grid grid-cols-1 lg:grid-cols-12 border-b border-[#202530]">
        <div className="lg:col-span-6 p-5 sm:p-8 lg:p-10 border-b lg:border-b-0 lg:border-r border-[#202530] bg-[#0B0D12] flex flex-col justify-between gap-6">
          <div className="space-y-3">
            <span className="font-tech-mono text-[10px] sm:text-xs uppercase tracking-wider text-[#4E95B8] block">
              Telegram Mini App
            </span>

            <h2 className="heading-section font-extrabold uppercase text-white">
              Покупайте в браузере или прямо в Telegram
            </h2>
            <p className="text-xs sm:text-sm text-gray-400 leading-relaxed">
              Единый профиль без паролей, быстрый доступ к купленным ключам и уведомления о
              пополнении дефицитных позиций Melatonin и Starline.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 font-tech-mono text-[11px] text-gray-300">
              <div className="border border-[#202530] bg-[#090A0D] px-3 py-2 flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-[#26A669] shrink-0" />
                <span>Единое хранилище ключей</span>
              </div>
              <div className="border border-[#202530] bg-[#090A0D] px-3 py-2 flex items-center gap-2">
                <Zap className="h-4 w-4 text-[#D44B1E] shrink-0" />
                <span>Уведомления о рестоке</span>
              </div>
            </div>
          </div>

          <div>
            <a
              href="https://t.me/resellltdbot"
              target="_blank"
              rel="noreferrer"
              className="chamfer-orange px-5 sm:px-6 py-3 font-tech-mono text-[11px] sm:text-xs uppercase tracking-wider"
            >
              <Bot className="h-4 w-4" />
              <span>Открыть @resellltdbot ↗</span>
            </a>
          </div>
        </div>

        <div className="lg:col-span-6 flex flex-col justify-between bg-[#090A0D]">
          <div className="flex items-center justify-between px-4 sm:px-6 py-4 border-b border-[#202530] bg-[#0D0F14]">
            <h2 className="heading-card font-extrabold uppercase text-white">Новости и обновления</h2>
            <Link
              to="/news"
              className="font-tech-mono text-[11px] sm:text-xs uppercase text-[#D44B1E] hover:underline whitespace-nowrap"
            >
              Все новости ↗
            </Link>
          </div>

          <div className="divide-y divide-[#202530] flex-1">
            {NEWS_POSTS.map((post) => (
              <Link
                key={post.slug}
                to={`/news/${post.slug}`}
                className="group block px-4 sm:px-6 py-4 sm:py-5 hover:bg-[#121620] transition-colors"
              >
                <div className="flex items-center justify-between font-tech-mono text-[10px] uppercase mb-1">
                  <span className="text-[#26A669]">{post.tag}</span>
                  <span className="text-gray-500">{post.date}</span>
                </div>
                <h3 className="heading-card font-bold uppercase text-white group-hover:text-[#D44B1E] transition-colors mb-1">
                  {post.title}
                </h3>
                <p className="text-xs text-gray-400 line-clamp-2">{post.excerpt}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
