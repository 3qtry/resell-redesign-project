import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Lock,
  MessageSquare,
  RotateCcw,
  Search,
  Send,
  X,
} from 'lucide-react';
import type {
  AdminLang,
  AdminSupportTicket,
  AdminTicketStatus,
} from '../../types/admin';
import { ADMIN_INITIAL_TICKETS } from '../../data/adminData';

interface AdminSupportTabProps {
  lang: AdminLang;
}

type TicketFilter = 'all' | AdminTicketStatus;

function formatNowShort(): string {
  const now = new Date();
  const dd = String(now.getDate()).padStart(2, '0');
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const yyyy = now.getFullYear();
  const hh = String(now.getHours()).padStart(2, '0');
  const min = String(now.getMinutes()).padStart(2, '0');
  return `${dd}.${mm}.${yyyy} · ${hh}:${min}`;
}

function getTicketStatusMeta(status: AdminTicketStatus, lang: AdminLang) {
  switch (status) {
    case 'needs_reply':
      return {
        label: lang === 'ru' ? 'Требует ответа' : 'Needs reply',
        badgeCls: 'border-[#735619] bg-[#1C160A] text-[#D8A848]',
        dotCls: 'bg-[#C9942E]',
      };
    case 'answered':
      return {
        label: lang === 'ru' ? 'С ответом' : 'Answered',
        badgeCls: 'border-[#1F573C] bg-[#0B1711] text-[#38B87C]',
        dotCls: 'bg-[#26A669]',
      };
    case 'closed':
    default:
      return {
        label: lang === 'ru' ? 'Закрыт' : 'Closed',
        badgeCls: 'border-[#5E2530] bg-[#1A0D10] text-[#E56B7A]',
        dotCls: 'bg-[#C44555]',
      };
  }
}

