import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Bot,
  Check,
  Copy,
  ExternalLink,
  LogOut,
  MessageSquarePlus,
  Send,
  UserCheck,
} from 'lucide-react';
import { CrtMascot } from '../components/mascot/CrtMascot';
import { DeliveryBadge } from '../components/ui/DeliveryBadge';
import { INITIAL_TICKETS } from '../data/storeData';
import type { SupportTicket } from '../types/catalog';
import { useDeck } from '../context/DeckContext';

const BrutalistAuthGate: React.FC<{ heading?: string; redirectAfterLogin?: string }> = ({
  heading = 'Вход в личный кабинет',
  redirectAfterLogin,
}) => {
  const { loginDemoUser } = useDeck();
  const navigate = useNavigate();

  const [tab, setTab] = useState<'telegram' | 'password'>('telegram');
  const [loginVal, setLoginVal] = useState<string>('');
  const [passVal, setPassVal] = useState<string>('');

  const complete = (name?: string) => {
    loginDemoUser(name);
    if (redirectAfterLogin) navigate(redirectAfterLogin);
  };

  return (
    <div className="max-w-xl mx-auto py-6 sm:py-10 px-4">
      <div className="border border-[#202530] bg-[#0D0F14]">
        <div className="p-5 sm:p-8 space-y-5">
          <div className="text-center space-y-1">
            <h1 className="heading-section font-extrabold uppercase text-white">{heading}</h1>
            <p className="text-xs text-gray-400">
              Доступ к хранилищу купленных ключей, истории заказов и тикетам
            </p>
          </div>

          <CrtMascot size="compact" statusLine="AWAITING_AUTH_TOKEN" />

          <div className="grid grid-cols-2 border border-[#202530] divide-x divide-[#202530]">
            <button
              type="button"
              onClick={() => setTab('telegram')}
              className={`py-2.5 sm:py-3 font-tech-mono text-[11px] sm:text-xs uppercase cursor-pointer ${
                tab === 'telegram' ? 'bg-[#D44B1E] text-black font-bold' : 'bg-[#090A0D] text-gray-400'
              }`}
            >
              Telegram
            </button>
            <button
              type="button"
              onClick={() => setTab('password')}
              className={`py-2.5 sm:py-3 font-tech-mono text-[11px] sm:text-xs uppercase cursor-pointer ${
                tab === 'password' ? 'bg-[#D44B1E] text-black font-bold' : 'bg-[#090A0D] text-gray-400'
              }`}
            >
              Логин + пароль
            </button>
          </div>

          {tab === 'telegram' ? (
            <div className="border border-[#202530] bg-[#090A0D] p-4 sm:p-5 text-center space-y-3">
              <a
                href="https://t.me/resellltdbot?start=auth_brutalist"
                target="_blank"
                rel="noreferrer"
                className="chamfer-orange w-full py-3 sm:py-3.5 font-tech-mono text-[11px] sm:text-xs uppercase tracking-wider"
              >
                <Bot className="h-4 w-4" />
                <span>Войти через @resellltdbot</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
              <p className="text-xs text-gray-400 leading-relaxed">
                Подтвердите вход в Telegram-боте — сессия активируется автоматически.
              </p>
            </div>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                complete(loginVal || 'fayzer_operator');
              }}
              className="space-y-3"
            >
              <input
                type="text"
                required
                value={loginVal}
                onChange={(e) => setLoginVal(e.target.value)}
                placeholder="Логин или e-mail..."
                className="w-full border border-[#202530] bg-[#090A0D] px-3.5 py-2.5 font-tech-mono text-xs text-white focus:outline-none focus:border-[#D44B1E]"
              />
              <input
                type="password"
                required
                value={passVal}
                onChange={(e) => setPassVal(e.target.value)}
                placeholder="Пароль..."
                className="w-full border border-[#202530] bg-[#090A0D] px-3.5 py-2.5 font-tech-mono text-xs text-white focus:outline-none focus:border-[#D44B1E]"
              />
              <button
                type="submit"
                className="chamfer-orange w-full py-3 sm:py-3.5 font-tech-mono text-xs uppercase tracking-wider"
              >
                Войти ↗
              </button>
            </form>
          )}

          <div className="pt-4 border-t border-[#202530] flex flex-col sm:flex-row items-center justify-between gap-3">
            <span className="font-tech-mono text-[11px] text-gray-500">
              Для превью кабинета и тикетов:
            </span>
            <button
              type="button"
              onClick={() => complete()}
              className="chamfer-dark px-4 py-2 font-tech-mono text-[11px] sm:text-xs uppercase"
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
  const { user, logoutUser, licenses } = useDeck();
  const [copiedId, setCopiedId] = useState<string | null>(null);

  if (!user) return <BrutalistAuthGate heading="АВТОРИЗАЦИЯ — ХРАНИЛИЩЕ КЛЮЧЕЙ" />;

  const copyVal = (id: string, val: string) => {
    void navigator.clipboard.writeText(val);
    setCopiedId(id);
    window.setTimeout(() => setCopiedId(null), 1500);
  };

  return (
    <div className="w-full">
      <section className="p-4 sm:p-8 lg:p-10 border-b border-[#202530] bg-[#0D0F14] flex flex-col md:flex-row md:items-center justify-between gap-4 sm:gap-6">
        <div className="space-y-1">
          <span className="font-tech-mono text-[11px] text-[#38B87C] block">
            {user.telegramHandle} · Баланс: {user.balanceRub} ₽
          </span>
          <h1 className="heading-page font-extrabold uppercase text-white">
            Хранилище лицензий · {user.username}
          </h1>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Link to="/tickets" className="chamfer-dark px-4 py-2.5 font-tech-mono text-xs uppercase">
            ТИКЕТЫ
          </Link>
          <button
            type="button"
            onClick={logoutUser}
            className="chamfer-dark px-4 py-2.5 font-tech-mono text-xs uppercase text-[#D46A78]"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>ВЫХОД</span>
          </button>
        </div>
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-2 border-b border-[#222733]">
        {licenses.map((lic) => (
          <div
            key={lic.id}
            className="border-b border-r border-[#222733] bg-[#090A0D] p-6 space-y-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="font-tech-mono text-[10px] uppercase text-[#D44B1E]">
                  [{lic.projectName}] · ORDER #{lic.orderNumber}
                </span>
                <h2 className="font-brutal text-xl font-extrabold uppercase text-white">
                  {lic.productTitle}
                </h2>
                <span className="font-tech-mono text-xs text-gray-400">{lic.tariffLabel}</span>
              </div>
              <DeliveryBadge method={lic.deliveryMethod} />
            </div>

            <div className="border border-[#222733] bg-[#0D0F14] p-3.5 flex items-center justify-between gap-3">
              <code className="font-tech-mono text-xs text-[#26A669] truncate">
                {lic.licenseValue}
              </code>
              <button
                type="button"
                onClick={() => copyVal(lic.id, lic.licenseValue)}
                className="chamfer-dark px-3 py-1.5 font-tech-mono text-[11px] uppercase shrink-0"
              >
                {copiedId === lic.id ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#26A669]" />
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

            <div className="flex items-center justify-between font-tech-mono text-[11px] text-gray-500">
              <span>ВЫДАН: {lic.purchasedAt}</span>
              <span>СРОК: ДО {lic.expiresAt}</span>
              <Link to={`/product/${lic.productSlug}`} className="text-[#D44B1E] hover:underline">
                ГАЙД ↗
              </Link>
            </div>
          </div>
        ))}
      </section>
    </div>
  );
};

export const TicketsPage: React.FC = () => {
  const { user } = useDeck();
  const [tickets, setTickets] = useState<SupportTicket[]>(INITIAL_TICKETS);
  const [activeId, setActiveId] = useState<string>(INITIAL_TICKETS[0].id);
  const [reply, setReply] = useState<string>('');
  const [newTitle, setNewTitle] = useState<string>('');
  const [isNewOpen, setIsNewOpen] = useState<boolean>(false);

  if (!user) return <BrutalistAuthGate heading="АВТОРИЗАЦИЯ — ТИКЕТ-СИСТЕМА" />;

  const activeTicket = tickets.find((t) => t.id === activeId) ?? tickets[0];

  const sendMsg = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reply.trim() || !activeTicket) return;
    const txt = reply.trim();
    setReply('');
    setTickets((prev) =>
      prev.map((t) =>
        t.id === activeTicket.id
          ? {
              ...t,
              updatedAt: 'Сейчас',
              messages: [
                ...t.messages,
                {
                  id: `m-${Date.now()}`,
                  sender: 'user',
                  authorName: user.username,
                  timestamp: 'Сейчас',
                  text: txt,
                },
              ],
            }
          : t
      )
    );
  };

  const createTicket = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    const item: SupportTicket = {
      id: `TCK-${Math.floor(4200 + Math.random() * 500)}`,
      subject: newTitle.trim(),
      category: 'hwid',
      status: 'open',
      updatedAt: 'Сейчас',
      messages: [
        {
          id: `m-${Date.now()}`,
          sender: 'user',
          authorName: user.username,
          timestamp: 'Сейчас',
          text: newTitle.trim(),
        },
      ],
    };
    setTickets((prev) => [item, ...prev]);
    setActiveId(item.id);
    setNewTitle('');
    setIsNewOpen(false);
  };

  return (
    <div className="w-full">
      <section className="p-4 sm:p-6 sm:px-8 border-b border-[#202530] bg-[#0D0F14] flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="font-tech-mono text-[11px] text-[#38B87C] block">Поддержка 24/7</span>
          <h1 className="heading-page font-extrabold uppercase text-white">Тикеты и поддержка</h1>
        </div>
        <button
          type="button"
          onClick={() => setIsNewOpen((v) => !v)}
          className="chamfer-orange px-5 py-2.5 font-tech-mono text-xs uppercase"
        >
          <MessageSquarePlus className="h-4 w-4" />
          <span>НОВЫЙ ТИКЕТ</span>
        </button>
      </section>

      {isNewOpen && (
        <form
          onSubmit={createTicket}
          className="p-5 border-b border-[#D44B1E] bg-[#0B0D12] flex flex-col sm:flex-row gap-3"
        >
          <input
            type="text"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="ТЕМА ОБРАЩЕНИЯ (НОМЕР ЗАКАЗА, СБРОС HWID, API)..."
            className="flex-1 border border-[#222733] bg-[#090A0D] px-4 py-2.5 font-tech-mono text-xs text-white focus:outline-none focus:border-[#D44B1E]"
          />
          <button type="submit" className="chamfer-orange px-6 py-2.5 font-tech-mono text-xs uppercase">
            ОТПРАВИТЬ
          </button>
        </form>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 border-b border-[#222733] min-h-[460px]">
        <div className="lg:col-span-4 border-b lg:border-b-0 lg:border-r border-[#222733] divide-y divide-[#222733] bg-[#0B0D12]">
          {tickets.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveId(t.id)}
              className={`w-full p-5 text-left transition-colors cursor-pointer ${
                t.id === activeTicket.id ? 'bg-[#151A26] border-l-2 border-l-[#D44B1E]' : 'hover:bg-[#11141D]'
              }`}
            >
              <div className="flex justify-between font-tech-mono text-[10px] mb-1">
                <span className="text-[#D44B1E] font-bold">#{t.id}</span>
                <span className="text-[#26A669] uppercase">{t.status}</span>
              </div>
              <div className="font-brutal text-sm font-bold uppercase text-white line-clamp-2">
                {t.subject}
              </div>
            </button>
          ))}
        </div>

        <div className="lg:col-span-8 flex flex-col justify-between bg-[#090A0D]">
          <div className="p-6 space-y-4">
            <div className="pb-3 border-b border-[#222733] font-brutal text-lg font-bold uppercase text-white">
              {activeTicket.subject}
            </div>
            <div className="space-y-3 max-h-[320px] overflow-y-auto">
              {activeTicket.messages.map((m) => (
                <div
                  key={m.id}
                  className={`p-4 border text-sm max-w-[85%] ${
                    m.sender === 'operator'
                      ? 'border-[#26A669]/40 bg-[#0D1512] mr-auto'
                      : 'border-[#222733] bg-[#0D0F14] ml-auto'
                  }`}
                >
                  <div className="flex justify-between gap-4 font-tech-mono text-[10px] text-gray-500 mb-1">
                    <span className={m.sender === 'operator' ? 'text-[#26A669]' : 'text-[#D44B1E]'}>
                      {m.authorName}
                    </span>
                    <span>{m.timestamp}</span>
                  </div>
                  <p className="text-gray-200">{m.text}</p>
                </div>
              ))}
            </div>
          </div>

          <form onSubmit={sendMsg} className="p-4 border-t border-[#222733] bg-[#0D0F14] flex gap-2.5">
            <input
              type="text"
              value={reply}
              onChange={(e) => setReply(e.target.value)}
              placeholder="СООБЩЕНИЕ ОПЕРАТОРУ..."
              className="flex-1 border border-[#222733] bg-[#090A0D] px-4 py-2.5 font-tech-mono text-xs text-white focus:outline-none focus:border-[#D44B1E]"
            />
            <button type="submit" className="chamfer-orange px-5 py-2.5 font-tech-mono text-xs uppercase">
              <Send className="h-3.5 w-3.5" />
              <span>SEND</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
