import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowUpRight,
  Bot,
  ChevronDown,
  Cpu,
  Grid,
  List,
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
  const [heroScene, setHeroScene] = useState<'brand' | 'tg'>('brand');
  const [heroGlitching, setHeroGlitching] = useState<boolean>(false);

  useEffect(() => {
    let swapTimer: number | undefined;
    let endTimer: number | undefined;
    let holdTimer: number | undefined;

    const scheduleNext = () => {
      holdTimer = window.setTimeout(() => {
        setHeroGlitching(true);
        swapTimer = window.setTimeout(() => {
          setHeroScene((prev) => (prev === 'brand' ? 'tg' : 'brand'));
        }, 190);
        endTimer = window.setTimeout(() => {
          setHeroGlitching(false);
          scheduleNext();
        }, 420);
      }, 3000);
    };

    scheduleNext();

    return () => {
      if (holdTimer) window.clearTimeout(holdTimer);
      if (swapTimer) window.clearTimeout(swapTimer);
      if (endTimer) window.clearTimeout(endTimer);
    };
  }, []);

  const topPosterText = heroScene === 'tg' ? 'BUY IN' : 'FAYZER';
  const bottomPosterText = heroScene === 'tg' ? 'TELEGRAM' : 'RESELL';

  const renderBottomPosterContent = () =>
    heroScene === 'tg' ? (
      <span className="inline-flex items-baseline">
        <span>TELE</span>
        <svg
          viewBox="0 0 6 12"
          aria-hidden="true"
          shapeRendering="crispEdges"
          className="inline-block shrink-0"
          style={{
            height: '0.704em',
            width: '0.352em',
            marginLeft: '0.04em',
            marginRight: '0.04em',
            verticalAlign: 'baseline',
            position: 'relative',
            top: '0.032em',
          }}
        >
          {/* Handjet-matched 6x12 pixel G with shortened upper-right tail & open middle crossbar */}
          <path
            fill="currentColor"
            d="M1 0H5V1H6V3H4V2H2V10H4V8H3V6H6V11H5V12H1V11H0V1H1V0Z"
          />
        </svg>
        <span>RAM</span>
      </span>
    ) : (
      'RESELL'
    );

  const featuredProducts = PRODUCTS.slice(0, 6);
  const yukiConfigs = PRODUCTS.filter((p) => p.projectSlug === 'yukicfg').slice(0, 4);

  return (
    <div className="w-full">
      {/* =====================================================================
          HERO POSTER STAGE: LOCKUP-INVARIANT VECTOR STAGE + STRICT PAINT ISOLATION
          ===================================================================== */}
      <section
        style={{ contain: 'layout paint', isolation: 'isolate' }}
        className="relative overflow-hidden border-b border-line bg-surface-void"
      >
        {/* Subtle Ambient Glow Matching Active Accent */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-80"
          style={{
            background:
              'radial-gradient(circle at 50% 42%, var(--accent-glow) 0%, rgba(9, 10, 13, 0) 62%)',
          }}
        />

        {/* Quiet Top Status Bar */}
        <div className="relative z-20 flex flex-wrap items-center justify-between gap-2 px-4 sm:px-8 py-2.5 border-b border-line bg-surface-subtle font-tech-mono text-[10px] sm:text-[11px] uppercase tracking-wider text-gray-400">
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
              data-text={topPosterText}
              className={`poster-glitch-text ${
                heroGlitching ? 'is-glitching' : ''
              } gpu-layer-locked pointer-events-none select-none relative lg:absolute lg:top-2 xl:top-2.5 lg:right-[calc(50%+122px)] xl:right-[calc(50%+138px)] z-10 self-start pl-1 lg:pl-0 whitespace-nowrap font-poster-pixel font-black uppercase leading-[0.78] tracking-tight text-[#E5E7EB]/90 text-[76px] sm:text-[120px] lg:text-[148px] xl:text-[176px]`}
            >
              {topPosterText}
            </div>

            <div
              style={{ isolation: 'isolate', willChange: 'transform', backfaceVisibility: 'hidden' }}
              className="relative lg:absolute lg:left-1/2 lg:top-1/2 lg:-translate-x-1/2 lg:-translate-y-1/2 z-20 -mt-9 -mb-9 sm:-mt-12 sm:-mb-12 lg:m-0"
            >
              <CrtMascot
                size="poster"
                screenMode={heroScene === 'tg' ? 'telegram' : 'eyes'}
                glitching={heroGlitching}
                statusLine={heroScene === 'tg' ? '@RESELLLTDBOT' : 'KEY_POOL :: <60S READY'}
              />
            </div>

            <div
              aria-hidden="true"
              data-text={heroScene === 'tg' ? '' : bottomPosterText}
              className={`poster-glitch-text poster-glitch-text--accent ${
                heroGlitching ? 'is-glitching' : ''
              } gpu-layer-locked pointer-events-none select-none relative lg:absolute lg:bottom-2 xl:bottom-2.5 ${
                heroScene === 'tg'
                  ? 'lg:left-[calc(50%+126px)] xl:left-[calc(50%+144px)] text-[66px] sm:text-[106px] lg:text-[112px] xl:text-[146px] 2xl:text-[168px]'
                  : 'lg:left-[calc(50%+102px)] xl:left-[calc(50%+112px)] text-[76px] sm:text-[120px] lg:text-[148px] xl:text-[176px]'
              } z-10 self-end pr-1 lg:pr-0 whitespace-nowrap text-right font-poster-pixel font-black uppercase leading-[0.78] tracking-tight text-accent`}
            >
              {renderBottomPosterContent()}
              {heroGlitching && heroScene === 'tg' && (
                <>
                  <span
                    aria-hidden="true"
                    className="poster-glitch-layer-a pointer-events-none absolute inset-0"
                  >
                    {renderBottomPosterContent()}
                  </span>
                  <span
                    aria-hidden="true"
                    className="poster-glitch-layer-b pointer-events-none absolute inset-0"
                  >
                    {renderBottomPosterContent()}
                  </span>
                </>
              )}
            </div>
          </div>

          {/* Primary Value Proposition & Clean CTAs */}
          <div className="relative z-20 w-full mt-4 lg:mt-5 pt-5 border-t border-line grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-8 items-end">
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
                    className="border border-line-strong bg-surface-cell hover:border-accent hover:text-white px-2.5 py-1 font-tech-mono text-[10px] sm:text-[11px] uppercase text-gray-400 transition-colors cursor-pointer"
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
                className="chamfer-orange px-4 sm:px-5 py-3 font-tech-mono text-[11px] sm:text-xs uppercase tracking-wider whitespace-nowrap"
              >
                <Bot className="h-4 w-4 shrink-0" />
                <span>TG App</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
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
        className="border-b border-line bg-surface-subtle"
      >
        {/* Moving News Ticker Line */}
        <div className="flex items-stretch overflow-hidden bg-surface-subtle">
          <div className="hidden sm:flex items-center gap-2 px-4 border-r border-line bg-surface-void font-tech-mono text-[10px] uppercase tracking-wider text-[#38B87C] shrink-0 z-10">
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
                      <span className="text-accent-text font-bold uppercase">[{post.tag}]</span>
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
          <div className="border-t border-line bg-surface-void">
            <div className="flex flex-wrap items-center justify-between gap-2 px-4 sm:px-8 py-3 border-b border-line bg-surface-cell">
              <span className="font-tech-mono text-[11px] uppercase tracking-wider text-gray-300 font-bold">
                Что нового на сайте
              </span>
              <Link
                to="/news"
                className="font-tech-mono text-[11px] uppercase text-accent-text hover:underline"
              >
                Все новости ↗
              </Link>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 divide-y lg:divide-y-0 lg:divide-x divide-line">
              {NEWS_POSTS.map((post) => (
                <div key={post.slug} className="p-4 sm:p-6 flex flex-col justify-between gap-3 bg-surface-subtle">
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

                  <div className="pt-2 border-t border-line">
                    <Link
                      to={`/news/${post.slug}`}
                      className="inline-flex items-center gap-1 font-tech-mono text-[11px] uppercase text-accent-text hover:underline"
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
        <div className="border-t border-line bg-surface-subtle flex justify-center">
          <button
            type="button"
            aria-expanded={newsExpanded}
            onClick={() => setNewsExpanded((prev) => !prev)}
            className="w-full sm:w-auto px-6 py-1.5 inline-flex items-center justify-center gap-1.5 font-tech-mono text-[11px] uppercase tracking-wider text-gray-400 hover:text-white transition-colors cursor-pointer"
          >
            <span>{newsExpanded ? 'Свернуть' : 'Подробнее'}</span>
            <ChevronDown
              className={`h-3.5 w-3.5 text-accent-text transition-transform duration-200 ${
                newsExpanded ? 'rotate-180' : ''
              }`}
            />
          </button>
        </div>
      </section>

      {/* =====================================================================
          POPULAR PRODUCTS: CLEAN 3-COLUMN GRID FOCUSED ON ITEMS & PRICES
          ===================================================================== */}
      <section className="relative border-b border-line">
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-8 py-4 border-b border-line bg-surface-cell">
          <div>
            <h2 className="heading-section font-extrabold uppercase text-white">
              Популярные товары
            </h2>
            <p className="text-xs text-gray-400 mt-0.5 hidden sm:block">
              Актуальные подписки, ключи активации и пакеты настроек
            </p>
          </div>

          <div className="flex items-center gap-2">
            <div className="inline-flex border border-line-strong bg-surface-void">
              <button
                type="button"
                onClick={() => setViewMode('matrix')}
                className={`px-2.5 sm:px-3 py-1.5 font-tech-mono text-[10px] sm:text-[11px] uppercase flex items-center gap-1.5 cursor-pointer ${
                  viewMode === 'matrix' ? 'bg-accent text-black font-bold' : 'text-gray-400'
                }`}
              >
                <Grid className="h-3.5 w-3.5" />
                <span>Плитка</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('index')}
                className={`px-2.5 sm:px-3 py-1.5 font-tech-mono text-[10px] sm:text-[11px] uppercase flex items-center gap-1.5 border-l border-line-strong cursor-pointer ${
                  viewMode === 'index' ? 'bg-accent text-black font-bold' : 'text-gray-400'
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
        <div className="grid grid-cols-1 lg:grid-cols-12 border-t border-line bg-surface-subtle">
          <div className="lg:col-span-4 p-4 sm:p-6 border-b lg:border-b-0 lg:border-r border-line flex items-center justify-between gap-3">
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

          <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4">
            {yukiConfigs.map((cfg, idx) => (
              <div
                key={cfg.id}
                className={`p-4 flex flex-col justify-between gap-2.5 hover:bg-surface-hover transition-colors border-line ${
                  idx < 3 ? 'border-b xl:border-r' : ''
                } ${idx >= 2 ? 'sm:border-b-0' : ''} ${
                  idx % 2 === 0 ? 'sm:border-r' : ''
                } xl:border-b-0`}
              >
                <div>
                  <span className="font-tech-mono text-[10px] text-gray-500 block mb-1">
                    {cfg.specs.spoofer}
                  </span>
                  <Link
                    to={`/product/${cfg.slug}`}
                    className="font-brutal text-xs sm:text-sm font-bold uppercase text-white hover:text-accent-hover line-clamp-2"
                  >
                    {cfg.title}
                  </Link>
                </div>

                <div className="flex items-center justify-between font-tech-mono pt-2 border-t border-line">
                  <span className="text-sm font-bold text-white">{cfg.startingPriceRub} ₽</span>
                  <button
                    type="button"
                    onClick={() => openQuickBuy(cfg)}
                    className="text-[11px] text-accent-text hover:underline uppercase font-bold cursor-pointer"
                  >
                    Купить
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
      <section className="grid grid-cols-1 lg:grid-cols-12 border-b border-line bg-surface-void">
        <div className="lg:col-span-5 p-5 sm:p-8 border-b lg:border-b-0 lg:border-r border-line flex flex-col justify-between">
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

        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2">
          {[
            {
              keyTarget: 'cmd' as const,
              title: 'Прямое API подключение',
              desc: 'Для проектов с форумной выдачей подписка начисляется напрямую на ваш аккаунт по никнейму сразу после оплаты.',
            },
            {
              keyTarget: 'ctrl' as const,
              title: 'Защищённый Key Pool',
              desc: 'Ключи проходят предварительную проверку и мгновенно резервируются под ваш заказ в момент транзакции.',
            },
            {
              keyTarget: 'cmd' as const,
              title: 'Синхронизация с Telegram',
              desc: 'Все купленные ключи, инструкции запуска и история заказов доступны одновременно на сайте и в @resellltdbot.',
            },
            {
              keyTarget: 'ctrl' as const,
              title: '100% гарантия валидности',
              desc: 'Круглосуточная выдача без выходных, оперативный сброс HWID через тикеты и полная гарантия замены ключа.',
            },
          ].map((row, idx) => (
            <div
              key={row.title}
              onMouseEnter={() => setHoveredControlKey(row.keyTarget)}
              onMouseLeave={() => setHoveredControlKey(null)}
              className={`p-5 sm:p-7 bg-surface-cell hover:bg-surface-hover transition-colors flex flex-col justify-center gap-2 border-line ${
                idx < 3 ? 'border-b' : ''
              } ${idx >= 2 ? 'sm:border-b-0' : ''} ${idx % 2 === 0 ? 'sm:border-r' : ''}`}
            >
              <h3 className="heading-card font-extrabold uppercase text-white">{row.title}</h3>
              <p className="text-xs sm:text-sm text-gray-400 leading-relaxed">{row.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
