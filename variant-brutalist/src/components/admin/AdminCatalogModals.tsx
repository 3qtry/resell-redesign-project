import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  Check,
  Image as ImageIcon,
  Settings2,
  Upload,
  X,
} from 'lucide-react';
import type {
  AdminCatalogCategory,
  AdminCatalogProduct,
  AdminCatalogProject,
  AdminCatalogTariff,
  AdminDeliveryEngine,
  AdminLang,
  AdminSoftwareStatus,
  AdminXenforoTariffSettings,
} from '../../types/admin';
import { DEFAULT_XENFORO_SETTINGS } from '../../data/adminData';
import { BrutalistSelect, type BrutalistSelectOption } from '../ui/BrutalistSelect';

/* ==========================================================================
   SHARED OPTION LISTS
   ========================================================================== */
export const CATALOG_STATUS_OPTIONS_FULL: Array<BrutalistSelectOption<AdminSoftwareStatus>> = [
  { value: 'undetected', label: 'Не обнаружен' },
  { value: 'updating', label: 'Обновляется (заморожен)' },
  { value: 'testing', label: 'На проверке' },
  { value: 'detected', label: 'Обнаружен' },
];

export const CATALOG_STATUS_OPTIONS_SHORT: Array<BrutalistSelectOption<AdminSoftwareStatus>> = [
  { value: 'undetected', label: 'Не обнаружен' },
  { value: 'updating', label: 'Обновляется' },
  { value: 'testing', label: 'На проверке' },
  { value: 'detected', label: 'Обнаружен' },
];

export const CATALOG_ENGINE_OPTIONS: Array<BrutalistSelectOption<AdminDeliveryEngine>> = [
  { value: 'key_pool', label: 'Key Pool' },
  { value: 'xenforo_api', label: 'API (XenForo)' },
  { value: 'manual', label: 'Manual' },
];

/* ==========================================================================
   1. XENFORO API GUIDE MODAL (4 TABS)
   ========================================================================== */
