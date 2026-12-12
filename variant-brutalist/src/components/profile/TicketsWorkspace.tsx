import React, { useEffect, useState } from 'react';
import {
  ArrowUpRight,
  MessageSquare,
  MessageSquarePlus,
  Send,
  X,
} from 'lucide-react';
import type { SupportTicket } from '../../types/catalog';
import { useDeck } from '../../context/DeckContext';

const CATEGORY_LABELS: Record<SupportTicket['category'], string> = {
  hwid: 'Сброс HWID',
  payment: 'Оплата и баланс',
  key: 'Ключ / выдача',
  api: 'API / форум',
};

const CATEGORY_SHORT_LABELS: Record<SupportTicket['category'], string> = {
  hwid: 'HWID',
  payment: 'Оплата',
  key: 'Ключ',
  api: 'API',
};

const STATUS_LABELS: Record<SupportTicket['status'], { label: string; cls: string }> = {
  open: {
    label: 'Открыт',
    cls: 'border-[#735619] bg-[#1C160A] text-[#D8A848]',
  },
  answered: {
    label: 'Есть ответ',
    cls: 'border-[#1F573C] bg-[#0B1711] text-[#38B87C]',
  },
  closed: {
    label: 'Закрыт',
    cls: 'border-line-strong bg-surface-void text-gray-400',
  },
};

interface TicketsWorkspaceProps {
  /** Compact heading when embedded inside Profile -> «Мои обращения» tab */
  embedded?: boolean;
}

