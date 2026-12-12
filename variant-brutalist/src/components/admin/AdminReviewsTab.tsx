import React, { useEffect, useState } from 'react';
import {
  ChevronDown,
  Eye,
  EyeOff,
  MessageSquareReply,
  MessageSquareText,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import type { AdminLang, AdminReviewItem } from '../../types/admin';
import { ADMIN_INITIAL_REVIEWS } from '../../data/adminData';

interface AdminReviewsTabProps {
  lang: AdminLang;
}

export const AdminReviewsTab: React.FC<AdminReviewsTabProps> = ({ lang }) => {
  const [reviews, setReviews] = useState<AdminReviewItem[]>(ADMIN_INITIAL_REVIEWS);
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});
  const [replyTarget, setReplyTarget] = useState<AdminReviewItem | null>(null);
  const [replyDraft, setReplyDraft] = useState<string>('');

  useEffect(() => {
    if (!replyTarget) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setReplyTarget(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [replyTarget]);

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const openReplyModal = (review: AdminReviewItem) => {
    setReplyTarget(review);
    setReplyDraft(review.storeReply ?? '');
  };

  const handleSaveReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyTarget) return;
    const cleaned = replyDraft.trim();
    setReviews((prev) =>
      prev.map((r) =>
        r.id === replyTarget.id ? { ...r, storeReply: cleaned || null } : r
      )
    );
    setReplyTarget(null);
  };

  const handleToggleVisibility = (id: string) => {
    setReviews((prev) =>
      prev.map((r) =>
        r.id === id
          ? { ...r, status: r.status === 'published' ? 'hidden' : 'published' }
          : r
      )
    );
  };

  const handleDelete = (id: string) => {
    setReviews((prev) => prev.filter((r) => r.id !== id));
  };

  const renderStars = (rating: number) => (
    <div className="inline-flex items-center gap-0.5" aria-label={`${rating} / 5`}>
      {[1, 2, 3, 4, 5].map((idx) => (
        <Star
          key={idx}
          className={`h-3.5 w-3.5 ${
            idx <= rating ? 'fill-[#D8A848] text-[#D8A848]' : 'text-gray-600'
          }`}
        />
      ))}
    </div>
  );

  return (
    <div className="w-full">
      {/* =====================================================================
          1. HEADER
          ===================================================================== */}
      <section className="px-4 sm:px-6 lg:px-8 py-4 sm:py-5 border-b border-line bg-surface-cell flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <Star className="h-4 w-4 text-accent-text shrink-0" />
          <h1 className="heading-page font-extrabold uppercase text-white">
            {lang === 'ru' ? 'Отзывы покупателей' : 'Customer reviews'}
          </h1>
        </div>

        <span className="border border-[#1F573C] bg-[#0B1711] px-3 py-1 font-tech-mono text-[10px] sm:text-[11px] uppercase tracking-wider text-[#38B87C] whitespace-nowrap shrink-0">
          {lang === 'ru' ? 'Всего отзывов' : 'Total reviews'}: {reviews.length}
        </span>
      </section>

      {/* =====================================================================
          2. REVIEWS LIST (DISTINCT BORDERED CARDS + NESTED REVIEW/REPLY BAR)
          ===================================================================== */}
      <section className="border-b border-line bg-surface-void">
        {/* Desktop Column Headers (aligned with card inner padding) */}
        <div className="hidden lg:block px-6 lg:px-8 border-b border-line bg-surface-subtle">
          <div className="grid grid-cols-[155px_minmax(180px,1.3fr)_minmax(130px,0.9fr)_120px_135px_190px] items-center gap-4 px-5 py-3 font-tech-mono text-[10px] sm:text-[11px] uppercase tracking-wider text-gray-400">
            <span>{lang === 'ru' ? 'Дата' : 'Date'}</span>
            <span>{lang === 'ru' ? 'Товар' : 'Product'}</span>
            <span>{lang === 'ru' ? 'Покупатель' : 'Buyer'}</span>
            <span>{lang === 'ru' ? 'Оценка' : 'Rating'}</span>
            <span>{lang === 'ru' ? 'Статус' : 'Status'}</span>
            <span className="text-right">{lang === 'ru' ? 'Действие' : 'Action'}</span>
          </div>
        </div>

        {reviews.length === 0 ? (
          <div className="px-6 py-12 text-center font-tech-mono text-xs text-gray-500">
            {lang === 'ru' ? 'Отзывов пока нет' : 'No reviews yet'}
          </div>
        ) : (
          <div className="p-4 sm:px-6 lg:px-8 py-4 space-y-2.5">
            {reviews.map((rev) => {
              const published = rev.status === 'published';
              const isExpanded = Boolean(expandedIds[rev.id]);

              return (
                <article
                  key={rev.id}
                  className="border border-line bg-surface-cell hover:border-line-strong transition-colors"
                >
                  {/* Primary Row — Desktop */}
                  <div className="hidden lg:grid lg:grid-cols-[155px_minmax(180px,1.3fr)_minmax(130px,0.9fr)_120px_135px_190px] items-center gap-4 px-5 py-3.5">
                    <span className="font-tech-mono text-xs text-gray-400 whitespace-nowrap">
                      {rev.createdAt}
                    </span>

                    <span className="font-brutal text-xs font-bold uppercase text-white truncate">
                      {rev.productName}
                    </span>

                    <span className="font-tech-mono text-xs text-gray-300 truncate">
                      {rev.buyerName}
                    </span>

                    <div className="whitespace-nowrap">{renderStars(rev.rating)}</div>

                    <div className="whitespace-nowrap">
                      <span
                        className={`inline-flex items-center gap-1.5 border px-2 py-0.5 font-tech-mono text-[10px] uppercase tracking-wider ${
                          published
                            ? 'border-[#1F573C] bg-[#0B1711] text-[#38B87C]'
                            : 'border-line-strong bg-surface-void text-gray-400'
                        }`}
                      >
                        <span
                          className={`h-1.5 w-1.5 ${
                            published ? 'bg-[#26A669]' : 'bg-gray-500'
                          }`}
                        />
                        {published
                          ? lang === 'ru'
                            ? 'Опубликован'
                            : 'Published'
                          : lang === 'ru'
                            ? 'Скрыт'
                            : 'Hidden'}
                      </span>
                    </div>

                    <div className="flex items-center justify-end gap-1.5 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => openReplyModal(rev)}
                        className="chamfer-dark px-2.5 py-1.5 font-tech-mono text-[10px] uppercase tracking-wider"
                      >
                        <MessageSquareReply className="h-3.5 w-3.5 text-accent-text" />
                        <span>{lang === 'ru' ? 'Ответить' : 'Reply'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleToggleVisibility(rev.id)}
                        title={
                          published
                            ? lang === 'ru'
                              ? 'Скрыть отзыв'
                              : 'Hide review'
                            : lang === 'ru'
                              ? 'Показать отзыв'
                              : 'Show review'
                        }
                        className="h-8 w-8 border border-line-strong bg-surface-void hover:border-accent text-gray-300 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
                      >
                        {published ? (
                          <EyeOff className="h-3.5 w-3.5" />
                        ) : (
                          <Eye className="h-3.5 w-3.5 text-[#38B87C]" />
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDelete(rev.id)}
                        title={lang === 'ru' ? 'Удалить отзыв' : 'Delete review'}
                        className="h-8 w-8 border border-line-strong bg-surface-void hover:border-[#C44555] hover:bg-[#1A0D10] text-gray-400 hover:text-[#E56B7A] flex items-center justify-center transition-colors cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Primary Row — Mobile / Tablet */}
                  <div className="lg:hidden px-4 pt-3.5 pb-2.5 space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="font-brutal text-xs font-bold uppercase text-white">
                          {rev.productName}
                        </div>
                        <div className="font-tech-mono text-[11px] text-gray-400 mt-0.5">
                          {rev.buyerName} · {rev.createdAt}
                        </div>
                      </div>
                      {renderStars(rev.rating)}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center gap-1.5 border px-2 py-0.5 font-tech-mono text-[10px] uppercase ${
                          published
                            ? 'border-[#1F573C] bg-[#0B1711] text-[#38B87C]'
                            : 'border-line-strong bg-surface-void text-gray-400'
                        }`}
                      >
                        <span
                          className={`h-1.5 w-1.5 ${
                            published ? 'bg-[#26A669]' : 'bg-gray-500'
                          }`}
                        />
                        {published
                          ? lang === 'ru'
                            ? 'Опубликован'
                            : 'Published'
                          : lang === 'ru'
                            ? 'Скрыт'
                            : 'Hidden'}
                      </span>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openReplyModal(rev)}
                          className="chamfer-dark px-2.5 py-1.5 font-tech-mono text-[10px] uppercase"
                        >
                          {lang === 'ru' ? 'Ответить' : 'Reply'}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleToggleVisibility(rev.id)}
                          className="h-7 w-7 border border-line-strong bg-surface-void text-gray-300 flex items-center justify-center cursor-pointer"
                        >
                          {published ? (
                            <EyeOff className="h-3.5 w-3.5" />
                          ) : (
                            <Eye className="h-3.5 w-3.5 text-[#38B87C]" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(rev.id)}
                          className="h-7 w-7 border border-line-strong bg-surface-void text-[#E56B7A] flex items-center justify-center cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Nested Inset Review / Store Reply Bar */}
                  <div className="px-4 lg:px-5 pb-3">
                    <div className="border border-white/[0.06] bg-surface-inset px-3 py-2 flex flex-col sm:flex-row sm:items-center gap-2.5 sm:gap-4">
                      <button
                        type="button"
                        onClick={() => toggleExpand(rev.id)}
                        aria-expanded={isExpanded}
                        className={`inline-flex items-center gap-2 border px-2.5 py-1 font-tech-mono text-[10px] sm:text-[11px] uppercase tracking-wider transition-colors self-start sm:self-auto shrink-0 whitespace-nowrap cursor-pointer ${
                          isExpanded
                            ? 'border-accent bg-accent/15 text-white'
                            : 'border-line bg-surface-cell text-gray-300 hover:border-accent hover:text-white'
                        }`}
                      >
                        <MessageSquareText className="h-3.5 w-3.5 text-accent-text shrink-0" />
                        <span>
                          {isExpanded
                            ? lang === 'ru'
                              ? 'Скрыть текст отзыва'
                              : 'Hide review text'
                            : lang === 'ru'
                              ? 'Смотреть текст отзыва'
                              : 'View review text'}
                        </span>
                        <ChevronDown
                          className={`h-3.5 w-3.5 transition-transform duration-150 ${
                            isExpanded ? 'rotate-180 text-accent-text' : 'text-gray-400'
                          }`}
                        />
                      </button>

                      <div className="flex items-baseline gap-2 min-w-0 flex-1 text-xs">
                        <span className="font-tech-mono text-[10px] uppercase tracking-wider text-gray-500 shrink-0">
                          {lang === 'ru' ? 'Ответ магазина:' : 'Store reply:'}
                        </span>
                        {rev.storeReply ? (
                          <span className="text-gray-200 truncate">{rev.storeReply}</span>
                        ) : (
                          <span className="font-tech-mono text-[11px] text-gray-500">
                            {lang === 'ru' ? 'Ответа пока нет' : 'No reply yet'}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Expanded Review & Store Reply Panel */}
                    {isExpanded && (
                      <div className="mt-2 grid grid-cols-1 lg:grid-cols-2 gap-2.5">
                        <div className="border border-white/[0.06] bg-surface-void p-3.5 space-y-1.5">
                          <span className="font-tech-mono text-[10px] uppercase tracking-wider text-gray-400 block">
                            {lang === 'ru' ? 'Текст отзыва покупателя' : 'Customer review text'}
                          </span>
                          <p className="text-xs sm:text-sm text-gray-100 leading-relaxed">
                            {rev.comment}
                          </p>
                        </div>

                        <div className="border border-white/[0.06] bg-surface-void p-3.5 space-y-1.5 flex flex-col justify-between gap-2">
                          <div className="space-y-1.5">
                            <span className="font-tech-mono text-[10px] uppercase tracking-wider text-accent-text block">
                              {lang === 'ru' ? 'Ответ магазина' : 'Store reply'}
                            </span>
                            {rev.storeReply ? (
                              <p className="text-xs sm:text-sm text-gray-200 leading-relaxed">
                                {rev.storeReply}
                              </p>
                            ) : (
                              <p className="font-tech-mono text-xs text-gray-500">
                                {lang === 'ru' ? 'Ответа пока нет' : 'No reply yet'}
                              </p>
                            )}
                          </div>

                          {!rev.storeReply && (
                            <div>
                              <button
                                type="button"
                                onClick={() => openReplyModal(rev)}
                                className="chamfer-dark px-3 py-1.5 font-tech-mono text-[10px] uppercase tracking-wider"
                              >
                                <MessageSquareReply className="h-3.5 w-3.5 text-accent-text" />
                                <span>{lang === 'ru' ? 'Написать ответ' : 'Write reply'}</span>
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* =====================================================================
          3. STORE REPLY MODAL
          ===================================================================== */}
      {replyTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <button
            type="button"
            aria-label={lang === 'ru' ? 'Закрыть' : 'Close'}
            onClick={() => setReplyTarget(null)}
            className="fixed inset-0 bg-black/75 backdrop-blur-[2px]"
          />

          <div
            role="dialog"
            aria-modal="true"
            className="relative z-10 w-full max-w-lg border border-line-strong bg-surface-solid shadow-2xl"
          >
            <div className="px-5 py-4 border-b border-line bg-surface-cell flex items-center justify-between gap-3">
              <h2 className="font-brutal text-sm sm:text-base font-extrabold uppercase text-white">
                {lang === 'ru' ? 'Ответ от имени магазина' : 'Reply as store'}
              </h2>
              <button
                type="button"
                onClick={() => setReplyTarget(null)}
                className="h-8 w-8 border border-line-strong bg-surface-void text-gray-400 hover:border-accent hover:text-white flex items-center justify-center cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSaveReply} className="p-5 space-y-4">
              <div className="border border-line bg-surface-inset p-3.5 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-tech-mono text-[11px] font-bold text-white">
                    {replyTarget.buyerName} · {replyTarget.productName}
                  </span>
                  {renderStars(replyTarget.rating)}
                </div>
                <p className="text-xs text-gray-300 leading-relaxed">{replyTarget.comment}</p>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="review-store-reply"
                  className="font-tech-mono text-[11px] uppercase tracking-wider text-gray-400 block"
                >
                  {lang === 'ru' ? 'Текст ответа' : 'Reply text'}
                </label>
                <textarea
                  id="review-store-reply"
                  rows={4}
                  value={replyDraft}
                  onChange={(e) => setReplyDraft(e.target.value)}
                  placeholder={
                    lang === 'ru'
                      ? 'Напишите официальный ответ покупателю...'
                      : 'Write an official store response...'
                  }
                  className="w-full border border-line bg-surface-cell px-3.5 py-2.5 text-xs sm:text-sm text-white placeholder-gray-500 focus:outline-none focus:border-accent resize-y"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-line">
                <button
                  type="button"
                  onClick={() => setReplyTarget(null)}
                  className="chamfer-dark px-4 py-2 font-tech-mono text-xs uppercase tracking-wider"
                >
                  {lang === 'ru' ? 'Отмена' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  className="chamfer-orange px-5 py-2 font-tech-mono text-xs uppercase tracking-wider"
                >
                  {lang === 'ru' ? 'Сохранить' : 'Save'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
