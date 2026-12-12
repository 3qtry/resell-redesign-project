import React, { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ShieldCheck, Store } from 'lucide-react';
import type { AdminLang, AdminSectionId, LowStockItem } from '../types/admin';
import { ADMIN_NAV_ITEMS, ADMIN_PROFILE } from '../data/adminData';
import { AdminShell } from '../components/admin/AdminShell';
import { AdminOverviewTab } from '../components/admin/AdminOverviewTab';
import { AdminProfileTab } from '../components/admin/AdminProfileTab';
import { AdminSupportTab } from '../components/admin/AdminSupportTab';
import { AdminReviewsTab } from '../components/admin/AdminReviewsTab';
import { AdminContentTab } from '../components/admin/AdminContentTab';
import { AdminPromocodesTab } from '../components/admin/AdminPromocodesTab';
import { AdminWithdrawalsTab } from '../components/admin/AdminWithdrawalsTab';
import { AdminClientsTab } from '../components/admin/AdminClientsTab';
import { AdminPaymentsTab } from '../components/admin/AdminPaymentsTab';
import { AdminKeysTab } from '../components/admin/AdminKeysTab';
import { AdminSubscriptionsTab } from '../components/admin/AdminSubscriptionsTab';
import { AdminOrdersTab } from '../components/admin/AdminOrdersTab';
import { AdminSalesTab } from '../components/admin/AdminSalesTab';
import { AdminProvidersTab } from '../components/admin/AdminProvidersTab';
import { AdminCatalogTab } from '../components/admin/AdminCatalogTab';
import { AdminSettlementsTab } from '../components/admin/AdminSettlementsTab';
import { FayzerLogo } from '../components/ui/FayzerLogo';

const VALID_SECTIONS = new Set<AdminSectionId>([
  'profile',
  ...ADMIN_NAV_ITEMS.map((item) => item.id),
]);

function parseSectionParam(raw: string | null): AdminSectionId {
  if (raw && VALID_SECTIONS.has(raw as AdminSectionId)) {
    return raw as AdminSectionId;
  }
  return 'overview';
}

