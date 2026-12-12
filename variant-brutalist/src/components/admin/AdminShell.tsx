import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BarChart2,
  Clock,
  CreditCard,
  DollarSign,
  FileText,
  Gift,
  KeyRound,
  Layers,
  LogOut,
  Menu,
  MessageSquare,
  Package,
  Star,
  Store,
  Tag,
  TrendingUp,
  User,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import type { AdminLang, AdminSectionId } from '../../types/admin';
import { ADMIN_LOW_STOCK_ITEMS, ADMIN_NAV_ITEMS, ADMIN_PROFILE } from '../../data/adminData';
import { FayzerLogo } from '../ui/FayzerLogo';

interface AdminShellProps {
  activeSection: AdminSectionId;
  onSelectSection: (section: AdminSectionId) => void;
  lang: AdminLang;
  onChangeLang: (lang: AdminLang) => void;
  onLogout: () => void;
  children: React.ReactNode;
}

export function renderAdminNavIcon(id: Exclude<AdminSectionId, 'profile'>): React.ReactNode {
  const cls = 'h-4 w-4 shrink-0';
  switch (id) {
    case 'overview':
      return <BarChart2 className={cls} />;
    case 'sales':
      return <TrendingUp className={cls} />;
    case 'orders':
      return <Package className={cls} />;
    case 'subscriptions':
      return <Clock className={cls} />;
    case 'catalog':
      return <Tag className={cls} />;
    case 'keys':
      return <KeyRound className={cls} />;
    case 'providers':
      return <Layers className={cls} />;
    case 'payments':
      return <CreditCard className={cls} />;
    case 'withdrawals':
      return <Wallet className={cls} />;
    case 'settlements':
      return <DollarSign className={cls} />;
    case 'promocodes':
      return <Gift className={cls} />;
    case 'clients':
      return <Users className={cls} />;
    case 'content':
      return <FileText className={cls} />;
    case 'reviews':
      return <Star className={cls} />;
    case 'support':
      return <MessageSquare className={cls} />;
  }
}

