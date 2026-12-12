import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  Check,
  FileText,
  Newspaper,
  Pencil,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import type {
  AdminArticleItem,
  AdminInfoPageItem,
  AdminLang,
} from '../../types/admin';
import {
  ADMIN_INITIAL_ARTICLES,
  ADMIN_INITIAL_INFO_PAGES,
} from '../../data/adminData';

interface AdminContentTabProps {
  lang: AdminLang;
}

type ContentSubTab = 'articles' | 'pages';

function formatDateTime(): string {
  const now = new Date();
  const dd = String(now.getDate()).padStart(2, '0');
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const yyyy = now.getFullYear();
  const hh = String(now.getHours()).padStart(2, '0');
  const min = String(now.getMinutes()).padStart(2, '0');
  return `${dd}.${mm}.${yyyy} ${hh}:${min}`;
}

function slugifyTitle(title: string): string {
  const base = title
    .toLowerCase()
    .replace(/[^a-z0-9а-яё\s-]/gi, '')
    .trim()
    .replace(/\s+/g, '-')
    .slice(0, 36);
  return `/news/${base || `post-${Date.now().toString().slice(-4)}`}`;
}

export const AdminContentTab: React.FC<AdminContentTabProps> = ({ lang }) => {
  const [subTab, setSubTab] = useState<ContentSubTab>('articles');
  const [articles, setArticles] = useState<AdminArticleItem[]>(ADMIN_INITIAL_ARTICLES);
  const [infoPages, setInfoPages] = useState<AdminInfoPageItem[]>(ADMIN_INITIAL_INFO_PAGES);

  // Article modal state
  const [articleModalOpen, setArticleModalOpen] = useState(false);
  const [editingArticleId, setEditingArticleId] = useState<string | null>(null);
  const [articleTitle, setArticleTitle] = useState('');
  const [articleCover, setArticleCover] = useState('');
  const [articleHtml, setArticleHtml] = useState('');
  const [articlePublished, setArticlePublished] = useState(true);

  // Info page modal state
  const [editingPage, setEditingPage] = useState<AdminInfoPageItem | null>(null);
  const [pageTitle, setPageTitle] = useState('');
  const [pageHtml, setPageHtml] = useState('');

  useEffect(() => {
    if (!articleModalOpen && !editingPage) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setArticleModalOpen(false);
        setEditingPage(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [articleModalOpen, editingPage]);

  const openCreateArticle = () => {
    setEditingArticleId(null);
    setArticleTitle('');
    setArticleCover('');
    setArticleHtml('<p></p>');
    setArticlePublished(true);
    setArticleModalOpen(true);
  };

  const openEditArticle = (item: AdminArticleItem) => {
    setEditingArticleId(item.id);
    setArticleTitle(item.title);
    setArticleCover(item.coverUrl);
    setArticleHtml(item.htmlContent);
    setArticlePublished(item.published);
    setArticleModalOpen(true);
  };

  const handleSaveArticle = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedTitle = articleTitle.trim();
    if (!cleanedTitle) return;

    if (editingArticleId) {
      setArticles((prev) =>
        prev.map((a) =>
          a.id === editingArticleId
            ? {
                ...a,
                title: cleanedTitle,
                coverUrl: articleCover.trim(),
                htmlContent: articleHtml,
                published: articlePublished,
              }
            : a
        )
      );
    } else {
      const next: AdminArticleItem = {
        id: `art-${Date.now()}`,
        title: cleanedTitle,
        slug: slugifyTitle(cleanedTitle),
        coverUrl: articleCover.trim(),
        htmlContent: articleHtml,
        createdAt: formatDateTime(),
        published: articlePublished,
      };
      setArticles((prev) => [next, ...prev]);
    }
    setArticleModalOpen(false);
  };

  const handleDeleteArticle = (id: string) => {
    setArticles((prev) => prev.filter((a) => a.id !== id));
  };

  const openEditPage = (page: AdminInfoPageItem) => {
    setEditingPage(page);
    setPageTitle(page.title);
    setPageHtml(page.htmlContent);
  };

  const handleSavePage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPage || !pageTitle.trim()) return;
    setInfoPages((prev) =>
      prev.map((p) =>
        p.id === editingPage.id
          ? {
              ...p,
              title: pageTitle.trim(),
              htmlContent: pageHtml,
              updatedAt: formatDateTime(),
            }
          : p
      )
    );
    setEditingPage(null);
  };

  return (
    <div className="w-full">
      {/* =====================================================================
          1. HEADER WITH SUB-TAB SWITCHER
          ===================================================================== */}
      <section className="px-4 sm:px-6 lg:px-8 py-4 sm:py-5 border-b border-line bg-surface-cell flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <FileText className="h-4 w-4 text-accent-text shrink-0" />
          <h1 className="heading-page font-extrabold uppercase text-white">
            {lang === 'ru' ? 'Управление контентом' : 'Content management'}
          </h1>
        </div>

        <div className="inline-flex border border-line bg-surface-void divide-x divide-line self-start lg:self-auto">
          <button
            type="button"
            onClick={() => setSubTab('articles')}
            className={`px-3.5 py-2 font-tech-mono text-[11px] uppercase tracking-wider inline-flex items-center gap-2 transition-colors whitespace-nowrap cursor-pointer ${
              subTab === 'articles'
                ? 'bg-accent text-white font-bold'
                : 'text-gray-400 hover:bg-surface-hover hover:text-white'
            }`}
          >
            <Newspaper className="h-3.5 w-3.5 shrink-0" />
            <span>
              {lang === 'ru' ? 'Новости и статьи' : 'News & articles'} ({articles.length})
            </span>
          </button>

          <button
            type="button"
            onClick={() => setSubTab('pages')}
            className={`px-3.5 py-2 font-tech-mono text-[11px] uppercase tracking-wider inline-flex items-center gap-2 transition-colors whitespace-nowrap cursor-pointer ${
              subTab === 'pages'
                ? 'bg-accent text-white font-bold'
                : 'text-gray-400 hover:bg-surface-hover hover:text-white'
            }`}
          >
            <FileText className="h-3.5 w-3.5 shrink-0" />
            <span>
              {lang === 'ru' ? 'Информационные страницы' : 'Info pages'} ({infoPages.length})
            </span>
          </button>
        </div>
      </section>

      {/* =====================================================================
          2A. ARTICLES SUB-TAB
          ===================================================================== */}
      {subTab === 'articles' && (
        <section className="border-b border-line bg-surface-void">
          <div className="px-4 sm:px-6 lg:px-8 py-3.5 border-b border-line bg-surface-subtle flex items-center justify-between gap-3">
            <span className="font-tech-mono text-[11px] uppercase tracking-wider text-gray-400">
              {lang === 'ru' ? 'Лента публикаций' : 'Publications feed'} · {articles.length}
            </span>
            <button
              type="button"
              onClick={openCreateArticle}
              className="chamfer-orange px-4 py-2 font-tech-mono text-[11px] uppercase tracking-wider whitespace-nowrap shrink-0"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>{lang === 'ru' ? 'Добавить статью' : 'Add article'}</span>
            </button>
          </div>

          {/* Desktop table */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full min-w-[700px] border-collapse text-left">
              <thead>
                <tr className="border-b border-line bg-surface-subtle font-tech-mono text-[10px] sm:text-[11px] uppercase tracking-wider text-gray-400">
                  <th className="px-6 lg:px-8 py-3 font-medium">
                    {lang === 'ru' ? 'Статья / Новость' : 'Article / News'}
                  </th>
                  <th className="px-4 py-3 font-medium">
                    {lang === 'ru' ? 'Ссылка' : 'Link'}
                  </th>
                  <th className="px-4 py-3 font-medium">
                    {lang === 'ru' ? 'Дата' : 'Date'}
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
                {articles.length === 0 ? (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-6 py-12 text-center font-tech-mono text-xs text-gray-500"
                    >
                      {lang === 'ru' ? 'Статей пока нет' : 'No articles yet'}
                    </td>
                  </tr>
                ) : (
                  articles.map((item) => (
                    <tr
                      key={item.id}
                      className="hover:bg-surface-hover/60 transition-colors font-tech-mono text-xs"
                    >
                      <td className="px-6 lg:px-8 py-4 font-sans text-sm font-semibold text-white">
                        {item.title}
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap">
                        <Link
                          to={item.slug}
                          className="inline-flex items-center gap-1 text-accent-text hover:underline"
                        >
                          <span>{item.slug}</span>
                          <ArrowUpRight className="h-3 w-3" />
                        </Link>
                      </td>
                      <td className="px-4 py-4 text-gray-400 whitespace-nowrap">
                        {item.createdAt}
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1.5 border px-2 py-0.5 text-[10px] uppercase tracking-wider ${
                            item.published
                              ? 'border-[#1F573C] bg-[#0B1711] text-[#38B87C]'
                              : 'border-line-strong bg-surface-cell text-gray-400'
                          }`}
                        >
                          <span
                            className={`h-1.5 w-1.5 ${
                              item.published ? 'bg-[#26A669]' : 'bg-gray-500'
                            }`}
                          />
                          {item.published
                            ? lang === 'ru'
                              ? 'Опубликован'
                              : 'Published'
                            : lang === 'ru'
                              ? 'Черновик'
                              : 'Draft'}
                        </span>
                      </td>
                      <td className="px-6 lg:px-8 py-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEditArticle(item)}
                            className="chamfer-dark px-3 py-1.5 font-tech-mono text-[11px] uppercase tracking-wider"
                          >
                            {lang === 'ru' ? 'Редактировать' : 'Edit'}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteArticle(item.id)}
                            className="border border-[#5E2530] bg-[#1A0D10] hover:border-[#C44555] text-[#E56B7A] px-3 py-1.5 font-tech-mono text-[11px] uppercase tracking-wider transition-colors cursor-pointer"
                          >
                            {lang === 'ru' ? 'Удалить' : 'Delete'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Mobile cards */}
          <div className="md:hidden divide-y divide-line">
            {articles.length === 0 ? (
              <div className="px-4 py-12 text-center font-tech-mono text-xs text-gray-500">
                {lang === 'ru' ? 'Статей пока нет' : 'No articles yet'}
              </div>
            ) : (
              articles.map((item) => (
                <div key={item.id} className="p-4 space-y-2.5 bg-surface-void">
                  <div className="text-sm font-semibold text-white">{item.title}</div>
                  <div className="flex flex-wrap items-center gap-2 font-tech-mono text-[11px]">
                    <Link
                      to={item.slug}
                      className="inline-flex items-center gap-1 text-accent-text"
                    >
                      <span>{item.slug}</span>
                      <ArrowUpRight className="h-3 w-3" />
                    </Link>
                    <span className="text-gray-500">· {item.createdAt}</span>
                  </div>
                  <div className="flex items-center justify-between gap-2 pt-1">
                    <span
                      className={`inline-flex items-center gap-1.5 border px-2 py-0.5 font-tech-mono text-[10px] uppercase ${
                        item.published
                          ? 'border-[#1F573C] bg-[#0B1711] text-[#38B87C]'
                          : 'border-line-strong bg-surface-cell text-gray-400'
                      }`}
                    >
                      {item.published
                        ? lang === 'ru'
                          ? 'Опубликован'
                          : 'Published'
                        : lang === 'ru'
                          ? 'Черновик'
                          : 'Draft'}
                    </span>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEditArticle(item)}
                        className="chamfer-dark px-3 py-1.5 font-tech-mono text-[10px] uppercase"
                      >
                        {lang === 'ru' ? 'Редактировать' : 'Edit'}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteArticle(item.id)}
                        className="h-8 w-8 border border-[#5E2530] bg-[#1A0D10] text-[#E56B7A] flex items-center justify-center cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      )}

      {/* =====================================================================
          2B. INFO PAGES SUB-TAB
          ===================================================================== */}
      {subTab === 'pages' && (
        <section className="border-b border-line bg-surface-void">
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full min-w-[680px] border-collapse text-left">
              <thead>
                <tr className="border-b border-line bg-surface-subtle font-tech-mono text-[10px] sm:text-[11px] uppercase tracking-wider text-gray-400">
                  <th className="px-6 lg:px-8 py-3 font-medium">
                    {lang === 'ru' ? 'Страница' : 'Page'}
                  </th>
                  <th className="px-4 py-3 font-medium">
                    {lang === 'ru' ? 'Адрес страницы' : 'Page URL'}
                  </th>
                  <th className="px-4 py-3 font-medium">
                    {lang === 'ru' ? 'Последнее обновление' : 'Last updated'}
                  </th>
                  <th className="px-6 lg:px-8 py-3 font-medium text-right">
                    {lang === 'ru' ? 'Действия' : 'Actions'}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {infoPages.map((page) => (
                  <tr
                    key={page.id}
                    className="hover:bg-surface-hover/60 transition-colors font-tech-mono text-xs"
                  >
                    <td className="px-6 lg:px-8 py-4 font-sans text-sm font-semibold text-white">
                      {page.title}
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap">
                      <Link
                        to={page.path}
                        className="inline-flex items-center gap-1 text-accent-text hover:underline"
                      >
                        <span>{page.path}</span>
                        <ArrowUpRight className="h-3 w-3" />
                      </Link>
                    </td>
                    <td className="px-4 py-4 text-gray-400 whitespace-nowrap">
                      {page.updatedAt}
                    </td>
                    <td className="px-6 lg:px-8 py-4 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => openEditPage(page)}
                        className="chamfer-dark px-3 py-1.5 font-tech-mono text-[11px] uppercase tracking-wider"
                      >
                        <Pencil className="h-3 w-3 text-accent-text" />
                        <span>{lang === 'ru' ? 'Редактировать' : 'Edit'}</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="md:hidden divide-y divide-line">
            {infoPages.map((page) => (
              <div key={page.id} className="p-4 space-y-2.5 bg-surface-void">
                <div className="text-sm font-semibold text-white">{page.title}</div>
                <div className="flex flex-wrap items-center justify-between gap-2 font-tech-mono text-[11px]">
                  <Link
                    to={page.path}
                    className="inline-flex items-center gap-1 text-accent-text"
                  >
                    <span>{page.path}</span>
                    <ArrowUpRight className="h-3 w-3" />
                  </Link>
                  <span className="text-gray-500">{page.updatedAt}</span>
                </div>
                <div className="flex justify-end pt-1">
                  <button
                    type="button"
                    onClick={() => openEditPage(page)}
                    className="chamfer-dark px-3 py-1.5 font-tech-mono text-[10px] uppercase"
                  >
                    <Pencil className="h-3 w-3 text-accent-text" />
                    <span>{lang === 'ru' ? 'Редактировать' : 'Edit'}</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* =====================================================================
          3. MODAL: CREATE / EDIT ARTICLE
          ===================================================================== */}
      {articleModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <button
            type="button"
            aria-label={lang === 'ru' ? 'Закрыть' : 'Close'}
            onClick={() => setArticleModalOpen(false)}
            className="fixed inset-0 bg-black/75 backdrop-blur-[2px]"
          />

          <div
            role="dialog"
            aria-modal="true"
            className="relative z-10 w-full max-w-2xl max-h-[90vh] flex flex-col border border-line-strong bg-surface-solid shadow-2xl"
          >
            <div className="px-5 py-4 border-b border-line bg-surface-cell flex items-center justify-between gap-3 shrink-0">
              <h2 className="font-brutal text-sm sm:text-base font-extrabold uppercase text-white">
                {editingArticleId
                  ? lang === 'ru'
                    ? 'Редактирование статьи'
                    : 'Edit article'
                  : lang === 'ru'
                    ? 'Новая статья'
                    : 'New article'}
              </h2>
              <button
                type="button"
                onClick={() => setArticleModalOpen(false)}
                className="h-8 w-8 border border-line-strong bg-surface-void text-gray-400 hover:border-accent hover:text-white flex items-center justify-center cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form
              onSubmit={handleSaveArticle}
              className="p-5 space-y-4 overflow-y-auto bg-surface-void"
            >
              <div className="space-y-1.5">
                <label
                  htmlFor="article-title-input"
                  className="font-tech-mono text-[11px] uppercase tracking-wider text-gray-400 block"
                >
                  {lang === 'ru' ? 'Заголовок статьи' : 'Article title'}
                </label>
                <input
                  id="article-title-input"
                  type="text"
                  required
                  value={articleTitle}
                  onChange={(e) => setArticleTitle(e.target.value)}
                  placeholder={
                    lang === 'ru' ? 'Введите заголовок...' : 'Enter article title...'
                  }
                  className="w-full border border-line bg-surface-cell px-3.5 py-2.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-accent"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="article-cover-input"
                  className="font-tech-mono text-[11px] uppercase tracking-wider text-gray-400 block"
                >
                  {lang === 'ru' ? 'Ссылка на обложку' : 'Cover image URL'}
                </label>
                <input
                  id="article-cover-input"
                  type="text"
                  value={articleCover}
                  onChange={(e) => setArticleCover(e.target.value)}
                  placeholder="https://..."
                  className="w-full border border-line bg-surface-cell px-3.5 py-2.5 font-tech-mono text-xs text-white placeholder-gray-500 focus:outline-none focus:border-accent"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="article-html-input"
                  className="font-tech-mono text-[11px] uppercase tracking-wider text-gray-400 block"
                >
                  {lang === 'ru'
                    ? 'Текст статьи (HTML поддерживается)'
                    : 'Article body (HTML supported)'}
                </label>
                <textarea
                  id="article-html-input"
                  rows={8}
                  value={articleHtml}
                  onChange={(e) => setArticleHtml(e.target.value)}
                  className="w-full border border-line bg-surface-inset px-3.5 py-3 font-tech-mono text-xs text-gray-200 placeholder-gray-500 focus:outline-none focus:border-accent leading-relaxed resize-y"
                />
              </div>

              <button
                type="button"
                onClick={() => setArticlePublished((v) => !v)}
                role="checkbox"
                aria-checked={articlePublished}
                className="inline-flex items-center gap-2.5 cursor-pointer select-none group"
              >
                <span
                  className={`h-4 w-4 border flex items-center justify-center transition-colors ${
                    articlePublished
                      ? 'border-accent bg-accent text-white'
                      : 'border-line-strong bg-surface-cell group-hover:border-accent'
                  }`}
                >
                  {articlePublished && <Check className="h-3 w-3 stroke-[3]" />}
                </span>
                <span className="font-tech-mono text-xs uppercase tracking-wider text-gray-200">
                  {lang === 'ru' ? 'Опубликован' : 'Published'}
                </span>
              </button>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-line">
                <button
                  type="button"
                  onClick={() => setArticleModalOpen(false)}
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

      {/* =====================================================================
          4. MODAL: EDIT INFO PAGE
          ===================================================================== */}
      {editingPage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <button
            type="button"
            aria-label={lang === 'ru' ? 'Закрыть' : 'Close'}
            onClick={() => setEditingPage(null)}
            className="fixed inset-0 bg-black/75 backdrop-blur-[2px]"
          />

          <div
            role="dialog"
            aria-modal="true"
            className="relative z-10 w-full max-w-2xl max-h-[90vh] flex flex-col border border-line-strong bg-surface-solid shadow-2xl"
          >
            <div className="px-5 py-4 border-b border-line bg-surface-cell flex items-start justify-between gap-3 shrink-0">
              <div className="space-y-0.5 min-w-0">
                <h2 className="font-brutal text-sm sm:text-base font-extrabold uppercase text-white">
                  {lang === 'ru' ? 'Редактирование страницы' : 'Edit info page'}
                </h2>
                <div className="font-tech-mono text-[11px] text-accent-text">
                  {lang === 'ru' ? 'Адрес' : 'Path'}: {editingPage.path}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setEditingPage(null)}
                className="h-8 w-8 border border-line-strong bg-surface-void text-gray-400 hover:border-accent hover:text-white flex items-center justify-center shrink-0 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form
              onSubmit={handleSavePage}
              className="p-5 space-y-4 overflow-y-auto bg-surface-void"
            >
              <div className="space-y-1.5">
                <label
                  htmlFor="info-page-title-input"
                  className="font-tech-mono text-[11px] uppercase tracking-wider text-gray-400 block"
                >
                  {lang === 'ru' ? 'Название страницы' : 'Page title'}
                </label>
                <input
                  id="info-page-title-input"
                  type="text"
                  required
                  value={pageTitle}
                  onChange={(e) => setPageTitle(e.target.value)}
                  className="w-full border border-line bg-surface-cell px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-accent"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="info-page-html-input"
                  className="font-tech-mono text-[11px] uppercase tracking-wider text-gray-400 block"
                >
                  {lang === 'ru' ? 'Содержимое страницы (HTML)' : 'Page content (HTML)'}
                </label>
                <textarea
                  id="info-page-html-input"
                  rows={12}
                  value={pageHtml}
                  onChange={(e) => setPageHtml(e.target.value)}
                  className="w-full border border-line bg-surface-inset px-3.5 py-3 font-tech-mono text-xs text-gray-200 focus:outline-none focus:border-accent leading-relaxed resize-y"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-line">
                <button
                  type="button"
                  onClick={() => setEditingPage(null)}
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