export const AdminSupportTab: React.FC<AdminSupportTabProps> = ({ lang }) => {
  const [tickets, setTickets] = useState<AdminSupportTicket[]>(ADMIN_INITIAL_TICKETS);
  const [filter, setFilter] = useState<TicketFilter>('all');
  const [searchInput, setSearchInput] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeTicketId, setActiveTicketId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState<string>('');

  const activeTicket = useMemo(
    () => tickets.find((t) => t.id === activeTicketId) ?? null,
    [tickets, activeTicketId]
  );

  useEffect(() => {
    if (!activeTicketId) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveTicketId(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeTicketId]);

  const counts = useMemo(() => {
    let needsReply = 0;
    let answered = 0;
    let closed = 0;
    for (const t of tickets) {
      if (t.status === 'needs_reply') needsReply += 1;
      else if (t.status === 'answered') answered += 1;
      else closed += 1;
    }
    return { total: tickets.length, needsReply, answered, closed };
  }, [tickets]);

  const filteredTickets = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return tickets.filter((ticket) => {
      if (filter !== 'all' && ticket.status !== filter) return false;
      if (!q) return true;
      return (
        ticket.code.toLowerCase().includes(q) ||
        ticket.subject.toLowerCase().includes(q) ||
        ticket.clientName.toLowerCase().includes(q) ||
        ticket.clientEmail.toLowerCase().includes(q) ||
        (ticket.orderCode?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [tickets, filter, searchQuery]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchQuery(searchInput);
  };

  const handleSendReply = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = replyText.trim();
    if (!activeTicket || !trimmed) return;
    const now = formatNowShort();

    setTickets((prev) =>
      prev.map((t) =>
        t.id === activeTicket.id
          ? {
              ...t,
              status: 'answered',
              updatedAt: now,
              messages: [
                ...t.messages,
                {
                  id: `tm-${Date.now()}`,
                  sender: 'admin',
                  author: 'example',
                  timestamp: now,
                  text: trimmed,
                },
              ],
            }
          : t
      )
    );
    setReplyText('');
  };

  const handleToggleClose = (ticketId: string) => {
    setTickets((prev) =>
      prev.map((t) =>
        t.id === ticketId
          ? {
              ...t,
              status: t.status === 'closed' ? 'needs_reply' : 'closed',
              updatedAt: formatNowShort(),
            }
          : t
      )
    );
  };

  const filterTabs: Array<{ id: TicketFilter; label: string; count: number }> = [
    { id: 'all', label: lang === 'ru' ? 'Все' : 'All', count: counts.total },
    {
      id: 'needs_reply',
      label: lang === 'ru' ? 'Требуют ответа' : 'Needs reply',
      count: counts.needsReply,
    },
    {
      id: 'answered',
      label: lang === 'ru' ? 'С ответом' : 'Answered',
      count: counts.answered,
    },
    {
      id: 'closed',
      label: lang === 'ru' ? 'Закрытые' : 'Closed',
      count: counts.closed,
    },
  ];

  return (
    <div className="w-full">
      {/* =====================================================================
          1. HEADER WITH LIVE STATUS COUNTERS
          ===================================================================== */}
      <section className="px-4 sm:px-6 lg:px-8 py-4 sm:py-5 border-b border-line bg-surface-cell flex flex-col xl:flex-row xl:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <MessageSquare className="h-4 w-4 text-accent-text shrink-0" />
          <h1 className="heading-page font-extrabold uppercase text-white">
            {lang === 'ru' ? 'Служба поддержки и тикеты' : 'Support & tickets'}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <span className="border border-[#735619] bg-[#1C160A] px-2.5 py-1 font-tech-mono text-[10px] sm:text-[11px] uppercase tracking-wider text-[#D8A848] whitespace-nowrap">
            {lang === 'ru' ? 'Требуют ответа' : 'Needs reply'}: {counts.needsReply}
          </span>
          <span className="border border-[#1F573C] bg-[#0B1711] px-2.5 py-1 font-tech-mono text-[10px] sm:text-[11px] uppercase tracking-wider text-[#38B87C] whitespace-nowrap">
            {lang === 'ru' ? 'С ответом' : 'Answered'}: {counts.answered}
          </span>
          <span className="border border-[#5E2530] bg-[#1A0D10] px-2.5 py-1 font-tech-mono text-[10px] sm:text-[11px] uppercase tracking-wider text-[#E56B7A] whitespace-nowrap">
            {lang === 'ru' ? 'Закрыто' : 'Closed'}: {counts.closed}
          </span>
        </div>
      </section>

      {/* =====================================================================
          2. FILTER TABS & SEARCH TOOLBAR
          ===================================================================== */}
      <section className="p-4 sm:px-6 lg:px-8 border-b border-line bg-surface-subtle flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center border border-line bg-surface-void divide-x divide-line">
          {filterTabs.map((tab) => {
            const active = filter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`px-3 sm:px-3.5 py-2 font-tech-mono text-[11px] uppercase tracking-wider transition-colors whitespace-nowrap cursor-pointer ${
                  active
                    ? 'bg-accent text-white font-bold'
                    : 'text-gray-400 hover:bg-surface-hover hover:text-white'
                }`}
              >
                {tab.label} ({tab.count})
              </button>
            );
          })}
        </div>

        <form onSubmit={handleSearchSubmit} className="flex items-stretch gap-2 w-full lg:w-auto lg:min-w-[360px]">
          <div className="relative flex-1 min-w-0">
            <Search className="h-3.5 w-3.5 text-gray-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => {
                setSearchInput(e.target.value);
                setSearchQuery(e.target.value);
              }}
              placeholder={
                lang === 'ru'
                  ? 'Поиск по номеру, теме, клиенту...'
                  : 'Search by ID, subject, client...'
              }
              className="w-full h-9 border border-line bg-surface-void pl-9 pr-3 font-tech-mono text-xs text-white placeholder-gray-500 focus:outline-none focus:border-accent"
            />
          </div>
          <button
            type="submit"
            className="chamfer-dark px-4 h-9 font-tech-mono text-[11px] uppercase tracking-wider whitespace-nowrap shrink-0"
          >
            {lang === 'ru' ? 'Поиск' : 'Search'}
          </button>
        </form>
      </section>

      {/* =====================================================================
          3. TICKETS TABLE (DESKTOP) + STACKED CARDS (MOBILE)
          ===================================================================== */}
      <section className="border-b border-line bg-surface-void">
        {/* Desktop Table */}
        <div className="hidden lg:block overflow-x-auto">
          <table className="w-full min-w-[820px] border-collapse text-left">
            <thead>
              <tr className="border-b border-line bg-surface-subtle font-tech-mono text-[10px] sm:text-[11px] uppercase tracking-wider text-gray-400">
                <th className="px-6 lg:px-8 py-3 font-medium">
                  {lang === 'ru' ? 'Обращение' : 'Ticket'}
                </th>
                <th className="px-4 py-3 font-medium">
                  {lang === 'ru' ? 'Обновлено' : 'Updated'}
                </th>
                <th className="px-4 py-3 font-medium">
                  {lang === 'ru' ? 'Клиент' : 'Client'}
                </th>
                <th className="px-4 py-3 font-medium">
                  {lang === 'ru' ? 'Тема обращения' : 'Subject'}
                </th>
                <th className="px-4 py-3 font-medium">
                  {lang === 'ru' ? 'Привязка к чеку' : 'Order ref'}
                </th>
                <th className="px-4 py-3 font-medium">
                  {lang === 'ru' ? 'Статус' : 'Status'}
                </th>
                <th className="px-6 lg:px-8 py-3 font-medium text-right">
                  {lang === 'ru' ? 'Действия' : 'Actions'}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {filteredTickets.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-6 py-12 text-center font-tech-mono text-xs text-gray-500"
                  >
                    {lang === 'ru' ? 'Тикетов не найдено' : 'No tickets found'}
                  </td>
                </tr>
              ) : (
                filteredTickets.map((ticket) => {
                  const statusMeta = getTicketStatusMeta(ticket.status, lang);
                  return (
                    <tr
                      key={ticket.id}
                      className="hover:bg-surface-hover/60 transition-colors font-tech-mono text-xs"
                    >
                      <td className="px-6 lg:px-8 py-3.5 font-bold text-accent-text whitespace-nowrap">
                        {ticket.code}
                      </td>
                      <td className="px-4 py-3.5 text-gray-400 whitespace-nowrap">
                        {ticket.updatedAt}
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="font-sans text-[13px] font-semibold text-white">
                          {ticket.clientName}
                        </div>
                        <div className="text-[10px] text-gray-500">{ticket.clientEmail}</div>
                      </td>
                      <td className="px-4 py-3.5 font-sans text-[13px] text-gray-200 max-w-[280px] truncate">
                        {ticket.subject}
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        {ticket.orderCode ? (
                          <span className="border border-line-strong bg-surface-cell px-2 py-0.5 text-[11px] text-gray-300">
                            {ticket.orderCode}
                          </span>
                        ) : (
                          <span className="text-gray-600">—</span>
                        )}
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1.5 border px-2 py-0.5 text-[10px] uppercase tracking-wider ${statusMeta.badgeCls}`}
                        >
                          <span className={`h-1.5 w-1.5 ${statusMeta.dotCls}`} />
                          {statusMeta.label}
                        </span>
                      </td>
                      <td className="px-6 lg:px-8 py-3.5 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => {
                            setActiveTicketId(ticket.id);
                            setReplyText('');
                          }}
                          className="chamfer-dark px-3 py-1.5 font-tech-mono text-[11px] uppercase tracking-wider"
                        >
                          {lang === 'ru' ? 'Открыть' : 'Open'}
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Mobile & Tablet Stacked Cards */}
        <div className="lg:hidden divide-y divide-line">
          {filteredTickets.length === 0 ? (
            <div className="px-4 py-12 text-center font-tech-mono text-xs text-gray-500">
              {lang === 'ru' ? 'Тикетов не найдено' : 'No tickets found'}
            </div>
          ) : (
            filteredTickets.map((ticket) => {
              const statusMeta = getTicketStatusMeta(ticket.status, lang);
              return (
                <div key={ticket.id} className="p-4 space-y-2.5 bg-surface-void">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-tech-mono text-xs font-bold text-accent-text">
                      {ticket.code}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1.5 border px-2 py-0.5 font-tech-mono text-[10px] uppercase ${statusMeta.badgeCls}`}
                    >
                      <span className={`h-1.5 w-1.5 ${statusMeta.dotCls}`} />
                      {statusMeta.label}
                    </span>
                  </div>

                  <div className="text-sm font-medium text-white">{ticket.subject}</div>

                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-tech-mono text-[11px] text-gray-400">
                    <span>{ticket.clientName}</span>
                    {ticket.orderCode && (
                      <span className="border border-line-strong bg-surface-cell px-1.5 py-0.5 text-[10px] text-gray-300">
                        {ticket.orderCode}
                      </span>
                    )}
                    <span className="text-gray-500">{ticket.updatedAt}</span>
                  </div>

                  <div className="pt-1 flex justify-end">
                    <button
                      type="button"
                      onClick={() => {
                        setActiveTicketId(ticket.id);
                        setReplyText('');
                      }}
                      className="chamfer-dark px-3.5 py-1.5 font-tech-mono text-[10px] uppercase tracking-wider"
                    >
                      {lang === 'ru' ? 'Открыть диалог' : 'Open dialog'}
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </section>

      {/* =====================================================================
          4. TICKET DIALOG MODAL
          ===================================================================== */}
      {activeTicket && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <button
            type="button"
            aria-label={lang === 'ru' ? 'Закрыть тикет' : 'Close ticket'}
            onClick={() => setActiveTicketId(null)}
            className="fixed inset-0 bg-black/75 backdrop-blur-[2px]"
          />

          <div
            role="dialog"
            aria-modal="true"
            className="relative z-10 w-full max-w-2xl max-h-[88vh] flex flex-col border border-line-strong bg-surface-solid shadow-2xl"
          >
            <div className="px-5 py-4 border-b border-line bg-surface-cell flex items-start justify-between gap-3 shrink-0">
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-tech-mono text-xs font-bold text-accent-text">
                    {activeTicket.code}
                  </span>
                  {activeTicket.orderCode && (
                    <span className="border border-line-strong bg-surface-void px-2 py-0.5 font-tech-mono text-[10px] text-gray-300">
                      {activeTicket.orderCode}
                    </span>
                  )}
                  {(() => {
                    const m = getTicketStatusMeta(activeTicket.status, lang);
                    return (
                      <span
                        className={`inline-flex items-center gap-1.5 border px-2 py-0.5 font-tech-mono text-[10px] uppercase ${m.badgeCls}`}
                      >
                        <span className={`h-1.5 w-1.5 ${m.dotCls}`} />
                        {m.label}
                      </span>
                    );
                  })()}
                </div>
                <h2 className="font-brutal text-sm sm:text-base font-bold uppercase text-white">
                  {activeTicket.subject}
                </h2>
                <div className="font-tech-mono text-[11px] text-gray-400">
                  {activeTicket.clientName} · {activeTicket.clientEmail}
                </div>
              </div>

              <button
                type="button"
                onClick={() => setActiveTicketId(null)}
                className="h-8 w-8 border border-line-strong bg-surface-void text-gray-400 hover:border-accent hover:text-white flex items-center justify-center shrink-0 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-3 bg-surface-void">
              {activeTicket.messages.map((msg) => {
                const isAdmin = msg.sender === 'admin';
                return (
                  <div
                    key={msg.id}
                    className={`border p-3.5 space-y-1.5 ${
                      isAdmin
                        ? 'border-accent/40 bg-accent/10 ml-6 sm:ml-12'
                        : 'border-line bg-surface-cell mr-6 sm:mr-12'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 font-tech-mono text-[10px] uppercase tracking-wider">
                      <span className={isAdmin ? 'text-accent-text font-bold' : 'text-gray-300 font-bold'}>
                        {isAdmin ? `${msg.author} (CRM)` : msg.author}
                      </span>
                      <span className="text-gray-500">{msg.timestamp}</span>
                    </div>
                    <p className="text-xs sm:text-sm text-gray-200 leading-relaxed whitespace-pre-wrap">
                      {msg.text}
                    </p>
                  </div>
                );
              })}
            </div>

            <form
              onSubmit={handleSendReply}
              className="p-4 border-t border-line bg-surface-cell space-y-3 shrink-0"
            >
              <textarea
                rows={3}
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                disabled={activeTicket.status === 'closed'}
                placeholder={
                  activeTicket.status === 'closed'
                    ? lang === 'ru'
                      ? 'Тикет закрыт. Откройте его снова, чтобы написать ответ.'
                      : 'Ticket is closed. Reopen it to send a reply.'
                    : lang === 'ru'
                      ? 'Введите ответ клиенту...'
                      : 'Write a reply to the client...'
                }
                className="w-full border border-line bg-surface-void px-3.5 py-2.5 text-xs sm:text-sm text-white placeholder-gray-500 focus:outline-none focus:border-accent disabled:opacity-50 resize-y"
              />

              <div className="flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => handleToggleClose(activeTicket.id)}
                  className="chamfer-dark px-3.5 py-2 font-tech-mono text-[11px] uppercase tracking-wider"
                >
                  {activeTicket.status === 'closed' ? (
                    <>
                      <RotateCcw className="h-3.5 w-3.5 text-[#38B87C]" />
                      <span>{lang === 'ru' ? 'Открыть снова' : 'Reopen'}</span>
                    </>
                  ) : (
                    <>
                      <Lock className="h-3.5 w-3.5 text-[#E56B7A]" />
                      <span>{lang === 'ru' ? 'Закрыть тикет' : 'Close ticket'}</span>
                    </>
                  )}
                </button>

                <button
                  type="submit"
                  disabled={activeTicket.status === 'closed' || !replyText.trim()}
                  className="chamfer-orange px-5 py-2 font-tech-mono text-[11px] uppercase tracking-wider disabled:opacity-45 disabled:pointer-events-none"
                >
                  {activeTicket.status === 'answered' ? (
                    <CheckCircle2 className="h-3.5 w-3.5" />
                  ) : (
                    <Send className="h-3.5 w-3.5" />
                  )}
                  <span>{lang === 'ru' ? 'Отправить ответ' : 'Send reply'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