export const AdminShell: React.FC<AdminShellProps> = ({
  activeSection,
  onSelectSection,
  lang,
  onChangeLang,
  onLogout,
  children,
}) => {
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  const lowStockCount = ADMIN_LOW_STOCK_ITEMS.length;

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && mobileDrawerOpen) {
        setMobileDrawerOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileDrawerOpen]);

  const activeNavEntry = ADMIN_NAV_ITEMS.find((item) => item.id === activeSection);
  const currentBreadcrumb =
    activeSection === 'profile'
      ? lang === 'ru'
        ? 'Профиль и безопасность'
        : 'Profile & Security'
      : activeNavEntry
        ? lang === 'ru'
          ? activeNavEntry.labelRu
          : activeNavEntry.labelEn
        : lang === 'ru'
          ? 'Обзор'
          : 'Overview';

  const handleSelect = (id: AdminSectionId) => {
    onSelectSection(id);
    setMobileDrawerOpen(false);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  const renderNavList = () => (
    <nav aria-label="Навигация CRM" className="flex-1 overflow-y-auto py-2">
      <ul className="divide-y divide-line/40">
        {ADMIN_NAV_ITEMS.map((item) => {
          const isActive = activeSection === item.id;
          const label = lang === 'ru' ? item.labelRu : item.labelEn;
          const showKeyBadge = item.id === 'keys' && lowStockCount > 0;

          return (
            <li key={item.id}>
              <button
                type="button"
                onClick={() => handleSelect(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`w-full px-4 py-2.5 flex items-center justify-between gap-2.5 text-left transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-accent text-white font-semibold'
                    : 'text-gray-400 hover:bg-surface-hover hover:text-white'
                }`}
              >
                <span className="flex items-center gap-3 min-w-0">
                  <span className={isActive ? 'text-white' : 'text-gray-500'}>
                    {renderAdminNavIcon(item.id)}
                  </span>
                  <span className="text-[13px] leading-tight truncate">{label}</span>
                </span>

                {showKeyBadge && (
                  <span
                    className={`px-1.5 py-0.5 font-tech-mono text-[10px] leading-none shrink-0 ${
                      isActive
                        ? 'bg-black/25 text-white'
                        : 'border border-[#735619] bg-[#1C160A] text-[#D8A848]'
                    }`}
                  >
                    {lowStockCount}
                  </span>
                )}
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );

  return (
    <div className="app-canvas-bg min-h-screen w-full max-w-full overflow-x-clip flex bg-surface-void text-[#E5E7EB] lg:pl-60 xl:pl-64">
      {/* =====================================================================
          DESKTOP FIXED SIDEBAR
          ===================================================================== */}
      <aside className="hidden lg:flex fixed left-0 top-0 bottom-0 z-40 w-60 xl:w-64 flex-col border-r border-line bg-surface-solid">
        <button
          type="button"
          onClick={() => handleSelect('overview')}
          className="h-14 px-4 border-b border-line flex items-center gap-2.5 hover:bg-surface-hover transition-colors text-left cursor-pointer shrink-0"
        >
          <FayzerLogo variant="mobile" decorative />
          <div className="flex items-center gap-2 min-w-0">
            <span className="font-brutal text-base font-extrabold tracking-wider text-white">
              FAYZER
            </span>
            <span className="bg-accent px-1.5 py-0.5 font-tech-mono text-[10px] font-bold uppercase tracking-wider text-white leading-none">
              CRM
            </span>
          </div>
        </button>

        {renderNavList()}

        <div className="px-4 py-2.5 border-t border-line bg-surface-void/80 flex items-center justify-between font-tech-mono text-[10px] uppercase tracking-wider text-gray-500 shrink-0">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 bg-[#26A669]" />
            <span>CRM ONLINE</span>
          </span>
          <span>v3.0</span>
        </div>
      </aside>

      {/* =====================================================================
          MOBILE SLIDE-OVER SIDEBAR DRAWER
          ===================================================================== */}
      {mobileDrawerOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <button
            type="button"
            aria-label={lang === 'ru' ? 'Закрыть меню' : 'Close menu'}
            onClick={() => setMobileDrawerOpen(false)}
            className="fixed inset-0 bg-black/70 backdrop-blur-[2px]"
          />

          <aside className="relative z-10 w-[276px] max-w-[85vw] h-full flex flex-col border-r border-line bg-surface-solid">
            <div className="h-14 px-4 border-b border-line flex items-center justify-between gap-2 shrink-0">
              <button
                type="button"
                onClick={() => handleSelect('overview')}
                className="flex items-center gap-2 min-w-0 cursor-pointer"
              >
                <FayzerLogo variant="mobile" decorative />
                <span className="font-brutal text-sm font-extrabold tracking-wider text-white">
                  FAYZER
                </span>
                <span className="bg-accent px-1.5 py-0.5 font-tech-mono text-[9px] font-bold uppercase tracking-wider text-white leading-none">
                  CRM
                </span>
              </button>

              <button
                type="button"
                onClick={() => setMobileDrawerOpen(false)}
                aria-label={lang === 'ru' ? 'Закрыть меню' : 'Close menu'}
                className="h-8 w-8 border border-line-strong bg-surface-void text-gray-300 hover:border-accent hover:text-white flex items-center justify-center cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Pinned quick actions right at the top of drawer so they are never hidden at the bottom */}
            <div className="grid grid-cols-2 divide-x divide-line border-b border-line bg-surface-void shrink-0">
              <Link
                to="/"
                onClick={() => setMobileDrawerOpen(false)}
                className="px-3 py-2.5 flex items-center justify-center gap-1.5 font-tech-mono text-[10px] uppercase tracking-wider text-gray-300 hover:bg-surface-hover hover:text-white transition-colors"
              >
                <Store className="h-3.5 w-3.5 text-accent-text shrink-0" />
                <span className="truncate">{lang === 'ru' ? 'В магазин' : 'To store'}</span>
              </Link>

              <button
                type="button"
                onClick={() => {
                  setMobileDrawerOpen(false);
                  onLogout();
                }}
                className="px-3 py-2.5 flex items-center justify-center gap-1.5 font-tech-mono text-[10px] uppercase tracking-wider text-[#E56B7A] hover:bg-[#1A0D10] transition-colors cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">{lang === 'ru' ? 'Выйти' : 'Sign out'}</span>
              </button>
            </div>

            {renderNavList()}
          </aside>
        </div>
      )}

      {/* =====================================================================
          MAIN COLUMN (TOP BAR + ACTIVE VIEW)
          ===================================================================== */}
      <div className="flex-1 flex flex-col min-w-0 max-w-full">
        <header className="sticky top-0 z-30 h-14 w-full border-b border-line bg-surface-solid/95 backdrop-blur-md">
          <div className="h-full px-3 sm:px-5 lg:px-8 flex items-center justify-between gap-2 sm:gap-4 min-w-0">
            {/* Left: mobile menu toggle + brand OR desktop breadcrumb */}
            <div className="flex items-center gap-2.5 min-w-0">
              <button
                type="button"
                onClick={() => setMobileDrawerOpen(true)}
                aria-label={lang === 'ru' ? 'Открыть меню CRM' : 'Open CRM menu'}
                className="lg:hidden h-8 w-8 border border-line-strong bg-surface-cell text-gray-200 hover:border-accent hover:text-white flex items-center justify-center shrink-0 cursor-pointer"
              >
                <Menu className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={() => handleSelect('overview')}
                className="lg:hidden flex items-center gap-2 min-w-0 cursor-pointer"
              >
                <FayzerLogo variant="mobile" decorative />
                <span className="hidden sm:inline font-brutal text-sm font-extrabold tracking-wider text-white">
                  FAYZER
                </span>
                <span className="bg-accent px-1.5 py-0.5 font-tech-mono text-[9px] font-bold uppercase tracking-wider text-white leading-none">
                  CRM
                </span>
              </button>

              <div className="hidden lg:flex items-center gap-2 font-tech-mono text-[11px] uppercase tracking-wider text-gray-500 min-w-0">
                <span className="text-gray-400">CRM</span>
                <span>//</span>
                <span className="text-white font-semibold truncate">{currentBreadcrumb}</span>
              </div>
            </div>

            {/* Right: Compact RU/EN toggle, Back to Store, Admin Profile, Logout */}
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              {/* Compact RU / EN segmented toggle */}
              <div
                role="group"
                aria-label={lang === 'ru' ? 'Переключение языка' : 'Language switch'}
                className="h-7 border border-line-strong bg-surface-void p-0.5 flex items-center shrink-0"
              >
                <button
                  type="button"
                  onClick={() => onChangeLang('ru')}
                  aria-pressed={lang === 'ru'}
                  className={`h-full px-1.5 sm:px-2 font-tech-mono text-[10px] uppercase tracking-wider leading-none transition-colors cursor-pointer ${
                    lang === 'ru'
                      ? 'bg-accent text-white font-bold'
                      : 'text-gray-400 hover:text-white'
                  }`}
                >
                  RU
                </button>
                <button
                  type="button"
                  onClick={() => onChangeLang('en')}
                  aria-pressed={lang === 'en'}
                  className={`h-full px-1.5 sm:px-2 font-tech-mono text-[10px] uppercase tracking-wider leading-none transition-colors cursor-pointer ${
                    lang === 'en'
                      ? 'bg-accent text-white font-bold'
                      : 'text-gray-400 hover:text-white'
                  }`}
                >
                  EN
                </button>
              </div>

              {/* Back to Store (moved from sidebar bottom to always-visible header) */}
              <Link
                to="/"
                title={lang === 'ru' ? 'Вернуться в магазин' : 'Back to store'}
                aria-label={lang === 'ru' ? 'Вернуться в магазин' : 'Back to store'}
                className="h-8 border border-line-strong bg-surface-cell hover:border-accent hover:bg-surface-hover text-gray-300 hover:text-white px-2 sm:px-3 inline-flex items-center gap-1.5 font-tech-mono text-[10px] sm:text-[11px] uppercase tracking-wider transition-colors whitespace-nowrap shrink-0"
              >
                <Store className="h-3.5 w-3.5 text-accent-text shrink-0" />
                <span className="hidden sm:inline xl:hidden">
                  {lang === 'ru' ? 'В магазин' : 'Store'}
                </span>
                <span className="hidden xl:inline">
                  {lang === 'ru' ? 'Вернуться в магазин' : 'Back to store'}
                </span>
              </Link>

              {/* Profile & Security trigger (top-right designer button) */}
              <button
                type="button"
                onClick={() =>
                  handleSelect(activeSection === 'profile' ? 'overview' : 'profile')
                }
                aria-current={activeSection === 'profile' ? 'page' : undefined}
                title={lang === 'ru' ? 'Мой профиль и безопасность' : 'My profile & security'}
                className={`h-8 border px-2 sm:px-3 inline-flex items-center gap-1.5 font-tech-mono text-[11px] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeSection === 'profile'
                    ? 'border-accent bg-accent/15 text-white'
                    : 'border-line-strong bg-surface-cell text-gray-200 hover:border-accent hover:bg-surface-hover hover:text-white'
                }`}
              >
                <User className="h-3.5 w-3.5 text-accent-text shrink-0" />
                <span className="hidden sm:inline max-w-[110px] truncate">
                  {ADMIN_PROFILE.login}
                </span>
              </button>

              {/* Logout button (always visible on desktop and mobile, matching ProfilePage) */}
              <button
                type="button"
                onClick={onLogout}
                aria-label={lang === 'ru' ? 'Выйти из аккаунта' : 'Sign out'}
                title={lang === 'ru' ? 'Выйти из аккаунта' : 'Sign out'}
                className="h-8 w-8 border border-line-strong bg-surface-void hover:border-[#C44555] hover:bg-[#1A0D10] text-gray-400 hover:text-[#E56B7A] flex items-center justify-center transition-colors shrink-0 cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </header>

        <main className="flex-1 w-full min-w-0 max-w-full">{children}</main>
      </div>
    </div>
  );
};
