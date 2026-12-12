import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  Bot,
  ExternalLink,
  KeyRound,
  Lock,
  LogOut,
  MessageSquare,
  Shield,
  UserCheck,
} from 'lucide-react';
import { CrtMascot } from '../components/mascot/CrtMascot';
import { LicensesOrdersTab } from '../components/profile/LicensesOrdersTab';
import { TicketsWorkspace } from '../components/profile/TicketsWorkspace';
import { SecurityAccountTab } from '../components/profile/SecurityAccountTab';
import { useDeck } from '../context/DeckContext';

type ProfileTabId = 'licenses' | 'tickets' | 'security';

const BrutalistAuthGate: React.FC<{ heading?: string; redirectAfterLogin?: string }> = ({
  heading = 'Вход в личный кабинет',
  redirectAfterLogin,
}) => {
  const { loginDemoUser } = useDeck();
  const navigate = useNavigate();

  const [tab, setTab] = useState<'telegram' | 'password'>('telegram');
  const [loginVal, setLoginVal] = useState<string>('');
  const [passVal, setPassVal] = useState<string>('');

  const complete = (name?: string, viaTelegram = false) => {
    loginDemoUser(name, viaTelegram);
    if (redirectAfterLogin) navigate(redirectAfterLogin);
  };

  return (
    <div className="max-w-xl mx-auto py-6 sm:py-10 px-4">
      <div className="border border-line bg-surface-cell">
        <div className="p-5 sm:p-8 space-y-5">
          <div className="text-center space-y-1">
            <h1 className="heading-section font-extrabold uppercase text-white">{heading}</h1>
            <p className="text-xs text-gray-400">
              Доступ к хранилищу купленных ключей, истории заказов и тикетам
            </p>
          </div>

          <CrtMascot size="compact" statusLine="AWAITING_AUTH_TOKEN" />

          <div className="grid grid-cols-2 border border-line divide-x divide-line">
            <button
              type="button"
              onClick={() => setTab('telegram')}
              className={`py-2.5 sm:py-3 font-tech-mono text-[11px] sm:text-xs uppercase cursor-pointer ${
                tab === 'telegram' ? 'bg-accent text-white font-bold' : 'bg-surface-void text-gray-400'
              }`}
            >
              Telegram
            </button>
            <button
              type="button"
              onClick={() => setTab('password')}
              className={`py-2.5 sm:py-3 font-tech-mono text-[11px] sm:text-xs uppercase cursor-pointer ${
                tab === 'password' ? 'bg-accent text-white font-bold' : 'bg-surface-void text-gray-400'
              }`}
            >
              Логин + пароль
            </button>
          </div>

          {tab === 'telegram' ? (
            <div className="border border-line bg-surface-void p-4 sm:p-5 text-center space-y-3">
              <a
                href="https://t.me/resellltdbot?start=auth_brutalist"
                target="_blank"
                rel="noreferrer"
                className="chamfer-orange w-full py-3 sm:py-3.5 font-tech-mono text-[11px] sm:text-xs uppercase tracking-wider"
              >
                <Bot className="h-4 w-4 shrink-0" />
                <span>Войти через @resellltdbot</span>
                <ExternalLink className="h-3.5 w-3.5 shrink-0" />
              </a>
              <p className="text-xs text-gray-400 leading-relaxed">
                Подтвердите вход в Telegram-боте — сессия активируется автоматически.
              </p>
            </div>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                complete(loginVal || 'fayzer_operator', false);
              }}
              className="space-y-3"
            >
              <input
                type="text"
                required
                value={loginVal}
                onChange={(e) => setLoginVal(e.target.value)}
                placeholder="Логин или e-mail..."
                className="w-full border border-line bg-surface-void px-3.5 py-2.5 font-tech-mono text-xs text-white focus:outline-none focus:border-accent"
              />
              <input
                type="password"
                required
                value={passVal}
                onChange={(e) => setPassVal(e.target.value)}
                placeholder="Пароль..."
                className="w-full border border-line bg-surface-void px-3.5 py-2.5 font-tech-mono text-xs text-white focus:outline-none focus:border-accent"
              />
              <button
                type="submit"
                className="chamfer-orange w-full py-3 sm:py-3.5 font-tech-mono text-xs uppercase tracking-wider"
              >
                Войти ↗
              </button>
            </form>
          )}

          <div className="pt-4 border-t border-line flex flex-col sm:flex-row items-center justify-between gap-3">
            <span className="font-tech-mono text-[11px] text-gray-500">
              Для превью кабинета и тикетов:
            </span>
            <button
              type="button"
              onClick={() => complete(undefined, false)}
              className="chamfer-dark px-4 py-2 font-tech-mono text-[11px] sm:text-xs uppercase whitespace-nowrap shrink-0"
            >
              <UserCheck className="h-3.5 w-3.5 text-[#38B87C]" />
              <span>Демо-вход в 1 клик</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export const LoginPage: React.FC = () => {
  const { user } = useDeck();
  if (user) return <ProfilePage />;
  return <BrutalistAuthGate redirectAfterLogin="/profile" />;
};