export const AdminPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [lang, setLang] = useState<AdminLang>('ru');
  const [isSignedIn, setIsSignedIn] = useState<boolean>(true);
  const [preselectedKeyItem, setPreselectedKeyItem] = useState<LowStockItem | null>(null);
  const [preselectedOrderCode, setPreselectedOrderCode] = useState<string | null>(null);

  const activeSection = parseSectionParam(searchParams.get('tab'));

  const setActiveSection = (section: AdminSectionId) => {
    if (section !== 'keys') setPreselectedKeyItem(null);
    if (section !== 'orders') setPreselectedOrderCode(null);

    const next = new URLSearchParams(searchParams);
    if (section === 'overview') {
      next.delete('tab');
    } else {
      next.set('tab', section);
    }
    setSearchParams(next, { replace: true });
  };

  const handleNavigateToKeys = (item?: LowStockItem) => {
    setActiveSection('keys');
    setPreselectedKeyItem(item ?? null);
  };

  const handleNavigateToOrders = (orderCode?: string) => {
    setActiveSection('orders');
    setPreselectedOrderCode(orderCode ?? null);
  };

  if (!isSignedIn) {
    return (
      <div className="app-canvas-bg min-h-screen w-full flex items-center justify-center p-4 bg-surface-void text-[#E5E7EB]">
        <div className="w-full max-w-md border border-line bg-surface-cell">
          <div className="px-6 py-5 border-b border-line bg-surface-solid flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <FayzerLogo variant="mobile" decorative />
              <span className="font-brutal text-base font-extrabold tracking-wider text-white">
                FAYZER
              </span>
              <span className="bg-accent px-1.5 py-0.5 font-tech-mono text-[10px] font-bold uppercase tracking-wider text-white leading-none">
                CRM
              </span>
            </div>

            <Link
              to="/"
              className="font-tech-mono text-[11px] uppercase tracking-wider text-gray-400 hover:text-white inline-flex items-center gap-1.5 transition-colors"
            >
              <Store className="h-3.5 w-3.5 text-accent-text" />
              <span>{lang === 'ru' ? 'В магазин' : 'To store'}</span>
            </Link>
          </div>

          <div className="p-6 space-y-5">
            <div className="space-y-1">
              <h1 className="heading-section font-extrabold uppercase text-white">
                {lang === 'ru' ? 'Сессия завершена' : 'Session signed out'}
              </h1>
              <p className="text-xs text-gray-400 leading-relaxed">
                {lang === 'ru'
                  ? 'Вы вышли из панели управления Fayzer CRM. Войдите снова для продолжения работы.'
                  : 'You have signed out of Fayzer CRM. Sign back in to continue.'}
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5">
              <button
                type="button"
                onClick={() => setIsSignedIn(true)}
                className="chamfer-orange flex-1 py-3 px-4 font-tech-mono text-xs uppercase tracking-wider"
              >
                <ShieldCheck className="h-4 w-4 shrink-0" />
                <span>
                  {lang === 'ru'
                    ? `Войти как ${ADMIN_PROFILE.login}`
                    : `Sign in as ${ADMIN_PROFILE.login}`}
                </span>
              </button>

              <Link
                to="/"
                className="chamfer-dark py-3 px-4 font-tech-mono text-xs uppercase tracking-wider whitespace-nowrap"
              >
                {lang === 'ru' ? 'На витрину' : 'Storefront'}
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <AdminShell
      activeSection={activeSection}
      onSelectSection={setActiveSection}
      lang={lang}
      onChangeLang={setLang}
      onLogout={() => setIsSignedIn(false)}
    >
      {activeSection === 'overview' && (
        <AdminOverviewTab
          lang={lang}
          onNavigateToKeys={handleNavigateToKeys}
          onNavigateToOrders={handleNavigateToOrders}
        />
      )}

      {activeSection === 'profile' && <AdminProfileTab lang={lang} />}
      {activeSection === 'sales' && (
        <AdminSalesTab lang={lang} onNavigateToOrders={handleNavigateToOrders} />
      )}
      {activeSection === 'orders' && (
        <AdminOrdersTab lang={lang} initialSearchCode={preselectedOrderCode} />
      )}
      {activeSection === 'subscriptions' && (
        <AdminSubscriptionsTab
          lang={lang}
          onNavigateToOrders={handleNavigateToOrders}
        />
      )}
      {activeSection === 'catalog' && (
        <AdminCatalogTab
          lang={lang}
          onNavigateToProviders={() => setActiveSection('providers')}
        />
      )}
      {activeSection === 'keys' && (
        <AdminKeysTab lang={lang} preselectedItem={preselectedKeyItem} />
      )}
      {activeSection === 'providers' && (
        <AdminProvidersTab
          lang={lang}
          onNavigateToCatalog={() => setActiveSection('catalog')}
        />
      )}
      {activeSection === 'payments' && (
        <AdminPaymentsTab
          lang={lang}
          onNavigateToProviders={() => setActiveSection('providers')}
          onNavigateToOrders={() => handleNavigateToOrders()}
        />
      )}
      {activeSection === 'withdrawals' && <AdminWithdrawalsTab lang={lang} />}
      {activeSection === 'settlements' && (
        <AdminSettlementsTab
          lang={lang}
          onNavigateToProviders={() => setActiveSection('providers')}
        />
      )}
      {activeSection === 'promocodes' && <AdminPromocodesTab lang={lang} />}
      {activeSection === 'clients' && <AdminClientsTab lang={lang} />}
      {activeSection === 'content' && <AdminContentTab lang={lang} />}
      {activeSection === 'reviews' && <AdminReviewsTab lang={lang} />}
      {activeSection === 'support' && <AdminSupportTab lang={lang} />}
    </AdminShell>
  );
};