export const TicketsWorkspace: React.FC<TicketsWorkspaceProps> = ({ embedded = false }) => {
  const { tickets, createTicket, replyToTicket } = useDeck();

  const [activeId, setActiveId] = useState<string>(tickets[0]?.id ?? '');
  const [reply, setReply] = useState<string>('');
  const [isNewOpen, setIsNewOpen] = useState<boolean>(false);

  const [newSubject, setNewSubject] = useState<string>('');
  const [newCategory, setNewCategory] = useState<SupportTicket['category']>('hwid');
  const [newOrderRef, setNewOrderRef] = useState<string>('');
  const [newBody, setNewBody] = useState<string>('');

  useEffect(() => {
    if (!tickets.find((t) => t.id === activeId) && tickets.length > 0) {
      setActiveId(tickets[0].id);
    }
  }, [tickets, activeId]);

  const activeTicket = tickets.find((t) => t.id === activeId) ?? tickets[0];

  const handleSendReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reply.trim() || !activeTicket) return;
    replyToTicket(activeTicket.id, reply);
    setReply('');
  };

  const handleCreateTicket = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubject.trim()) return;
    const created = createTicket({
      subject: newSubject,
      category: newCategory,
      message: newBody.trim() || newSubject,
      orderRef: newOrderRef,
    });
    setActiveId(created.id);
    setNewSubject('');
    setNewOrderRef('');
    setNewBody('');
    setIsNewOpen(false);
  };

  return (
    <div className="w-full">
      {/* =====================================================================
          ОПЕРАТИВНАЯ ПОМОЩЬ В TELEGRAM BANNER
          ===================================================================== */}
      <section className="p-4 sm:p-6 lg:px-8 border-b border-line bg-surface-subtle flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start sm:items-center gap-3.5 min-w-0">
          <div className="h-10 w-10 border border-[#4E95B8]/40 bg-[#4E95B8]/15 text-[#6CB2D4] flex items-center justify-center shrink-0">
            <Send className="h-4 w-4" />
          </div>
          <div className="min-w-0 space-y-0.5">
            <h2 className="heading-card font-extrabold uppercase text-white">
              Оперативная помощь в Telegram
            </h2>
            <p className="text-xs text-gray-400 leading-relaxed">
              Нужен быстрый ответ по заказу или товару? Наш саппорт на связи напрямую в Telegram.
            </p>
          </div>
        </div>

        <a
          href="https://t.me/resethwid"
          target="_blank"
          rel="noreferrer"
          className="chamfer-dark px-4 py-2.5 font-tech-mono text-xs uppercase text-[#6CB2D4] border-[#4E95B8]/40 hover:border-[#6CB2D4] whitespace-nowrap shrink-0 self-stretch sm:self-start md:self-auto"
        >
          <Send className="h-3.5 w-3.5 shrink-0" />
          <span>Чат в Telegram: @resethwid</span>
          <ArrowUpRight className="h-3.5 w-3.5 shrink-0" />
        </a>
      </section>

      {/* =====================================================================
          ВАШИ ОБРАЩЕНИЯ (ТИКЕТЫ) HEADER BAR
          ===================================================================== */}
      <section className="px-4 sm:px-8 py-4 border-b border-line bg-surface-cell flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <MessageSquare className="h-4 w-4 text-accent-text shrink-0" />
          {embedded ? (
            <h2 className="heading-section font-extrabold uppercase text-white">
              Ваши обращения (тикеты)
            </h2>
          ) : (
            <h1 className="heading-page font-extrabold uppercase text-white">
              Ваши обращения (тикеты)
            </h1>
          )}
        </div>

        <button
          type="button"
          onClick={() => setIsNewOpen((v) => !v)}
          className="chamfer-orange px-4 sm:px-5 py-2.5 font-tech-mono text-xs uppercase whitespace-nowrap shrink-0 self-start sm:self-auto"
        >
          {isNewOpen ? (
            <>
              <X className="h-3.5 w-3.5" />
              <span>Закрыть форму</span>
            </>
          ) : (
            <>
              <MessageSquarePlus className="h-4 w-4" />
              <span>+ Создать тикет</span>
            </>
          )}
        </button>
      </section>

      {/* =====================================================================
          INLINE CREATE TICKET FORM
          ===================================================================== */}
      {isNewOpen && (
        <form
          onSubmit={handleCreateTicket}
          className="p-4 sm:p-6 lg:px-8 border-b border-accent bg-surface-subtle space-y-4"
        >
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
            <div className="md:col-span-6 space-y-1.5">
              <label className="font-tech-mono text-[10px] uppercase tracking-wider text-gray-400 block">
                Тема обращения *
              </label>
              <input
                type="text"
                required
                value={newSubject}
                onChange={(e) => setNewSubject(e.target.value)}
                placeholder="Например: Сброс HWID после переустановки Windows..."
                className="w-full border border-line bg-surface-void px-3.5 py-2.5 font-tech-mono text-xs text-white placeholder-gray-500 focus:outline-none focus:border-accent"
              />
            </div>

            <div className="md:col-span-3 space-y-1.5">
              <label className="font-tech-mono text-[10px] uppercase tracking-wider text-gray-400 block">
                Категория
              </label>
              <div className="grid grid-cols-2 border border-line divide-x divide-y divide-line bg-surface-void">
                {(Object.keys(CATEGORY_LABELS) as Array<SupportTicket['category']>).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setNewCategory(cat)}
                    className={`px-2 py-2 font-tech-mono text-[10px] uppercase transition-colors cursor-pointer truncate ${
                      newCategory === cat
                        ? 'bg-accent text-white font-bold'
                        : 'text-gray-400 hover:text-white'
                    }`}
                  >
                    {CATEGORY_SHORT_LABELS[cat]}
                  </button>
                ))}
              </div>
            </div>

            <div className="md:col-span-3 space-y-1.5">
              <label className="font-tech-mono text-[10px] uppercase tracking-wider text-gray-400 block">
                Номер заказа (опционально)
              </label>
              <input
                type="text"
                value={newOrderRef}
                onChange={(e) => setNewOrderRef(e.target.value)}
                placeholder="FZ-90482"
                className="w-full border border-line bg-surface-void px-3.5 py-2.5 font-tech-mono text-xs text-white placeholder-gray-500 focus:outline-none focus:border-accent"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="font-tech-mono text-[10px] uppercase tracking-wider text-gray-400 block">
              Описание проблемы
            </label>
            <textarea
              rows={3}
              value={newBody}
              onChange={(e) => setNewBody(e.target.value)}
              placeholder="Опишите детали: ключ, ошибку лоадера или вопрос по оплате..."
              className="w-full border border-line bg-surface-void px-3.5 py-2.5 font-tech-mono text-xs text-white placeholder-gray-500 focus:outline-none focus:border-accent resize-y"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="submit"
              className="chamfer-orange px-6 py-2.5 font-tech-mono text-xs uppercase tracking-wider whitespace-nowrap"
            >
              Отправить обращение
            </button>
            <button
              type="button"
              onClick={() => setIsNewOpen(false)}
              className="chamfer-dark px-4 py-2.5 font-tech-mono text-xs uppercase whitespace-nowrap"
            >
              Отмена
            </button>
          </div>
        </form>
      )}

      {/* =====================================================================
          EMPTY STATE OR SPLIT TICKET WORKSPACE
          ===================================================================== */}
      {tickets.length === 0 ? (
        <section className="p-8 sm:p-14 border-b border-line bg-surface-void text-center">
          <div className="max-w-md mx-auto space-y-4">
            <div className="mx-auto h-12 w-12 border border-line-strong bg-surface-cell text-accent-text flex items-center justify-center">
              <MessageSquare className="h-5 w-5" />
            </div>
            <div className="space-y-1.5">
              <h3 className="heading-card font-extrabold uppercase text-white">
                У вас пока нет созданных тикетов
              </h3>
              <p className="text-xs sm:text-sm text-gray-400 leading-relaxed">
                Если у вас возник вопрос по заказу или товару — вы можете открыть обращение на
                сайте или написать нам в Telegram.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setIsNewOpen(true)}
                className="chamfer-orange px-5 py-2.5 font-tech-mono text-xs uppercase whitespace-nowrap"
              >
                Создать обращение на сайте
              </button>
              <a
                href="https://t.me/resethwid"
                target="_blank"
                rel="noreferrer"
                className="chamfer-dark px-5 py-2.5 font-tech-mono text-xs uppercase whitespace-nowrap"
              >
                <Send className="h-3.5 w-3.5 text-[#6CB2D4]" />
                <span>Написать в Telegram</span>
              </a>
            </div>
          </div>
        </section>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 border-b border-line min-h-[420px]">
          <div className="lg:col-span-4 border-b lg:border-b-0 lg:border-r border-line divide-y divide-line bg-surface-subtle">
            {tickets.map((t) => {
              const st = STATUS_LABELS[t.status];
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActiveId(t.id)}
                  className={`w-full p-4 sm:p-5 text-left transition-colors cursor-pointer space-y-1.5 ${
                    activeTicket && t.id === activeTicket.id
                      ? 'bg-surface-hover border-l-2 border-l-accent'
                      : 'hover:bg-surface-hover'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 font-tech-mono text-[10px]">
                    <span className="text-accent-text font-bold">#{t.id}</span>
                    <span className={`border px-1.5 py-0.5 uppercase ${st.cls}`}>{st.label}</span>
                  </div>
                  <div className="font-brutal text-sm font-bold uppercase text-white line-clamp-2">
                    {t.subject}
                  </div>
                  <div className="flex items-center justify-between gap-2 font-tech-mono text-[10px] text-gray-500">
                    <span>{CATEGORY_LABELS[t.category]}</span>
                    <span>{t.updatedAt}</span>
                  </div>
                </button>
              );
            })}
          </div>

          {activeTicket && (
            <div className="lg:col-span-8 flex flex-col justify-between bg-surface-void min-w-0">
              <div className="p-4 sm:p-6 space-y-4">
                <div className="pb-3 border-b border-line flex flex-wrap items-center justify-between gap-2">
                  <div className="min-w-0">
                    <span className="font-tech-mono text-[10px] uppercase text-gray-500 block">
                      #{activeTicket.id} · {CATEGORY_LABELS[activeTicket.category]}
                      {activeTicket.orderRef ? ` · Заказ #${activeTicket.orderRef}` : ''}
                    </span>
                    <h3 className="heading-card font-bold uppercase text-white mt-0.5">
                      {activeTicket.subject}
                    </h3>
                  </div>
                  <span
                    className={`border px-2 py-0.5 font-tech-mono text-[10px] uppercase shrink-0 ${
                      STATUS_LABELS[activeTicket.status].cls
                    }`}
                  >
                    {STATUS_LABELS[activeTicket.status].label}
                  </span>
                </div>

                <div className="space-y-3 max-h-[340px] overflow-y-auto pr-1">
                  {activeTicket.messages.map((m) => (
                    <div
                      key={m.id}
                      className={`p-3.5 sm:p-4 border text-xs sm:text-sm max-w-[90%] sm:max-w-[85%] ${
                        m.sender === 'operator'
                          ? 'border-[#1F573C] bg-[#0B1711] mr-auto'
                          : 'border-line bg-surface-cell ml-auto'
                      }`}
                    >
                      <div className="flex justify-between gap-4 font-tech-mono text-[10px] text-gray-500 mb-1">
                        <span
                          className={
                            m.sender === 'operator' ? 'text-[#38B87C]' : 'text-accent-text'
                          }
                        >
                          {m.authorName}
                        </span>
                        <span>{m.timestamp}</span>
                      </div>
                      <p className="text-gray-200 leading-relaxed">{m.text}</p>
                    </div>
                  ))}
                </div>
              </div>

              <form
                onSubmit={handleSendReply}
                className="p-3.5 sm:p-4 border-t border-line bg-surface-cell flex flex-col sm:flex-row gap-2.5"
              >
                <input
                  type="text"
                  value={reply}
                  onChange={(e) => setReply(e.target.value)}
                  placeholder="Сообщение оператору..."
                  className="flex-1 border border-line bg-surface-void px-3.5 py-2.5 font-tech-mono text-xs text-white placeholder-gray-500 focus:outline-none focus:border-accent"
                />
                <button
                  type="submit"
                  className="chamfer-orange px-5 py-2.5 font-tech-mono text-xs uppercase whitespace-nowrap shrink-0"
                >
                  <Send className="h-3.5 w-3.5" />
                  <span>Отправить</span>
                </button>
              </form>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