export const ProfilePage: React.FC = () => {
  const { user, logoutUser, licenses, tickets } = useDeck();
  const [searchParams, setSearchParams] = useSearchParams();

  if (!user) return <BrutalistAuthGate heading="АВТОРИЗАЦИЯ — ЛИЧНЫЙ КАБИНЕТ" />;

  const rawTab = searchParams.get('tab');
  const activeTab: ProfileTabId =
    rawTab === 'tickets' || rawTab === 'security' ? rawTab : 'licenses';

  const setActiveTab = (tab: ProfileTabId) => {
    const next = new URLSearchParams(searchParams);
    if (tab === 'licenses') next.delete('tab');
    else next.set('tab', tab);
    setSearchParams(next, { replace: true });
  };

  const formattedBalance = user.balanceRub.toLocaleString('ru-RU', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  const tabs: Array<{
    id: ProfileTabId;
    label: string;
    icon: React.ReactNode;
    count?: number;
  }> = [
    {
      id: 'licenses',
      label: 'Лицензии и заказы',
      icon: <KeyRound className="h-4 w-4 shrink-0" />,
      count: licenses.length,
    },
    {
      id: 'tickets',
      label: 'Мои обращения',
      icon: <MessageSquare className="h-4 w-4 shrink-0" />,
      count: tickets.length,
    },
    {
      id: 'security',
      label: 'Безопасность',
      icon: <Lock className="h-4 w-4 shrink-0" />,
    },
  ];

  return (
    <div className="w-full">
      {/* =====================================================================
          PROFILE HEADER: CLEAN ALIGNMENT ON MOBILE, TABLET & DESKTOP
          ===================================================================== */}
      <section className="p-4 sm:p-6 lg:px-8 border-b border-line bg-surface-cell flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="min-w-0 space-y-1">
          <h1 className="heading-page font-extrabold uppercase text-white">Личный кабинет</h1>
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 font-tech-mono text-xs text-gray-400">
            <span className="truncate">Учетная запись: {user.email}</span>
            {user.telegramHandle && (
              <>
                <span className="text-gray-600">·</span>
                <span className="text-[#6CB2D4] whitespace-nowrap">{user.telegramHandle}</span>
              </>
            )}
          </div>
        </div>

        <div className="flex items-stretch gap-2 shrink-0">
          <div className="flex-1 sm:flex-none border border-line-strong bg-surface-void px-3.5 sm:px-4 py-2 flex flex-col justify-center min-w-[136px]">
            <span className="font-tech-mono text-[10px] uppercase tracking-wider text-gray-500 leading-none">
              Баланс
            </span>
            <span className="font-tech-mono text-sm sm:text-base font-bold text-[#38B87C] whitespace-nowrap mt-1 leading-none">
              {formattedBalance}&nbsp;₽
            </span>
          </div>

          <Link
            to="/admin"
            title="Админ-панель Fayzer CRM"
            className="border border-line-strong bg-surface-void hover:border-accent hover:bg-surface-hover text-gray-300 hover:text-white px-3 flex items-center gap-1.5 font-tech-mono text-[11px] uppercase tracking-wider transition-colors shrink-0"
          >
            <Shield className="h-3.5 w-3.5 text-accent-text shrink-0" />
            <span>CRM</span>
          </Link>

          <button
            type="button"
            onClick={logoutUser}
            aria-label="Выйти из аккаунта"
            title="Выйти из аккаунта"
            className="w-11 sm:w-12 border border-line-strong bg-surface-void hover:border-[#C44555] hover:bg-[#1A0D10] text-gray-400 hover:text-[#E56B7A] flex items-center justify-center transition-colors shrink-0 cursor-pointer"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </section>

      {/* =====================================================================
          PROFILE SECTION TABS
          ===================================================================== */}
      <nav
        aria-label="Разделы личного кабинета"
        className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-line border-b border-line bg-surface-subtle"
      >
        {tabs.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`px-4 sm:px-5 py-3 sm:py-3.5 font-tech-mono text-xs uppercase tracking-wider flex items-center justify-between sm:justify-center gap-2.5 transition-colors cursor-pointer whitespace-nowrap ${
                isActive
                  ? 'bg-accent text-white font-bold'
                  : 'text-gray-400 hover:bg-surface-hover hover:text-white'
              }`}
            >
              <span className="inline-flex items-center gap-2 min-w-0">
                {item.icon}
                <span className="truncate">{item.label}</span>
              </span>
              {typeof item.count === 'number' && (
                <span
                  className={`px-1.5 py-0.5 text-[10px] leading-none shrink-0 ${
                    isActive
                      ? 'bg-black/25 text-white'
                      : 'border border-line-strong bg-surface-void text-gray-400'
                  }`}
                >
                  {item.count}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* =====================================================================
          ACTIVE TAB PANEL
          ===================================================================== */}
      {activeTab === 'licenses' && <LicensesOrdersTab />}
      {activeTab === 'tickets' && <TicketsWorkspace embedded />}
      {activeTab === 'security' && <SecurityAccountTab />}
    </div>
  );
};

export const TicketsPage: React.FC = () => {
  const { user } = useDeck();

  if (!user) return <BrutalistAuthGate heading="АВТОРИЗАЦИЯ — ТИКЕТ-СИСТЕМА" />;

  return <TicketsWorkspace />;
};
