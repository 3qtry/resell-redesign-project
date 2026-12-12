import React, { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  ArrowUpRight,
  KeyRound,
  Menu,
  Search,
  X,
} from 'lucide-react';
import { useDeck } from '../../context/DeckContext';
import { SearchCommandModal } from './SearchCommandModal';
import { QuickBuyDrawer } from '../ui/QuickBuyDrawer';
import { FayzerLogo } from '../ui/FayzerLogo';

interface NavEntry {
  index: string;
  to: string;
  label: string;
  matchPrefix?: string;
}

const NAV_ENTRIES: NavEntry[] = [
  { index: '/01', to: '/catalog', label: 'Каталог' },
  { index: '/02', to: '/projects', label: 'Проекты', matchPrefix: '/project' },
  { index: '/03', to: '/news', label: 'Новости', matchPrefix: '/news' },
  { index: '/04', to: '/page/faq', label: 'Документация', matchPrefix: '/page/' },
  { index: '/05', to: '/tickets', label: 'Поддержка' },
];

export const BlueprintShell: React.FC = () => {
  const { pathname, hash } = useLocation();
  const { openSearch, user, setMascotMood } = useDeck();

  const [scrollPct, setScrollPct] = useState<number>(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);

  useEffect(() => {
    if (!hash) {
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    }
    setMascotMood('idle');
    setMobileMenuOpen(false);
  }, [pathname, hash, setMascotMood]);

  useEffect(() => {
    const onScroll = () => {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight <= 0) {
        setScrollPct(0);
        return;
      }
      setScrollPct(Math.min(100, Math.max(0, Math.round((window.scrollY / docHeight) * 100))));
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [pathname]);

  return (
    <div className="app-canvas-bg min-h-screen w-full max-w-full overflow-x-clip flex flex-col bg-surface-void text-[#E5E7EB] lg:pl-12">
      {/* =====================================================================
          LEFT FIXED 48PX VERTICAL RAIL (QUIET ARCHITECTURAL FRAME)
          ===================================================================== */}
      <aside
        aria-label="Навигационная шкала"
        className="hidden lg:flex fixed left-0 top-0 bottom-0 z-40 w-12 flex-col items-center justify-between border-r border-line bg-surface-solid py-4 select-none"
      >
        <span className="font-tech-mono text-[10px] text-gray-600">v3</span>

        <span className="vertical-writing font-tech-mono text-[9px] uppercase tracking-[0.25em] text-gray-700">
          FAYZER RESELL
        </span>

        <div className="flex flex-col items-center gap-2 font-tech-mono text-[9px] text-gray-500">
          <span>{String(scrollPct).padStart(2, '0')}%</span>
          <div className="h-12 w-[2px] bg-[#171B24] relative overflow-hidden">
            <div
              className="w-full bg-gray-500 transition-all duration-75"
              style={{ height: `${scrollPct}%` }}
            />
          </div>
        </div>
      </aside>

      {/* =====================================================================
          TOP EDGE-TO-EDGE CONSOLE (ICON-ONLY SEARCH ON MOBILE, CLEAN TABS)
          ===================================================================== */}
      <header className="sticky top-0 z-40 w-full max-w-full border-b border-line bg-surface-solid/95 backdrop-blur-md">
        <div className="flex w-full max-w-full items-stretch justify-between min-h-[54px] sm:min-h-[58px] min-w-0 overflow-hidden">
          <Link
            to="/"
            className="group flex items-center gap-2 sm:gap-3 px-3 sm:px-4 xl:px-5 border-r border-line hover:bg-surface-hover transition-colors shrink-0"
          >
            <FayzerLogo variant="header" decorative />
            <div className="leading-none">
              <div className="font-brutal text-sm sm:text-base font-extrabold tracking-wider text-white group-hover:text-accent-hover transition-colors">
                FAYZER
              </div>
              <span className="font-tech-mono text-[8px] sm:text-[9px] uppercase tracking-widest text-gray-500 block mt-0.5">
                RESELL.LTD
              </span>
            </div>
          </Link>

          <nav aria-label="Основная навигация" className="hidden lg:flex items-stretch min-w-0 shrink-0">
            {NAV_ENTRIES.map((entry) => {
              const isPrefixActive = entry.matchPrefix
                ? pathname.startsWith(entry.matchPrefix)
                : false;

              return (
                <NavLink
                  key={entry.to}
                  to={entry.to}
                  className={({ isActive }) => {
                    const active = isActive || isPrefixActive;
                    return `relative flex items-center px-3 xl:px-4 border-r border-line font-tech-mono text-[11px] xl:text-xs uppercase tracking-wider whitespace-nowrap transition-colors ${
                      active
                        ? 'bg-accent text-black font-bold'
                        : 'text-gray-300 hover:bg-surface-hover hover:text-white'
                    }`;
                  }}
                >
                  <span>{entry.label}</span>
                </NavLink>
              );
            })}
          </nav>

          {/* Desktop/Tablet Search Pill (`hidden sm:flex`) */}
          <div className="hidden sm:flex flex-1 min-w-0 items-center justify-end xl:justify-center px-3 border-r border-line">
            <button
              type="button"
              onClick={openSearch}
              aria-label="Открыть поиск (клавиша /)"
              className="w-full max-w-[230px] lg:max-w-[195px] xl:max-w-[290px] min-w-0 border border-line-strong hover:border-accent bg-surface-cell px-3 py-1.5 flex items-center justify-between gap-2 font-tech-mono text-[11px] uppercase tracking-wider text-gray-400 hover:text-white transition-colors cursor-pointer"
            >
              <span className="flex items-center gap-2 min-w-0 truncate">
                <Search className="h-3.5 w-3.5 text-gray-400 shrink-0" />
                <span className="truncate lg:hidden xl:inline">Поиск по каталогу...</span>
                <span className="truncate hidden lg:inline xl:hidden">Поиск...</span>
              </span>
              <kbd className="px-1.5 py-0.5 bg-[#161A24] text-gray-400 text-[10px] shrink-0">
                /
              </kbd>
            </button>
          </div>

          <div className="flex items-center ml-auto sm:ml-0 px-2.5 sm:px-3 gap-1.5 sm:gap-2 shrink-0">
            {/* Mobile Icon-Only Search Button (`sm:hidden`) */}
            <button
              type="button"
              onClick={openSearch}
              aria-label="Поиск"
              className="sm:hidden flex h-8 w-8 items-center justify-center border border-line-strong bg-surface-hover text-gray-300 hover:border-accent hover:text-white transition-colors shrink-0 cursor-pointer"
            >
              <Search className="h-4 w-4" />
            </button>

            {user ? (
              <Link
                to="/profile"
                className="chamfer-orange px-2.5 sm:px-3.5 py-1.5 sm:py-2 font-tech-mono text-[10px] sm:text-xs uppercase tracking-wider whitespace-nowrap"
              >
                <KeyRound className="h-3.5 w-3.5 shrink-0" />
                <span className="hidden xl:inline max-w-[100px] truncate">{user.username}</span>
                <span className="bg-black/20 px-1.5 py-0.5 text-[10px]">
                  {user.balanceRub}&nbsp;₽
                </span>
              </Link>
            ) : (
              <Link
                to="/login"
                className="chamfer-orange px-2.5 sm:px-4 py-1.5 sm:py-2 font-tech-mono text-[10px] sm:text-xs uppercase tracking-wider whitespace-nowrap"
              >
                <span>Вход</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            )}

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Меню"
              className="lg:hidden flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center border border-line-strong bg-surface-hover text-white shrink-0 cursor-pointer"
            >
              {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-line bg-surface-solid divide-y divide-line">
            {NAV_ENTRIES.map((entry) => (
              <NavLink
                key={entry.to}
                to={entry.to}
                className="flex items-center justify-between px-4 py-3 font-tech-mono text-xs uppercase tracking-wider text-gray-200 hover:bg-surface-hover"
              >
                <span>{entry.label}</span>
                <span className="text-gray-500">↗</span>
              </NavLink>
            ))}
          </div>
        )}
      </header>

      {/* =====================================================================
          MAIN FULL-BLEED ARCHITECTURAL CANVAS
          ===================================================================== */}
      <main className="flex-1 w-full min-w-0 max-w-full">
        <Outlet />
      </main>

      {/* =====================================================================
          CLEAN ARCHITECTURAL FOOTER (REMOVED FLASHY ACCESS BANNER & STICKY BAR)
          ===================================================================== */}
      <footer className="border-t border-line bg-surface-solid font-tech-mono text-[11px] uppercase tracking-wider text-gray-400">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 px-5 sm:px-8 py-5">
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-2 text-gray-300 font-semibold">
              <span className="h-2 w-2 bg-[#26A669]" />
              <span>FAYZER RESELL</span>
            </span>
            <span className="text-gray-600">//</span>
            <span className="text-gray-500">
              ПЛАТФОРМА АВТОМАТИЗИРОВАННОЙ ДИСТРИБУЦИИ ЛИЦЕНЗИЙ
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <Link to="/page/tos" className="hover:text-white transition-colors">
              TOS
            </Link>
            <Link to="/page/privacy" className="hover:text-white transition-colors">
              КОНФИДЕНЦИАЛЬНОСТЬ
            </Link>
            <Link to="/page/returns" className="hover:text-white transition-colors">
              ВОЗВРАТЫ
            </Link>
            <Link to="/tickets" className="hover:text-white transition-colors">
              ТИКЕТЫ
            </Link>
            <Link to="/admin" className="text-accent-text hover:text-white transition-colors">
              CRM
            </Link>
            <a
              href="https://t.me/resethwid"
              target="_blank"
              rel="noreferrer"
              className="text-[#38B87C] hover:underline"
            >
              TG: @RESETHWID ↗
            </a>
          </div>
        </div>
      </footer>

      <SearchCommandModal />
      <QuickBuyDrawer />
    </div>
  );
};