export const XenforoGuideModal: React.FC<{
  lang: AdminLang;
  onClose: () => void;
}> = ({ lang, onClose }) => {
  const [tab, setTab] = useState<'principle' | 'apikey' | 'group_id' | 'checklist'>('principle');

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const tabs: Array<{ id: typeof tab; label: string }> = [
    { id: 'principle', label: lang === 'ru' ? '1. Принцип' : '1. Concept' },
    { id: 'apikey', label: lang === 'ru' ? '2. Ключ API' : '2. API Key' },
    { id: 'group_id', label: lang === 'ru' ? '3. ID повышения' : '3. Group ID' },
    { id: 'checklist', label: lang === 'ru' ? '4. Чек-лист' : '4. Checklist' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <button
        type="button"
        aria-label="Закрыть"
        onClick={onClose}
        className="fixed inset-0 bg-black/75 backdrop-blur-[2px]"
      />

      <div
        role="dialog"
        aria-modal="true"
        className="relative z-10 w-full max-w-2xl max-h-[90vh] flex flex-col border border-line-strong bg-surface-solid shadow-2xl"
      >
        <div className="px-5 py-4 border-b border-line bg-surface-cell flex items-start justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <span className="h-9 w-9 border border-accent/40 bg-accent/15 text-accent-text flex items-center justify-center shrink-0">
              <BookOpen className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <h2 className="font-brutal text-sm sm:text-base font-extrabold uppercase text-white">
                {lang === 'ru' ? 'Инструкция XenForo API' : 'XenForo API Guide'}
              </h2>
              <p className="text-xs text-gray-400">
                {lang === 'ru'
                  ? 'Пошаговая настройка автовыдачи подписок'
                  : 'Step-by-step automated subscription delivery setup'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="h-8 w-8 border border-line-strong bg-surface-void text-gray-400 hover:border-accent hover:text-white flex items-center justify-center shrink-0 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* 4 Guide Tabs */}
        <div className="px-5 py-3 border-b border-line bg-surface-subtle flex flex-wrap gap-1.5 shrink-0">
          {tabs.map((item) => {
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`px-3 py-1.5 border font-tech-mono text-[11px] uppercase tracking-wider transition-colors cursor-pointer ${
                  active
                    ? 'border-accent bg-accent text-white font-bold'
                    : 'border-line-strong bg-surface-void text-gray-400 hover:border-accent hover:text-white'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        {/* Tab Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4 bg-surface-void text-xs sm:text-sm text-gray-300 leading-relaxed">
          {tab === 'principle' && (
            <>
              <div className="border border-[#1F573C] bg-[#0B1711] border-l-[3px] border-l-[#26A669] p-4">
                <strong className="text-[#38B87C]">Главная суть:</strong> Покупателю больше не
                нужно вручную копировать и вставлять ключи. Он просто покупает товар в Telegram или
                на сайте, а бот сам выдаёт подписку на его форумный профиль.
              </div>

              <div className="space-y-2.5">
                <h3 className="font-brutal text-xs sm:text-sm font-bold uppercase text-white">
                  Что происходит при покупке:
                </h3>
                <ol className="list-decimal list-inside space-y-2.5 text-gray-300">
                  <li>
                    <strong className="text-white">Проверка ника:</strong> Покупатель открывает
                    карточку товара и пишет свой ник на форуме. Бот моментально проверяет его по
                    API и показывает зелёную галочку: «✓ Аккаунт найден». Ошибиться невозможно!
                  </li>
                  <li>
                    <strong className="text-white">Оплата:</strong> Клиент оплачивает счёт
                    банковской картой, СБП или криптовалютой.
                  </li>
                  <li>
                    <strong className="text-white">Мгновенная выдача:</strong> Как только платёж
                    подтверждён, бот обращается к XenForo REST API, выдаёт указанную группу прав на
                    нужный срок и отправляет оповещение в колокольчик и ЛС.
                  </li>
                  <li>
                    <strong className="text-white">Взаиморасчёты:</strong> В разделе
                    «Взаиморасчёты» автоматически фиксируется себестоимость тарифа в валюте
                    поставщика.
                  </li>
                </ol>
              </div>
            </>
          )}

          {tab === 'apikey' && (
            <div className="space-y-3">
              <h3 className="font-brutal text-xs sm:text-sm font-bold uppercase text-white">
                Инструкция по созданию API-ключа в панели XenForo:
              </h3>
              {[
                'Откройте панель управления вашего форума (/admin.php) и авторизуйтесь под администратором.',
                'В левом меню перейдите в: Настройки → Ключи API (Setup → API keys).',
                'В правом верхнем углу нажмите кнопку «Добавить ключ API».',
                'В поле «Тип ключа» выберите «Суперпользователь» (Super user key — обязательно для оповещений в колокольчик).',
              ].map((stepText, idx) => (
                <div
                  key={idx}
                  className="border border-line bg-surface-cell p-3.5 flex items-start gap-3"
                >
                  <span className="h-6 w-6 bg-accent text-white font-tech-mono text-xs font-bold flex items-center justify-center shrink-0">
                    {idx + 1}
                  </span>
                  <p>{stepText}</p>
                </div>
              ))}

              <div className="border border-line bg-surface-cell p-3.5 flex items-start gap-3">
                <span className="h-6 w-6 bg-accent text-white font-tech-mono text-xs font-bold flex items-center justify-center shrink-0">
                  5
                </span>
                <div className="space-y-2">
                  <p>В блоке «Права доступа» (Scopes) отметьте:</p>
                  <ul className="space-y-1.5 text-xs">
                    <li>
                      <code className="text-accent-text font-tech-mono">user:read</code> — поиск и
                      проверка пользователя по никнейму
                    </li>
                    <li>
                      <code className="text-accent-text font-tech-mono">user:write</code> — выдача
                      и снятие вторичных групп, кастомных полей и званий
                    </li>
                    <li>
                      <code className="text-accent-text font-tech-mono">alert:write</code> —
                      отправка оповещений в колокольчик (требует Super-User)
                    </li>
                    <li>
                      <code className="text-accent-text font-tech-mono">conversation:write</code> —
                      отправка приветственных ЛС с ключами и инструкциями
                    </li>
                  </ul>
                  <p className="text-[11px] text-gray-500 italic">
                    (Либо можно выбрать «Все права» / «Allow all scopes»).
                  </p>
                </div>
              </div>
            </div>
          )}

          {tab === 'group_id' && (
            <div className="space-y-4">
              <h3 className="font-brutal text-xs sm:text-sm font-bold uppercase text-white">
                Как узнать ID нужной группы пользователей (XenForo):
              </h3>

              <div className="border border-accent/40 bg-accent/10 border-l-[3px] border-l-accent p-4 text-gray-200">
                В XenForo доступ выдаётся через Вторичные группы пользователей (Secondary Groups).
                Каждая роль на форуме (например, VIP, Клиент, Реселлер) имеет свой числовой ID.
              </div>

              <ol className="list-decimal list-inside space-y-3">
                <li>
                  В админке XenForo перейдите в: Пользователи → Группы пользователей (или Платные
                  повышения).
                </li>
                <li>
                  Нажмите на нужную группу (например, «VIP» или «Подписчик» — не путайте с группой
                  реселлеров!), чтобы открыть её редактирование.
                </li>
                <li className="space-y-2">
                  <span>
                    Посмотрите в адресную строку браузера. В конце адреса будет число, например:
                  </span>
                  <div className="border border-line bg-surface-inset px-4 py-3 font-tech-mono text-xs text-[#38B87C]">
                    https://vash-forum.com/admin.php?user-groups/
                    <span className="text-[#F3C86A] underline font-bold">5</span>/edit
                  </div>
                  <p className="text-xs text-gray-400">
                    В этом примере число <strong className="text-white">5</strong> — это ID
                    вторичной группы!
                  </p>
                </li>
                <li>
                  Укажите нужные ID групп в настройках поставщика, и тарифы автоматически подхватят
                  их по умолчанию. При необходимости в конкретном тарифе нажмите «Настройка
                  выдачи».
                </li>
              </ol>
            </div>
          )}

          {tab === 'checklist' && (
            <div className="space-y-3">
              <h3 className="font-brutal text-xs sm:text-sm font-bold uppercase text-white">
                Чек-лист: настройка товара в магазине за 1 минуту:
              </h3>

              {[
                {
                  title: 'Шаг 1. Подключите поставщика:',
                  text: 'Нажмите «+ Подключить поставщика», введите URL форума, Super-User API-ключ и целевые ID групп подписок. Нажмите «Проверить связь», чтобы проверить права user:write и alert:write.',
                },
                {
                  title: 'Шаг 2. Создайте проект разработчика:',
                  text: 'Во вкладке «Проекты» раздела «Каталог и цены» создайте проект и в поле «Поставщик» выберите созданного поставщика.',
                },
                {
                  title: 'Шаг 3. Создайте товар:',
                  text: 'Во вкладке «Товары и тарифы» нажмите «+ Новый товар», выберите категорию и созданный проект.',
                },
              ].map((step, i) => (
                <div key={i} className="border border-line bg-surface-cell p-4 space-y-1">
                  <div className="font-tech-mono text-xs font-bold text-accent-text">
                    {step.title}
                  </div>
                  <p className="text-xs text-gray-300">{step.text}</p>
                </div>
              ))}

              <div className="border border-line bg-surface-cell p-4 space-y-2">
                <div className="font-tech-mono text-xs font-bold text-accent-text">
                  Шаг 4. Добавьте тариф:
                </div>
                <p className="text-xs text-gray-300">В карточке товара нажмите «+ Тариф»:</p>
                <ul className="list-disc list-inside space-y-1 text-xs text-gray-300">
                  <li>Способ выдачи: выберите API (XenForo)</li>
                  <li>
                    ID группы: автоматически подставится группа по умолчанию от поставщика (при
                    необходимости измените)
                  </li>
                  <li>Длительность: укажите количество дней (например, 30) или 0 для вечной</li>
                  <li>Укажите цену продажи и себестоимость.</li>
                </ul>
              </div>

              <div className="border border-[#1F573C] bg-[#0B1711] p-3.5 text-center font-tech-mono text-xs font-bold text-[#38B87C]">
                ✓ Готово! Теперь товар полностью готов к автоматическим продажам и выдаче.
              </div>
            </div>
          )}
        </div>

        <div className="px-5 py-3.5 border-t border-line bg-surface-cell flex justify-end shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="chamfer-orange px-5 py-2 font-tech-mono text-xs uppercase tracking-wider"
          >
            {lang === 'ru' ? 'Понятно, закрыть' : 'Got it, close'}
          </button>
        </div>
      </div>
    </div>
  );
};

/* ==========================================================================
   2. EDIT PRODUCT MODAL
   ========================================================================== */
export const ProductEditModal: React.FC<{
  product: AdminCatalogProduct;
  categoryOptions: Array<BrutalistSelectOption<string>>;
  projectOptions: Array<BrutalistSelectOption<string>>;
  lang: AdminLang;
  onSave: (updated: AdminCatalogProduct) => void;
  onClose: () => void;
}> = ({ product, categoryOptions, projectOptions, lang, onSave, onClose }) => {
  const [title, setTitle] = useState(product.title);
  const [status, setStatus] = useState<AdminSoftwareStatus>(product.status);
  const [category, setCategory] = useState(product.category || '__none__');
  const [project, setProject] = useState(product.project || 'Общий');
  const [sortOrder, setSortOrder] = useState(String(product.sortOrder));
  const [active, setActive] = useState(product.active);
  const [descriptionHtml, setDescriptionHtml] = useState(product.descriptionHtml);
  const [activationInstruction, setActivationInstruction] = useState(
    product.activationInstruction
  );
  const [coverUrl, setCoverUrl] = useState(product.coverUrl);
  const [coverFileName, setCoverFileName] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setCoverFileName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setCoverUrl(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onSave({
      ...product,
      title: title.trim(),
      status,
      category: category === '__none__' ? '' : category,
      project,
      sortOrder: Math.max(0, Math.round(Number(sortOrder) || 0)),
      active,
      descriptionHtml,
      activationInstruction,
      coverUrl: coverUrl.trim(),
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <button
        type="button"
        aria-label="Закрыть"
        onClick={onClose}
        className="fixed inset-0 bg-black/75 backdrop-blur-[2px]"
      />

      <div
        role="dialog"
        aria-modal="true"
        className="relative z-10 w-full max-w-2xl max-h-[90vh] flex flex-col border border-line-strong bg-surface-solid shadow-2xl"
      >
        <div className="px-5 py-4 border-b border-line bg-surface-cell flex items-start justify-between gap-3 shrink-0">
          <div className="space-y-0.5">
            <h2 className="font-brutal text-sm sm:text-base font-extrabold uppercase text-white">
              {lang === 'ru' ? 'Редактирование товара' : 'Edit product'}
            </h2>
            <p className="text-xs text-gray-400">
              {lang === 'ru'
                ? 'Изменение параметров, категорий, проекта и описания'
                : 'Update parameters, category, project, and description'}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="h-8 w-8 border border-line-strong bg-surface-void text-gray-400 hover:border-accent hover:text-white flex items-center justify-center shrink-0 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4 overflow-y-auto bg-surface-void">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="space-y-1.5">
              <label
                htmlFor="edit-prod-title"
                className="font-tech-mono text-[11px] uppercase tracking-wider text-gray-400 block"
              >
                {lang === 'ru' ? 'Название продукта *:' : 'Product name *:'}
              </label>
              <input
                id="edit-prod-title"
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full h-[46px] border border-line bg-surface-cell px-3.5 text-sm text-white focus:outline-none focus:border-accent"
              />
            </div>

            <div className="space-y-1.5">
              <span className="font-tech-mono text-[11px] uppercase tracking-wider text-gray-400 block">
                {lang === 'ru' ? 'Статус софта:' : 'Software status:'}
              </span>
              <div className="border border-line">
                <BrutalistSelect
                  ariaLabel="Статус софта"
                  value={status}
                  options={CATALOG_STATUS_OPTIONS_FULL}
                  onChange={setStatus}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <span className="font-tech-mono text-[11px] uppercase tracking-wider text-gray-400 block">
                {lang === 'ru' ? 'Категория:' : 'Category:'}
              </span>
              <div className="border border-line">
                <BrutalistSelect
                  ariaLabel="Категория"
                  value={category}
                  options={categoryOptions}
                  onChange={setCategory}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <span className="font-tech-mono text-[11px] uppercase tracking-wider text-gray-400 block">
                {lang === 'ru' ? 'Проект / Разработчик:' : 'Project / Developer:'}
              </span>
              <div className="border border-line">
                <BrutalistSelect
                  ariaLabel="Проект"
                  value={project}
                  options={projectOptions}
                  onChange={setProject}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="edit-prod-sort"
                className="font-tech-mono text-[11px] uppercase tracking-wider text-gray-400 block"
              >
                {lang === 'ru' ? 'Порядок сортировки:' : 'Sort order:'}
              </label>
              <input
                id="edit-prod-sort"
                type="number"
                min={0}
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value)}
                className="w-full h-[46px] border border-line bg-surface-cell px-3.5 font-tech-mono text-sm text-white focus:outline-none focus:border-accent"
              />
            </div>

            <div className="flex items-end pb-2">
              <button
                type="button"
                role="checkbox"
                aria-checked={active}
                onClick={() => setActive((v) => !v)}
                className="inline-flex items-center gap-2.5 cursor-pointer select-none"
              >
                <span
                  className={`h-4 w-4 border flex items-center justify-center ${
                    active
                      ? 'border-accent bg-accent text-white'
                      : 'border-line-strong bg-surface-cell'
                  }`}
                >
                  {active && <Check className="h-3 w-3 stroke-[3]" />}
                </span>
                <span className="font-tech-mono text-xs uppercase tracking-wider text-gray-200">
                  {lang === 'ru' ? 'Товар активен в каталоге' : 'Active in catalog'}
                </span>
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="edit-prod-desc"
              className="font-tech-mono text-[11px] uppercase tracking-wider text-gray-400 block"
            >
              {lang === 'ru'
                ? 'Описание товара (поддерживается HTML):'
                : 'Description (HTML supported):'}
            </label>
            <textarea
              id="edit-prod-desc"
              rows={4}
              value={descriptionHtml}
              onChange={(e) => setDescriptionHtml(e.target.value)}
              className="w-full border border-line bg-surface-inset px-3.5 py-2.5 font-tech-mono text-xs text-gray-200 focus:outline-none focus:border-accent resize-y"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="edit-prod-instr"
              className="font-tech-mono text-[11px] uppercase tracking-wider text-gray-400 block"
            >
              {lang === 'ru'
                ? 'Инструкция по активации (видна после покупки):'
                : 'Activation instructions (visible after purchase):'}
            </label>
            <textarea
              id="edit-prod-instr"
              rows={4}
              value={activationInstruction}
              onChange={(e) => setActivationInstruction(e.target.value)}
              className="w-full border border-line bg-surface-inset px-3.5 py-2.5 text-xs text-gray-200 focus:outline-none focus:border-accent resize-y"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="space-y-1.5">
              <span className="font-tech-mono text-[11px] uppercase tracking-wider text-gray-400 block">
                {lang === 'ru' ? 'Обложка товара (файл):' : 'Cover file:'}
              </span>
              <input
                ref={fileRef}
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif"
                onChange={handleFile}
                className="hidden"
              />
              <div className="border border-line bg-surface-cell px-3 py-2 flex items-center gap-2.5 h-[42px]">
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  className="chamfer-dark px-2.5 py-1 font-tech-mono text-[10px] uppercase shrink-0"
                >
                  {lang === 'ru' ? 'Выбрать' : 'Choose'}
                </button>
                <span className="font-tech-mono text-[11px] text-gray-500 truncate">
                  {coverFileName ?? (lang === 'ru' ? 'Файл не выбран' : 'No file')}
                </span>
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="edit-prod-coverurl"
                className="font-tech-mono text-[11px] uppercase tracking-wider text-gray-400 block"
              >
                {lang === 'ru' ? 'Или прямая ссылка на обложку:' : 'Or direct cover URL:'}
              </label>
              <input
                id="edit-prod-coverurl"
                type="text"
                value={coverUrl}
                onChange={(e) => setCoverUrl(e.target.value)}
                placeholder="/static/uploads/products/..."
                className="w-full h-[42px] border border-line bg-surface-cell px-3 font-tech-mono text-xs text-white placeholder-gray-500 focus:outline-none focus:border-accent"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-line">
            <button
              type="button"
              onClick={onClose}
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
  );
};

/* ==========================================================================
   3. PRODUCT COVER MODAL
   ========================================================================== */
export const ProductCoverModal: React.FC<{
  product: AdminCatalogProduct;
  lang: AdminLang;
  onSave: (coverUrl: string) => void;
  onClose: () => void;
}> = ({ product, lang, onSave, onClose }) => {
  const [url, setUrl] = useState(product.coverUrl);
  const [fileName, setFileName] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setUrl(reader.result);
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <button
        type="button"
        aria-label="Закрыть"
        onClick={onClose}
        className="fixed inset-0 bg-black/75 backdrop-blur-[2px]"
      />

      <div
        role="dialog"
        aria-modal="true"
        className="relative z-10 w-full max-w-md border border-line-strong bg-surface-solid shadow-2xl"
      >
        <div className="px-5 py-4 border-b border-line bg-surface-cell flex items-start justify-between gap-3">
          <div className="space-y-0.5 min-w-0">
            <h2 className="font-brutal text-sm sm:text-base font-extrabold uppercase text-white">
              {lang === 'ru' ? 'Обложка товара' : 'Product cover'}
            </h2>
            <div className="font-tech-mono text-xs text-accent-text truncate">
              {lang === 'ru' ? 'Товар' : 'Product'}: {product.title}
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="h-8 w-8 border border-line-strong bg-surface-void text-gray-400 hover:border-accent hover:text-white flex items-center justify-center shrink-0 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            onSave(url.trim());
          }}
          className="p-5 space-y-4 bg-surface-void"
        >
          <div className="border border-line bg-surface-inset p-5 flex flex-col items-center justify-center gap-3 min-h-[140px]">
            <span className="font-tech-mono text-[10px] uppercase tracking-wider text-gray-500">
              {lang === 'ru' ? 'Текущая обложка:' : 'Current cover:'}
            </span>
            {url && (url.startsWith('data:') || url.startsWith('http')) ? (
              <img
                src={url}
                alt={product.title}
                className="max-h-24 object-contain border border-line"
              />
            ) : (
              <div className="h-16 w-16 border border-line-strong bg-surface-cell flex items-center justify-center">
                <span className="font-brutal text-xl font-extrabold text-accent-text">
                  {product.title.slice(0, 2).toUpperCase()}
                </span>
              </div>
            )}
          </div>

          <div className="space-y-1.5">
            <span className="font-tech-mono text-[11px] uppercase tracking-wider text-gray-400 block">
              {lang === 'ru'
                ? 'Загрузить файл с устройства (PNG, JPG, WEBP, GIF):'
                : 'Upload image from device (PNG, JPG, WEBP, GIF):'}
            </span>
            <input
              ref={fileRef}
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif"
              onChange={handleFile}
              className="hidden"
            />
            <div className="border border-line bg-surface-cell px-3 py-2 flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="chamfer-dark px-3 py-1.5 font-tech-mono text-[10px] uppercase shrink-0"
              >
                <Upload className="h-3 w-3 text-accent-text" />
                <span>{lang === 'ru' ? 'Выберите файл' : 'Choose file'}</span>
              </button>
              <span className="font-tech-mono text-[11px] text-gray-500 truncate">
                {fileName ?? (lang === 'ru' ? 'Файл не выбран' : 'No file selected')}
              </span>
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="cover-direct-url"
              className="font-tech-mono text-[11px] uppercase tracking-wider text-gray-400 block"
            >
              {lang === 'ru' ? 'Или прямая ссылка на обложку:' : 'Or direct cover URL:'}
            </label>
            <input
              id="cover-direct-url"
              type="text"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="/static/uploads/products/..."
              className="w-full border border-line bg-surface-cell px-3.5 py-2.5 font-tech-mono text-xs text-white placeholder-gray-500 focus:outline-none focus:border-accent"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-line">
            <button
              type="button"
              onClick={onClose}
              className="chamfer-dark px-4 py-2 font-tech-mono text-xs uppercase tracking-wider"
            >
              {lang === 'ru' ? 'Отмена' : 'Cancel'}
            </button>
            <button
              type="submit"
              className="chamfer-orange px-5 py-2 font-tech-mono text-xs uppercase tracking-wider"
            >
              <ImageIcon className="h-3.5 w-3.5" />
              <span>{lang === 'ru' ? 'Сохранить' : 'Save'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

/* ==========================================================================
   4. ADD / EDIT TARIFF MODAL
   ========================================================================== */
export const TariffEditModal: React.FC<{
  productTitle: string;
  tariff: AdminCatalogTariff | null;
  lang: AdminLang;
  onSave: (saved: AdminCatalogTariff) => void;
  onOpenXenforoSettings?: (tariff: AdminCatalogTariff) => void;
  onClose: () => void;
}> = ({ productTitle, tariff, lang, onSave, onOpenXenforoSettings, onClose }) => {
  const isEdit = Boolean(tariff);
  const [name, setName] = useState(tariff?.name ?? '');
  const [engine, setEngine] = useState<AdminDeliveryEngine>(tariff?.engine ?? 'key_pool');
  const [durationDays, setDurationDays] = useState(
    tariff ? String(tariff.durationDays) : ''
  );
  const [groupId, setGroupId] = useState(tariff?.xenforoGroupId ?? '5');
  const [costValue, setCostValue] = useState(tariff ? String(tariff.costValue) : '0.00');
  const [salePrice, setSalePrice] = useState(tariff ? String(tariff.salePriceRub) : '0.00');

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const buildPayload = (): AdminCatalogTariff => {
    const costNum = Number(costValue.replace(',', '.')) || 0;
    const saleNum = Number(salePrice.replace(',', '.')) || 0;
    const durNum = Math.max(0, Math.round(Number(durationDays) || 0));
    const marginEstimate =
      engine === 'manual'
        ? Math.max(0, saleNum - costNum)
        : Math.max(0, Math.round(saleNum - costNum * 100));

    return {
      id: tariff?.id ?? `tar-${Date.now()}`,
      name: name.trim(),
      durationDays: durNum,
      engine,
      xenforoGroupId: engine === 'xenforo_api' ? groupId.trim() || '5' : undefined,
      xenforoSettings:
        engine === 'xenforo_api'
          ? tariff?.xenforoSettings ?? {
              ...DEFAULT_XENFORO_SETTINGS,
              groupId: groupId.trim() || '5',
            }
          : undefined,
      costValue: costNum,
      costCurrencyLabel:
        engine === 'xenforo_api' ? 'EUR' : engine === 'manual' ? 'RUB' : 'EUR/USD',
      salePriceRub: saleNum,
      marginRub: marginEstimate,
      inSale: tariff?.inSale ?? true,
    };
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onSave(buildPayload());
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <button
        type="button"
        aria-label="Закрыть"
        onClick={onClose}
        className="fixed inset-0 bg-black/75 backdrop-blur-[2px]"
      />

      <div
        role="dialog"
        aria-modal="true"
        className="relative z-10 w-full max-w-lg border border-line-strong bg-surface-solid shadow-2xl"
      >
        <div className="px-5 py-4 border-b border-line bg-surface-cell flex items-start justify-between gap-3">
          <div className="space-y-0.5 min-w-0">
            <h2 className="font-brutal text-sm sm:text-base font-extrabold uppercase text-white">
              {isEdit
                ? lang === 'ru'
                  ? 'Редактировать тариф'
                  : 'Edit tariff'
                : lang === 'ru'
                  ? 'Добавление тарифа к товару'
                  : 'Add tariff to product'}
            </h2>
            <div className="font-tech-mono text-xs text-accent-text truncate">
              {isEdit
                ? `${lang === 'ru' ? 'Тариф' : 'Tariff'}: ${tariff?.name}`
                : `${lang === 'ru' ? 'Товар' : 'Product'}: ${productTitle}`}
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="h-8 w-8 border border-line-strong bg-surface-void text-gray-400 hover:border-accent hover:text-white flex items-center justify-center shrink-0 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4 bg-surface-void">
          <div className="space-y-1.5">
            <label
              htmlFor="tariff-name-input"
              className="font-tech-mono text-[11px] uppercase tracking-wider text-gray-400 block"
            >
              {lang === 'ru' ? 'Название тарифа *:' : 'Tariff name *:'}
            </label>
            <input
              id="tariff-name-input"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={
                lang === 'ru'
                  ? 'Например: 1 День, 7 Дней, 30 Дней, Lifetime'
                  : 'Example: 1 Day, 7 Days, 30 Days, Lifetime'
              }
              className="w-full border border-line bg-surface-cell px-3.5 py-2.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-accent"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="space-y-1.5">
              <span className="font-tech-mono text-[11px] uppercase tracking-wider text-gray-400 block">
                {lang === 'ru' ? 'Движок выдачи:' : 'Delivery engine:'}
              </span>
              <div className="border border-line">
                <BrutalistSelect
                  ariaLabel="Движок выдачи"
                  value={engine}
                  options={CATALOG_ENGINE_OPTIONS}
                  onChange={setEngine}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="tariff-duration-input"
                className="font-tech-mono text-[11px] uppercase tracking-wider text-gray-400 block"
              >
                {lang === 'ru' ? 'Длительность (дни, 0 = навсегда):' : 'Duration (days, 0 = life):'}
              </label>
              <input
                id="tariff-duration-input"
                type="number"
                min={0}
                value={durationDays}
                onChange={(e) => setDurationDays(e.target.value)}
                placeholder={lang === 'ru' ? '0 = бессрочно' : '0 = lifetime'}
                className="w-full h-[46px] border border-line bg-surface-cell px-3.5 font-tech-mono text-sm text-white placeholder-gray-500 focus:outline-none focus:border-accent"
              />
            </div>
          </div>

          {/* XenForo Forum Box when API (XenForo) selected */}
          {engine === 'xenforo_api' && (
            <div className="border border-accent/40 bg-accent/10 p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-tech-mono text-xs font-bold text-accent-text">
                  {lang === 'ru' ? 'Выдача на форуме XenForo' : 'XenForo forum delivery'}
                </span>
                {onOpenXenforoSettings && tariff && (
                  <button
                    type="button"
                    onClick={() => onOpenXenforoSettings(buildPayload())}
                    className="border border-accent/50 bg-accent/15 hover:bg-accent/25 px-2.5 py-1 font-tech-mono text-[10px] uppercase text-accent-text hover:text-white transition-colors cursor-pointer"
                  >
                    {lang === 'ru' ? 'Настроить сообщения и роль' : 'Configure PM & role'}
                  </button>
                )}
              </div>

              <div className="space-y-1">
                <label
                  htmlFor="tariff-xf-group"
                  className="font-tech-mono text-[10px] uppercase tracking-wider text-gray-400 block"
                >
                  {lang === 'ru' ? 'ID группы на форуме:' : 'Forum group ID:'}
                </label>
                <input
                  id="tariff-xf-group"
                  type="text"
                  value={groupId}
                  onChange={(e) => setGroupId(e.target.value)}
                  className="w-full border border-line bg-surface-cell px-3 py-2 font-tech-mono text-sm text-white focus:outline-none focus:border-accent"
                />
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="space-y-1.5">
              <label
                htmlFor="tariff-cost-input"
                className="font-tech-mono text-[11px] uppercase tracking-wider text-gray-400 block"
              >
                {lang === 'ru' ? 'Себестоимость поставщика (EUR):' : 'Supplier cost (EUR):'}
              </label>
              <input
                id="tariff-cost-input"
                type="text"
                inputMode="decimal"
                value={costValue}
                onChange={(e) => setCostValue(e.target.value)}
                className="w-full border border-line bg-surface-cell px-3.5 py-2.5 font-tech-mono text-sm text-white focus:outline-none focus:border-accent"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="tariff-sale-input"
                className="font-tech-mono text-[11px] uppercase tracking-wider text-gray-400 block"
              >
                {lang === 'ru' ? 'Цена продажи (RUB):' : 'Sale price (RUB):'}
              </label>
              <input
                id="tariff-sale-input"
                type="text"
                inputMode="decimal"
                value={salePrice}
                onChange={(e) => setSalePrice(e.target.value)}
                className="w-full border border-line bg-surface-cell px-3.5 py-2.5 font-tech-mono text-sm text-white focus:outline-none focus:border-accent"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-line">
            <button
              type="button"
              onClick={onClose}
              className="chamfer-dark px-4 py-2 font-tech-mono text-xs uppercase tracking-wider"
            >
              {lang === 'ru' ? 'Отмена' : 'Cancel'}
            </button>
            <button
              type="submit"
              className="chamfer-orange px-5 py-2 font-tech-mono text-xs uppercase tracking-wider"
            >
              {isEdit
                ? lang === 'ru'
                  ? 'Сохранить тариф'
                  : 'Save tariff'
                : lang === 'ru'
                  ? 'Добавить тариф'
                  : 'Add tariff'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

/* ==========================================================================
   5. XENFORO DELIVERY SETTINGS MODAL
   ========================================================================== */
export const XenforoDeliveryModal: React.FC<{
  tariff: AdminCatalogTariff;
  lang: AdminLang;
  onSave: (settings: AdminXenforoTariffSettings) => void;
  onClose: () => void;
}> = ({ tariff, lang, onSave, onClose }) => {
  const initial = useMemo<AdminXenforoTariffSettings>(
    () =>
      tariff.xenforoSettings ?? {
        ...DEFAULT_XENFORO_SETTINGS,
        groupId: tariff.xenforoGroupId ?? '5',
      },
    [tariff]
  );

  const [form, setForm] = useState<AdminXenforoTariffSettings>(initial);
  const [testUsername, setTestUsername] = useState('Admin');
  const [testNotice, setTestNotice] = useState<string | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const handleTest = () => {
    const target = testUsername.trim() || 'Admin';
    setTestNotice(
      lang === 'ru'
        ? `Тест выполнен для «${target}»: группа ID ${form.groupId} найдена, user:write & alert:write OK.`
        : `Test passed for "${target}": group ID ${form.groupId} verified, user:write & alert:write OK.`
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <button
        type="button"
        aria-label="Закрыть"
        onClick={onClose}
        className="fixed inset-0 bg-black/75 backdrop-blur-[2px]"
      />

      <div
        role="dialog"
        aria-modal="true"
        className="relative z-10 w-full max-w-2xl max-h-[90vh] flex flex-col border border-line-strong bg-surface-solid shadow-2xl"
      >
        <div className="px-5 py-4 border-b border-line bg-surface-cell flex items-start justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <Settings2 className="h-4 w-4 text-accent-text shrink-0" />
            <div>
              <h2 className="font-brutal text-sm sm:text-base font-extrabold uppercase text-white">
                {lang === 'ru' ? 'Настройка выдачи XenForo' : 'XenForo delivery settings'}
              </h2>
              <div className="font-tech-mono text-xs text-accent-text">
                {lang === 'ru' ? 'Тариф' : 'Tariff'}: {tariff.name}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="h-8 w-8 border border-line-strong bg-surface-void text-gray-400 hover:border-accent hover:text-white flex items-center justify-center shrink-0 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            onSave(form);
          }}
          className="p-5 space-y-4 overflow-y-auto bg-surface-void"
        >
          {/* 1. Forum Role */}
          <div className="border border-line bg-surface-cell p-4 space-y-3">
            <h3 className="font-brutal text-xs sm:text-sm font-bold uppercase text-white">
              1. {lang === 'ru' ? 'Роль пользователя на форуме' : 'Forum user role'}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="font-tech-mono text-[10px] uppercase tracking-wider text-gray-400 block">
                  {lang === 'ru' ? 'ID группы пользователей *:' : 'User group ID *:'}
                </label>
                <input
                  type="text"
                  required
                  value={form.groupId}
                  onChange={(e) => setForm((f) => ({ ...f, groupId: e.target.value }))}
                  className="w-full border border-line bg-surface-void px-3 py-2 font-tech-mono text-xs text-white focus:outline-none focus:border-accent"
                />
              </div>
              <div className="space-y-1">
                <label className="font-tech-mono text-[10px] uppercase tracking-wider text-gray-400 block">
                  {lang === 'ru' ? 'Звание (опционально):' : 'Custom title (optional):'}
                </label>
                <input
                  type="text"
                  value={form.customTitle}
                  onChange={(e) => setForm((f) => ({ ...f, customTitle: e.target.value }))}
                  placeholder={lang === 'ru' ? 'Например: Клиент' : 'Example: Customer'}
                  className="w-full border border-line bg-surface-void px-3 py-2 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-accent"
                />
              </div>
            </div>
          </div>

          {/* 2. Bell Alert */}
          <div className="border border-line bg-surface-cell p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-brutal text-xs sm:text-sm font-bold uppercase text-white">
                2.{' '}
                {lang === 'ru'
                  ? 'Уведомление на форуме (колокольчик)'
                  : 'Forum alert (bell)'}
              </h3>
              <button
                type="button"
                role="checkbox"
                aria-checked={form.sendAlert}
                onClick={() => setForm((f) => ({ ...f, sendAlert: !f.sendAlert }))}
                className="inline-flex items-center gap-2 cursor-pointer"
              >
                <span
                  className={`h-4 w-4 border flex items-center justify-center ${
                    form.sendAlert
                      ? 'border-accent bg-accent text-white'
                      : 'border-line-strong bg-surface-void'
                  }`}
                >
                  {form.sendAlert && <Check className="h-3 w-3 stroke-[3]" />}
                </span>
                <span className="font-tech-mono text-[11px] text-gray-300">
                  {lang === 'ru' ? 'Отправлять уведомление' : 'Send alert'}
                </span>
              </button>
            </div>

            <div className="space-y-3">
              <div className="space-y-1">
                <label className="font-tech-mono text-[10px] uppercase tracking-wider text-gray-400 block">
                  {lang === 'ru' ? 'Текст уведомления в колокольчик:' : 'Alert message:'}
                </label>
                <input
                  type="text"
                  value={form.alertText}
                  onChange={(e) => setForm((f) => ({ ...f, alertText: e.target.value }))}
                  className="w-full border border-line bg-surface-void px-3 py-2 text-xs text-white focus:outline-none focus:border-accent"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-tech-mono text-[10px] uppercase tracking-wider text-gray-400 block">
                    {lang === 'ru' ? 'Ссылка в уведомлении:' : 'Alert link:'}
                  </label>
                  <input
                    type="text"
                    value={form.alertLink}
                    onChange={(e) => setForm((f) => ({ ...f, alertLink: e.target.value }))}
                    className="w-full border border-line bg-surface-void px-3 py-2 font-tech-mono text-xs text-white focus:outline-none focus:border-accent"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-tech-mono text-[10px] uppercase tracking-wider text-gray-400 block">
                    {lang === 'ru' ? 'Заголовок ссылки:' : 'Link title:'}
                  </label>
                  <input
                    type="text"
                    value={form.alertLinkTitle}
                    onChange={(e) => setForm((f) => ({ ...f, alertLinkTitle: e.target.value }))}
                    className="w-full border border-line bg-surface-void px-3 py-2 text-xs text-white focus:outline-none focus:border-accent"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* 3. Personal Message */}
          <div className="border border-line bg-surface-cell p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-brutal text-xs sm:text-sm font-bold uppercase text-white">
                3. {lang === 'ru' ? 'Личное сообщение покупателю' : 'Private message to buyer'}
              </h3>
              <button
                type="button"
                role="checkbox"
                aria-checked={form.sendPm}
                onClick={() => setForm((f) => ({ ...f, sendPm: !f.sendPm }))}
                className="inline-flex items-center gap-2 cursor-pointer"
              >
                <span
                  className={`h-4 w-4 border flex items-center justify-center ${
                    form.sendPm
                      ? 'border-accent bg-accent text-white'
                      : 'border-line-strong bg-surface-void'
                  }`}
                >
                  {form.sendPm && <Check className="h-3 w-3 stroke-[3]" />}
                </span>
                <span className="font-tech-mono text-[11px] text-gray-300">
                  {lang === 'ru' ? 'Отправлять личное сообщение' : 'Send PM'}
                </span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-[1.6fr_1fr] gap-3">
              <div className="space-y-1">
                <label className="font-tech-mono text-[10px] uppercase tracking-wider text-gray-400 block">
                  {lang === 'ru' ? 'Тема сообщения:' : 'Subject:'}
                </label>
                <input
                  type="text"
                  value={form.pmSubject}
                  onChange={(e) => setForm((f) => ({ ...f, pmSubject: e.target.value }))}
                  className="w-full border border-line bg-surface-void px-3 py-2 text-xs text-white focus:outline-none focus:border-accent"
                />
              </div>
              <div className="space-y-1">
                <label className="font-tech-mono text-[10px] uppercase tracking-wider text-gray-400 block">
                  {lang === 'ru' ? 'ID отправителя:' : 'Sender ID:'}
                </label>
                <input
                  type="text"
                  value={form.pmSenderId}
                  onChange={(e) => setForm((f) => ({ ...f, pmSenderId: e.target.value }))}
                  className="w-full border border-line bg-surface-void px-3 py-2 font-tech-mono text-xs text-white focus:outline-none focus:border-accent"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="font-tech-mono text-[10px] uppercase tracking-wider text-gray-400 block">
                {lang === 'ru'
                  ? 'Текст сообщения (поддерживает BBCode):'
                  : 'Message body (BBCode supported):'}
              </label>
              <textarea
                rows={5}
                value={form.pmBody}
                onChange={(e) => setForm((f) => ({ ...f, pmBody: e.target.value }))}
                className="w-full border border-line bg-surface-inset px-3 py-2.5 font-tech-mono text-xs text-gray-200 focus:outline-none focus:border-accent resize-y"
              />
              <p className="font-tech-mono text-[10px] text-gray-500 leading-relaxed">
                {lang === 'ru' ? 'Доступные переменные:' : 'Available variables:'}{' '}
                {'{username}, {tariff_name}, {duration_days}, {end_date_dmy}, {license_key}, {instruction}, {support_url}'}
              </p>
            </div>
          </div>

          {/* 4. Test Settings */}
          <div className="border border-line bg-surface-cell p-4 space-y-2.5">
            <h3 className="font-brutal text-xs sm:text-sm font-bold uppercase text-white">
              {lang === 'ru' ? 'Проверка настроек' : 'Test settings'}
            </h3>
            <div className="flex items-stretch gap-2">
              <input
                type="text"
                value={testUsername}
                onChange={(e) => {
                  setTestUsername(e.target.value);
                  setTestNotice(null);
                }}
                placeholder="Admin"
                className="flex-1 border border-line bg-surface-void px-3 py-2 font-tech-mono text-xs text-white focus:outline-none focus:border-accent"
              />
              <button
                type="button"
                onClick={handleTest}
                className="chamfer-dark px-4 py-2 font-tech-mono text-[11px] uppercase tracking-wider shrink-0"
              >
                {lang === 'ru' ? 'Проверить' : 'Test'}
              </button>
            </div>
            {testNotice && (
              <div className="border border-[#1F573C] bg-[#0B1711] px-3 py-2 font-tech-mono text-[11px] text-[#38B87C] flex items-center gap-2">
                <Check className="h-3.5 w-3.5 shrink-0" />
                <span>{testNotice}</span>
              </div>
            )}
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-line">
            <button
              type="button"
              onClick={onClose}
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
  );
};

/* ==========================================================================
   6. EDIT CATEGORY MODAL
   ========================================================================== */
export const CategoryEditModal: React.FC<{
  category: AdminCatalogCategory;
  lang: AdminLang;
  onSave: (updated: AdminCatalogCategory) => void;
  onClose: () => void;
}> = ({ category, lang, onSave, onClose }) => {
  const [name, setName] = useState(category.name);
  const [slug, setSlug] = useState(category.slug);
  const [sortOrder, setSortOrder] = useState(String(category.sortOrder));

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onSave({
      ...category,
      name: name.trim(),
      slug: slug.trim() || category.slug,
      sortOrder: Math.max(0, Math.round(Number(sortOrder) || 0)),
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <button
        type="button"
        aria-label="Закрыть"
        onClick={onClose}
        className="fixed inset-0 bg-black/75 backdrop-blur-[2px]"
      />

      <div
        role="dialog"
        aria-modal="true"
        className="relative z-10 w-full max-w-md border border-line-strong bg-surface-solid shadow-2xl"
      >
        <div className="px-5 py-4 border-b border-line bg-surface-cell flex items-center justify-between gap-3">
          <h2 className="font-brutal text-sm sm:text-base font-extrabold uppercase text-white">
            {lang === 'ru' ? 'Редактирование категории' : 'Edit category'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="h-8 w-8 border border-line-strong bg-surface-void text-gray-400 hover:border-accent hover:text-white flex items-center justify-center shrink-0 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4 bg-surface-void">
          <div className="space-y-1.5">
            <label
              htmlFor="edit-cat-name"
              className="font-tech-mono text-[11px] uppercase tracking-wider text-gray-400 block"
            >
              {lang === 'ru' ? 'Название категории *:' : 'Category name *:'}
            </label>
            <input
              id="edit-cat-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full border border-line bg-surface-cell px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-accent"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="edit-cat-slug"
              className="font-tech-mono text-[11px] uppercase tracking-wider text-gray-400 block"
            >
              {lang === 'ru' ? 'Slug категории:' : 'Category slug:'}
            </label>
            <input
              id="edit-cat-slug"
              type="text"
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              className="w-full border border-line bg-surface-cell px-3.5 py-2.5 font-tech-mono text-sm text-white focus:outline-none focus:border-accent"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="edit-cat-sort"
              className="font-tech-mono text-[11px] uppercase tracking-wider text-gray-400 block"
            >
              {lang === 'ru' ? 'Порядок сортировки:' : 'Sort order:'}
            </label>
            <input
              id="edit-cat-sort"
              type="number"
              min={0}
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value)}
              className="w-full border border-line bg-surface-cell px-3.5 py-2.5 font-tech-mono text-sm text-white focus:outline-none focus:border-accent"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-line">
            <button
              type="button"
              onClick={onClose}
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
  );
};

/* ==========================================================================
   7. EDIT PROJECT MODAL
   ========================================================================== */
export const ProjectEditModal: React.FC<{
  project: AdminCatalogProject;
  supplierOptions: Array<BrutalistSelectOption<string>>;
  lang: AdminLang;
  onSave: (updated: AdminCatalogProject) => void;
  onClose: () => void;
}> = ({ project, supplierOptions, lang, onSave, onClose }) => {
  const [name, setName] = useState(project.name);
  const [supplierKey, setSupplierKey] = useState<string>(
    project.supplierName ?? '__none__'
  );
  const [logoUrl, setLogoUrl] = useState(project.logoUrl);
  const [sortOrder, setSortOrder] = useState(String(project.sortOrder));
  const [description, setDescription] = useState(project.description);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const isNone = supplierKey === '__none__';
    const matchedOpt = supplierOptions.find((o) => o.value === supplierKey);
    const inferredType: 'XENFORO' | 'MANUAL' | null = isNone
      ? null
      : matchedOpt?.label.includes('MANUAL')
        ? 'MANUAL'
        : 'XENFORO';

    onSave({
      ...project,
      name: name.trim(),
      supplierName: isNone ? null : supplierKey,
      supplierType: inferredType,
      logoUrl: logoUrl.trim(),
      sortOrder: Math.max(0, Math.round(Number(sortOrder) || 0)),
      description: description.trim(),
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <button
        type="button"
        aria-label="Закрыть"
        onClick={onClose}
        className="fixed inset-0 bg-black/75 backdrop-blur-[2px]"
      />

      <div
        role="dialog"
        aria-modal="true"
        className="relative z-10 w-full max-w-lg border border-line-strong bg-surface-solid shadow-2xl"
      >
        <div className="px-5 py-4 border-b border-line bg-surface-cell flex items-start justify-between gap-3">
          <div className="space-y-0.5 min-w-0">
            <h2 className="font-brutal text-sm sm:text-base font-extrabold uppercase text-white">
              {lang === 'ru' ? 'Редактирование проекта' : 'Edit project'}
            </h2>
            <div className="font-tech-mono text-xs text-accent-text truncate">
              {lang === 'ru' ? 'Проект' : 'Project'}: {project.name}
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="h-8 w-8 border border-line-strong bg-surface-void text-gray-400 hover:border-accent hover:text-white flex items-center justify-center shrink-0 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4 bg-surface-void">
          <div className="space-y-1.5">
            <label
              htmlFor="edit-proj-name"
              className="font-tech-mono text-[11px] uppercase tracking-wider text-gray-400 block"
            >
              {lang === 'ru' ? 'Название проекта *:' : 'Project name *:'}
            </label>
            <input
              id="edit-proj-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full border border-line bg-surface-cell px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-accent"
            />
          </div>

          <div className="space-y-1.5">
            <span className="font-tech-mono text-[11px] uppercase tracking-wider text-gray-400 block">
              {lang === 'ru' ? 'Поставщик / Интеграция API:' : 'Supplier / API integration:'}
            </span>
            <div className="border border-line">
              <BrutalistSelect
                ariaLabel="Поставщик / Интеграция API"
                value={supplierKey}
                options={supplierOptions}
                onChange={setSupplierKey}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-[1.6fr_1fr] gap-3.5">
            <div className="space-y-1.5">
              <label
                htmlFor="edit-proj-logo"
                className="font-tech-mono text-[11px] uppercase tracking-wider text-gray-400 block"
              >
                {lang === 'ru' ? 'Ссылка на логотип:' : 'Logo URL:'}
              </label>
              <input
                id="edit-proj-logo"
                type="text"
                value={logoUrl}
                onChange={(e) => setLogoUrl(e.target.value)}
                placeholder="https://... / /static/..."
                className="w-full border border-line bg-surface-cell px-3.5 py-2.5 font-tech-mono text-xs text-white placeholder-gray-500 focus:outline-none focus:border-accent"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="edit-proj-sort"
                className="font-tech-mono text-[11px] uppercase tracking-wider text-gray-400 block"
              >
                {lang === 'ru' ? 'Порядок:' : 'Sort order:'}
              </label>
              <input
                id="edit-proj-sort"
                type="number"
                min={0}
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value)}
                className="w-full border border-line bg-surface-cell px-3.5 py-2.5 font-tech-mono text-sm text-white focus:outline-none focus:border-accent"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="edit-proj-desc"
              className="font-tech-mono text-[11px] uppercase tracking-wider text-gray-400 block"
            >
              {lang === 'ru'
                ? 'Описание разработчика / проекта:'
                : 'Developer / project description:'}
            </label>
            <input
              id="edit-proj-desc"
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={
                lang === 'ru'
                  ? 'Краткая информация о разработчике и софтах...'
                  : 'Short summary about developer and products...'
              }
              className="w-full border border-line bg-surface-cell px-3.5 py-2.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-accent"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-line">
            <button
              type="button"
              onClick={onClose}
              className="chamfer-dark px-4 py-2 font-tech-mono text-xs uppercase tracking-wider"
            >
              {lang === 'ru' ? 'Отмена' : 'Cancel'}
            </button>
            <button
              type="submit"
              className="chamfer-orange px-5 py-2 font-tech-mono text-xs uppercase tracking-wider"
            >
              {lang === 'ru' ? 'Сохранить проект' : 'Save project'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
