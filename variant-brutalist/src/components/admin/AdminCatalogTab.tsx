import React, { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Clock,
  ExternalLink,
  Folder,
  Image as ImageIcon,
  Info,
  Pencil,
  Plus,
  Settings2,
  Tag,
  Trash2,
  Upload,
  Users,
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
import {
  ADMIN_INITIAL_CATALOG_CATEGORIES,
  ADMIN_INITIAL_CATALOG_PRODUCTS,
  ADMIN_INITIAL_CATALOG_PROJECTS,
  ADMIN_INITIAL_PROVIDERS,
  DEFAULT_XENFORO_SETTINGS,
} from '../../data/adminData';
import { BrutalistSelect, type BrutalistSelectOption } from '../ui/BrutalistSelect';
import {
  CATALOG_ENGINE_OPTIONS,
  CATALOG_STATUS_OPTIONS_FULL,
  CATALOG_STATUS_OPTIONS_SHORT,
  CategoryEditModal,
  ProductCoverModal,
  ProductEditModal,
  ProjectEditModal,
  TariffEditModal,
  XenforoDeliveryModal,
  XenforoGuideModal,
} from './AdminCatalogModals';

interface AdminCatalogTabProps {
  lang: AdminLang;
  onNavigateToProviders: () => void;
}

type CatalogSubTab = 'products' | 'categories' | 'projects';

function slugify(input: string): string {
  return (
    input
      .toLowerCase()
      .replace(/[^a-z0-9а-яё\s-]/gi, '')
      .trim()
      .replace(/\s+/g, '-')
      .slice(0, 48) || `item-${Date.now().toString().slice(-4)}`
  );
}

function getEngineBadge(engine: AdminDeliveryEngine) {
  switch (engine) {
    case 'xenforo_api':
      return {
        label: 'API (XENFORO)',
        cls: 'border-accent/45 bg-accent/15 text-accent-text',
      };
    case 'manual':
      return {
        label: 'MANUAL',
        cls: 'border-[#735619] bg-[#1C160A] text-[#D8A848]',
      };
    case 'key_pool':
    default:
      return {
        label: 'KEY POOL',
        cls: 'border-[#4E95B8]/40 bg-[#4E95B8]/10 text-[#6CB2D4]',
      };
  }
}

export const AdminCatalogTab: React.FC<AdminCatalogTabProps> = ({
  lang,
  onNavigateToProviders,
}) => {
  const [subTab, setSubTab] = useState<CatalogSubTab>('products');
  const [products, setProducts] = useState<AdminCatalogProduct[]>(
    ADMIN_INITIAL_CATALOG_PRODUCTS
  );
  const [categories, setCategories] = useState<AdminCatalogCategory[]>(
    ADMIN_INITIAL_CATALOG_CATEGORIES
  );
  const [projects, setProjects] = useState<AdminCatalogProject[]>(
    ADMIN_INITIAL_CATALOG_PROJECTS
  );

  // Quick Add Product panel state
  const [quickAddOpen, setQuickAddOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState('__none__');
  const [newProject, setNewProject] = useState('Общий');
  const [newStatus, setNewStatus] = useState<AdminSoftwareStatus>('undetected');
  const [newCoverUrl, setNewCoverUrl] = useState('');
  const [newCoverFile, setNewCoverFile] = useState<string | null>(null);
  const [newSortOrder, setNewSortOrder] = useState('0');
  const [newDescHtml, setNewDescHtml] = useState('');
  const [newInstruction, setNewInstruction] = useState('');
  const [newTariffName, setNewTariffName] = useState('');
  const [newTariffSale, setNewTariffSale] = useState('');
  const [newTariffCost, setNewTariffCost] = useState('');
  const [newTariffDays, setNewTariffDays] = useState('');
  const [newTariffEngine, setNewTariffEngine] = useState<AdminDeliveryEngine>('key_pool');
  const quickCoverFileRef = useRef<HTMLInputElement | null>(null);

  // Categories & Projects quick add inputs
  const [newCatName, setNewCatName] = useState('');
  const [newCatSort, setNewCatSort] = useState('0');
  const [newProjName, setNewProjName] = useState('');
  const [newProjSupplier, setNewProjSupplier] = useState('__none__');
  const [newProjLogo, setNewProjLogo] = useState('');
  const [newProjSort, setNewProjSort] = useState('0');
  const [newProjDesc, setNewProjDesc] = useState('');

  // Modals state
  const [guideOpen, setGuideOpen] = useState(false);
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [coverProductId, setCoverProductId] = useState<string | null>(null);
  const [editingCategoryId, setEditingCategoryId] = useState<string | null>(null);
  const [editingProjectId, setEditingProjectId] = useState<string | null>(null);
  const [tariffModalState, setTariffModalState] = useState<{
    productId: string;
    tariff: AdminCatalogTariff | null;
  } | null>(null);
  const [xenforoModalState, setXenforoModalState] = useState<{
    productId: string;
    tariff: AdminCatalogTariff;
  } | null>(null);

  const categoryOptions = useMemo<Array<BrutalistSelectOption<string>>>(
    () => [
      { value: '__none__', label: '— Без категории —' },
      ...categories.map((c) => ({ value: c.name, label: c.name })),
    ],
    [categories]
  );

  const projectOptions = useMemo<Array<BrutalistSelectOption<string>>>(
    () => projects.map((p) => ({ value: p.name, label: p.name })),
    [projects]
  );

  const supplierBindOptions = useMemo<Array<BrutalistSelectOption<string>>>(
    () => [
      { value: '__none__', label: '— Без поставщика / Собственный —' },
      ...ADMIN_INITIAL_PROVIDERS.map((p) => ({
        value: p.name,
        label: `${p.name} (${p.integration === 'xenforo' ? 'XENFORO' : 'MANUAL'})`,
      })),
    ],
    []
  );

  const editingProduct = useMemo(
    () => products.find((p) => p.id === editingProductId) ?? null,
    [products, editingProductId]
  );

  const coverProduct = useMemo(
    () => products.find((p) => p.id === coverProductId) ?? null,
    [products, coverProductId]
  );

  const editingCategory = useMemo(
    () => categories.find((c) => c.id === editingCategoryId) ?? null,
    [categories, editingCategoryId]
  );

  const editingProject = useMemo(
    () => projects.find((p) => p.id === editingProjectId) ?? null,
    [projects, editingProjectId]
  );

  const tariffModalProduct = useMemo(
    () =>
      tariffModalState
        ? products.find((p) => p.id === tariffModalState.productId) ?? null
        : null,
    [products, tariffModalState]
  );

  const handleQuickCoverFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setNewCoverFile(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setNewCoverUrl(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleCreateProduct = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTitle = newTitle.trim();
    if (!cleanTitle) return;

    const initialTariffs: AdminCatalogTariff[] = [];
    if (newTariffName.trim()) {
      const saleNum = Number(newTariffSale.replace(',', '.')) || 0;
      const costNum = Number(newTariffCost.replace(',', '.')) || 0;
      const daysNum = Math.max(0, Math.round(Number(newTariffDays) || 0));
      initialTariffs.push({
        id: `tar-${Date.now()}`,
        name: newTariffName.trim(),
        durationDays: daysNum,
        engine: newTariffEngine,
        xenforoGroupId: newTariffEngine === 'xenforo_api' ? '5' : undefined,
        xenforoSettings:
          newTariffEngine === 'xenforo_api' ? { ...DEFAULT_XENFORO_SETTINGS } : undefined,
        costValue: costNum,
        costCurrencyLabel:
          newTariffEngine === 'xenforo_api'
            ? 'EUR'
            : newTariffEngine === 'manual'
              ? 'RUB'
              : 'EUR/USD',
        salePriceRub: saleNum,
        marginRub: Math.max(0, Math.round(saleNum - costNum * 100)),
        inSale: true,
      });
    }

    const created: AdminCatalogProduct = {
      id: `catp-${Date.now()}`,
      title: cleanTitle,
      slug: slugify(cleanTitle),
      category: newCategory === '__none__' ? '' : newCategory,
      project: newProject || 'Общий',
      status: newStatus,
      active: true,
      sortOrder: Math.max(0, Math.round(Number(newSortOrder) || 0)),
      coverUrl: newCoverUrl.trim(),
      descriptionHtml: newDescHtml,
      activationInstruction: newInstruction,
      tariffs: initialTariffs,
    };

    setProducts((prev) => [created, ...prev]);
    setNewTitle('');
    setNewCategory('__none__');
    setNewProject('Общий');
    setNewStatus('undetected');
    setNewCoverUrl('');
    setNewCoverFile(null);
    setNewSortOrder('0');
    setNewDescHtml('');
    setNewInstruction('');
    setNewTariffName('');
    setNewTariffSale('');
    setNewTariffCost('');
    setNewTariffDays('');
    setNewTariffEngine('key_pool');
    setQuickAddOpen(false);
    setSubTab('products');
  };

  const handleStatusChange = (productId: string, nextStatus: AdminSoftwareStatus) => {
    setProducts((prev) =>
      prev.map((p) => (p.id === productId ? { ...p, status: nextStatus } : p))
    );
  };

  const handleSaveProduct = (updated: AdminCatalogProduct) => {
    setProducts((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
    setEditingProductId(null);
  };

  const handleSaveCover = (productId: string, url: string) => {
    setProducts((prev) =>
      prev.map((p) => (p.id === productId ? { ...p, coverUrl: url } : p))
    );
    setCoverProductId(null);
  };

  const handleDeleteProduct = (productId: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== productId));
  };

  const handleSaveTariff = (productId: string, saved: AdminCatalogTariff) => {
    setProducts((prev) =>
      prev.map((p) => {
        if (p.id !== productId) return p;
        const exists = p.tariffs.some((t) => t.id === saved.id);
        return {
          ...p,
          tariffs: exists
            ? p.tariffs.map((t) => (t.id === saved.id ? saved : t))
            : [...p.tariffs, saved],
        };
      })
    );
    setTariffModalState(null);
  };

  const handleDeleteTariff = (productId: string, tariffId: string) => {
    setProducts((prev) =>
      prev.map((p) =>
        p.id === productId
          ? { ...p, tariffs: p.tariffs.filter((t) => t.id !== tariffId) }
          : p
      )
    );
  };

  const handleSaveXenforoSettings = (
    productId: string,
    tariffId: string,
    settings: AdminXenforoTariffSettings
  ) => {
    setProducts((prev) =>
      prev.map((p) =>
        p.id === productId
          ? {
              ...p,
              tariffs: p.tariffs.map((t) =>
                t.id === tariffId
                  ? {
                      ...t,
                      xenforoGroupId: settings.groupId,
                      xenforoSettings: settings,
                    }
                  : t
              ),
            }
          : p
      )
    );
    setXenforoModalState(null);
  };

  const handleAddCategory = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = newCatName.trim();
    if (!cleaned) return;
    setCategories((prev) => [
      ...prev,
      {
        id: `cat-${Date.now()}`,
        name: cleaned,
        slug: slugify(cleaned),
        sortOrder: Math.max(0, Math.round(Number(newCatSort) || 0)),
        productsCount: 0,
      },
    ]);
    setNewCatName('');
    setNewCatSort('0');
  };

  const handleSaveCategory = (updated: AdminCatalogCategory) => {
    setCategories((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
    setEditingCategoryId(null);
  };

  const handleAddProject = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = newProjName.trim();
    if (!cleaned) return;
    const isNone = newProjSupplier === '__none__';
    const matched = ADMIN_INITIAL_PROVIDERS.find((p) => p.name === newProjSupplier);
    setProjects((prev) => [
      ...prev,
      {
        id: `prj-${Date.now()}`,
        name: cleaned,
        slug: slugify(cleaned),
        supplierName: isNone ? null : newProjSupplier,
        supplierType: isNone
          ? null
          : matched?.integration === 'manual'
            ? 'MANUAL'
            : 'XENFORO',
        logoUrl: newProjLogo.trim(),
        description: newProjDesc.trim(),
        sortOrder: Math.max(0, Math.round(Number(newProjSort) || 0)),
        productsCount: 0,
      },
    ]);
    setNewProjName('');
    setNewProjSupplier('__none__');
    setNewProjLogo('');
    setNewProjSort('0');
    setNewProjDesc('');
  };

  const handleSaveProject = (updated: AdminCatalogProject) => {
    setProjects((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
    setEditingProjectId(null);
  };

  return (
    <div className="w-full">
      {/* =====================================================================
          1. HEADER WITH XENFORO GUIDE & + NEW PRODUCT
          ===================================================================== */}
      <section className="px-4 sm:px-6 lg:px-8 py-4 sm:py-5 border-b border-line bg-surface-cell flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <Tag className="h-4 w-4 text-accent-text shrink-0" />
          <h1 className="heading-page font-extrabold uppercase text-white">
            {lang === 'ru' ? 'Управление каталогом и ценами' : 'Catalog & pricing'}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setGuideOpen(true)}
            className="chamfer-dark px-3.5 py-2 font-tech-mono text-[10px] sm:text-[11px] uppercase tracking-wider whitespace-nowrap"
          >
            <Info className="h-3.5 w-3.5 text-accent-text shrink-0" />
            <span>{lang === 'ru' ? 'Инструкция XenForo' : 'XenForo guide'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setSubTab('products');
              setQuickAddOpen((v) => !v);
            }}
            className="chamfer-orange px-4 py-2 font-tech-mono text-[10px] sm:text-[11px] uppercase tracking-wider whitespace-nowrap"
          >
            <Plus className="h-3.5 w-3.5 shrink-0" />
            <span>{lang === 'ru' ? 'Новый товар' : 'New product'}</span>
          </button>
        </div>
      </section>

      {/* =====================================================================
          2. SUB-TABS BAR (ТОВАРЫ И ТАРИФЫ | КАТЕГОРИИ | ПРОЕКТЫ | ПОСТАВЩИКИ)
          ===================================================================== */}
      <section className="px-4 sm:px-6 lg:px-8 py-3 border-b border-line bg-surface-subtle">
        <div className="inline-flex flex-wrap border border-line bg-surface-void divide-x divide-line">
          <button
            type="button"
            onClick={() => setSubTab('products')}
            className={`px-3.5 py-2 font-tech-mono text-[11px] uppercase tracking-wider inline-flex items-center gap-2 transition-colors whitespace-nowrap cursor-pointer ${
              subTab === 'products'
                ? 'bg-accent text-white font-bold'
                : 'text-gray-400 hover:bg-surface-hover hover:text-white'
            }`}
          >
            <Tag className="h-3.5 w-3.5 shrink-0" />
            <span>{lang === 'ru' ? 'Товары и тарифы' : 'Products & tariffs'}</span>
            <span
              className={`px-1.5 py-0.5 text-[10px] leading-none ${
                subTab === 'products'
                  ? 'bg-black/25 text-white'
                  : 'border border-line-strong bg-surface-cell text-accent-text'
              }`}
            >
              {products.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setSubTab('categories')}
            className={`px-3.5 py-2 font-tech-mono text-[11px] uppercase tracking-wider inline-flex items-center gap-2 transition-colors whitespace-nowrap cursor-pointer ${
              subTab === 'categories'
                ? 'bg-accent text-white font-bold'
                : 'text-gray-400 hover:bg-surface-hover hover:text-white'
            }`}
          >
            <Folder className="h-3.5 w-3.5 shrink-0" />
            <span>{lang === 'ru' ? 'Категории' : 'Categories'}</span>
            <span
              className={`px-1.5 py-0.5 text-[10px] leading-none ${
                subTab === 'categories'
                  ? 'bg-black/25 text-white'
                  : 'border border-[#1F573C] bg-[#0B1711] text-[#38B87C]'
              }`}
            >
              {categories.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setSubTab('projects')}
            className={`px-3.5 py-2 font-tech-mono text-[11px] uppercase tracking-wider inline-flex items-center gap-2 transition-colors whitespace-nowrap cursor-pointer ${
              subTab === 'projects'
                ? 'bg-accent text-white font-bold'
                : 'text-gray-400 hover:bg-surface-hover hover:text-white'
            }`}
          >
            <Clock className="h-3.5 w-3.5 shrink-0" />
            <span>{lang === 'ru' ? 'Проекты' : 'Projects'}</span>
            <span
              className={`px-1.5 py-0.5 text-[10px] leading-none ${
                subTab === 'projects'
                  ? 'bg-black/25 text-white'
                  : 'border border-accent/40 bg-accent/10 text-accent-text'
              }`}
            >
              {projects.length}
            </span>
          </button>

          <button
            type="button"
            onClick={onNavigateToProviders}
            className="px-3.5 py-2 font-tech-mono text-[11px] uppercase tracking-wider inline-flex items-center gap-2 text-gray-400 hover:bg-surface-hover hover:text-white transition-colors whitespace-nowrap cursor-pointer"
          >
            <Users className="h-3.5 w-3.5 shrink-0" />
            <span>{lang === 'ru' ? 'Поставщики и API' : 'Suppliers & API'}</span>
            <span className="border border-line-strong bg-surface-cell px-1.5 py-0.5 text-[10px] leading-none text-accent-text">
              {ADMIN_INITIAL_PROVIDERS.length}
            </span>
          </button>
        </div>
      </section>

      {/* =====================================================================
          3A. SUB-TAB: PRODUCTS & TARIFFS
          ===================================================================== */}
      {subTab === 'products' && (
        <section className="p-4 sm:p-6 lg:p-8 space-y-5 bg-surface-void border-b border-line">
          {/* Quick Add Product Collapsible Panel */}
          {quickAddOpen && (
            <form
              onSubmit={handleCreateProduct}
              className="border border-accent/50 bg-surface-cell p-4 sm:p-6 space-y-5"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-0.5">
                  <h2 className="heading-section font-extrabold uppercase text-white">
                    {lang === 'ru'
                      ? 'Быстрое добавление товара в каталог'
                      : 'Quick add product to catalog'}
                  </h2>
                  <p className="text-xs text-gray-400">
                    {lang === 'ru'
                      ? 'Slug формируется автоматически. Если проект не указан, товар попадёт в проект «Общий».'
                      : 'Slug is generated automatically. Defaults to "General" project if unset.'}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setQuickAddOpen(false)}
                  className="chamfer-dark px-3 py-1.5 font-tech-mono text-[10px] uppercase shrink-0"
                >
                  <X className="h-3.5 w-3.5" />
                  <span>{lang === 'ru' ? 'Закрыть' : 'Close'}</span>
                </button>
              </div>

              {/* Row 1: Title, Category, Project, Status */}
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5">
                <div className="space-y-1.5">
                  <label className="font-tech-mono text-[10px] sm:text-[11px] uppercase tracking-wider text-gray-400 block">
                    {lang === 'ru' ? 'Название продукта *:' : 'Product name *:'}
                  </label>
                  <input
                    type="text"
                    required
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    placeholder={
                      lang === 'ru'
                        ? 'Например: Luminary CS2 или Rust Private'
                        : 'Example: Luminary CS2 or Rust Private'
                    }
                    className="w-full h-[46px] border border-line bg-surface-void px-3.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-accent"
                  />
                </div>

                <div className="space-y-1.5">
                  <span className="font-tech-mono text-[10px] sm:text-[11px] uppercase tracking-wider text-gray-400 block">
                    {lang === 'ru' ? 'Категория:' : 'Category:'}
                  </span>
                  <div className="border border-line">
                    <BrutalistSelect
                      ariaLabel="Категория"
                      value={newCategory}
                      options={categoryOptions}
                      onChange={setNewCategory}
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <span className="font-tech-mono text-[10px] sm:text-[11px] uppercase tracking-wider text-gray-400 block">
                    {lang === 'ru' ? 'Проект / Разработчик:' : 'Project / Developer:'}
                  </span>
                  <div className="border border-line">
                    <BrutalistSelect
                      ariaLabel="Проект"
                      value={newProject}
                      options={projectOptions}
                      onChange={setNewProject}
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <span className="font-tech-mono text-[10px] sm:text-[11px] uppercase tracking-wider text-gray-400 block">
                    {lang === 'ru' ? 'Статус софта:' : 'Software status:'}
                  </span>
                  <div className="border border-line">
                    <BrutalistSelect
                      ariaLabel="Статус софта"
                      value={newStatus}
                      options={CATALOG_STATUS_OPTIONS_FULL}
                      onChange={setNewStatus}
                    />
                  </div>
                </div>
              </div>

              {/* Row 2: Cover File, Direct URL, Sort Order */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                <div className="space-y-1.5">
                  <span className="font-tech-mono text-[10px] sm:text-[11px] uppercase tracking-wider text-gray-400 block">
                    {lang === 'ru' ? 'Обложка товара (файл):' : 'Cover image (file):'}
                  </span>
                  <input
                    ref={quickCoverFileRef}
                    type="file"
                    accept="image/*"
                    onChange={handleQuickCoverFile}
                    className="hidden"
                  />
                  <div className="h-[42px] border border-line bg-surface-void px-3 flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => quickCoverFileRef.current?.click()}
                      className="chamfer-dark px-2.5 py-1 font-tech-mono text-[10px] uppercase shrink-0"
                    >
                      <Upload className="h-3 w-3 text-accent-text" />
                      <span>{lang === 'ru' ? 'Выберите файл' : 'Choose file'}</span>
                    </button>
                    <span className="font-tech-mono text-[11px] text-gray-500 truncate">
                      {newCoverFile ?? (lang === 'ru' ? 'Файл не выбран' : 'No file')}
                    </span>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="font-tech-mono text-[10px] sm:text-[11px] uppercase tracking-wider text-gray-400 block">
                    {lang === 'ru' ? 'Или прямая ссылка на обложку:' : 'Or direct cover URL:'}
                  </label>
                  <input
                    type="text"
                    value={newCoverUrl}
                    onChange={(e) => setNewCoverUrl(e.target.value)}
                    placeholder="https://... / /static/uploads/..."
                    className="w-full h-[42px] border border-line bg-surface-void px-3.5 font-tech-mono text-xs text-white placeholder-gray-600 focus:outline-none focus:border-accent"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="font-tech-mono text-[10px] sm:text-[11px] uppercase tracking-wider text-gray-400 block">
                    {lang === 'ru' ? 'Порядок сортировки:' : 'Sort order:'}
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={newSortOrder}
                    onChange={(e) => setNewSortOrder(e.target.value)}
                    className="w-full h-[42px] border border-line bg-surface-void px-3.5 font-tech-mono text-sm text-white focus:outline-none focus:border-accent"
                  />
                </div>
              </div>

              {/* Descriptions */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
                <div className="space-y-1.5">
                  <label className="font-tech-mono text-[10px] sm:text-[11px] uppercase tracking-wider text-gray-400 block">
                    {lang === 'ru'
                      ? 'Описание товара (поддерживается HTML):'
                      : 'Product description (HTML supported):'}
                  </label>
                  <textarea
                    rows={3}
                    value={newDescHtml}
                    onChange={(e) => setNewDescHtml(e.target.value)}
                    placeholder={
                      lang === 'ru'
                        ? 'Краткое описание функций, совместимость...'
                        : 'Short feature summary, compatibility...'
                    }
                    className="w-full border border-line bg-surface-void px-3.5 py-2.5 text-xs text-white placeholder-gray-600 focus:outline-none focus:border-accent resize-y"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="font-tech-mono text-[10px] sm:text-[11px] uppercase tracking-wider text-gray-400 block">
                    {lang === 'ru'
                      ? 'Инструкция по активации (видна после покупки):'
                      : 'Activation instructions (visible after purchase):'}
                  </label>
                  <textarea
                    rows={3}
                    value={newInstruction}
                    onChange={(e) => setNewInstruction(e.target.value)}
                    placeholder={
                      lang === 'ru'
                        ? 'Инструкция для покупателя после оплаты...'
                        : 'Buyer instructions shown after payment...'
                    }
                    className="w-full border border-line bg-surface-void px-3.5 py-2.5 text-xs text-white placeholder-gray-600 focus:outline-none focus:border-accent resize-y"
                  />
                </div>
              </div>

              {/* Optional First Tariff */}
              <div className="border border-line bg-surface-inset p-4 space-y-3">
                <span className="font-tech-mono text-xs font-bold text-accent-text block">
                  {lang === 'ru'
                    ? 'Первый тариф (опционально, можно создать сразу):'
                    : 'First tariff (optional, create right away):'}
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-3">
                  <div className="space-y-1">
                    <label className="font-tech-mono text-[10px] uppercase text-gray-400 block">
                      {lang === 'ru' ? 'Название тарифа:' : 'Tariff name:'}
                    </label>
                    <input
                      type="text"
                      value={newTariffName}
                      onChange={(e) => setNewTariffName(e.target.value)}
                      placeholder={lang === 'ru' ? 'Например: 1 День' : 'Example: 1 Day'}
                      className="w-full h-[46px] border border-line bg-surface-cell px-3 text-xs text-white placeholder-gray-600 focus:outline-none focus:border-accent"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-tech-mono text-[10px] uppercase text-gray-400 block">
                      {lang === 'ru' ? 'Цена продажи:' : 'Sale price:'}
                    </label>
                    <input
                      type="text"
                      inputMode="decimal"
                      value={newTariffSale}
                      onChange={(e) => setNewTariffSale(e.target.value)}
                      placeholder="500.00"
                      className="w-full h-[46px] border border-line bg-surface-cell px-3 font-tech-mono text-xs text-white placeholder-gray-600 focus:outline-none focus:border-accent"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-tech-mono text-[10px] uppercase text-gray-400 block">
                      {lang === 'ru' ? 'Себестоимость:' : 'Cost:'}
                    </label>
                    <input
                      type="text"
                      inputMode="decimal"
                      value={newTariffCost}
                      onChange={(e) => setNewTariffCost(e.target.value)}
                      placeholder="3.50"
                      className="w-full h-[46px] border border-line bg-surface-cell px-3 font-tech-mono text-xs text-white placeholder-gray-600 focus:outline-none focus:border-accent"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-tech-mono text-[10px] uppercase text-gray-400 block">
                      {lang === 'ru' ? 'Длительность (0 = навсегда):' : 'Days (0 = lifetime):'}
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={newTariffDays}
                      onChange={(e) => setNewTariffDays(e.target.value)}
                      placeholder={lang === 'ru' ? '0 = бессрочно' : '0 = lifetime'}
                      className="w-full h-[46px] border border-line bg-surface-cell px-3 font-tech-mono text-xs text-white placeholder-gray-600 focus:outline-none focus:border-accent"
                    />
                  </div>

                  <div className="space-y-1">
                    <span className="font-tech-mono text-[10px] uppercase text-gray-400 block">
                      {lang === 'ru' ? 'Движок выдачи:' : 'Delivery engine:'}
                    </span>
                    <div className="border border-line">
                      <BrutalistSelect
                        ariaLabel="Движок выдачи"
                        value={newTariffEngine}
                        options={CATALOG_ENGINE_OPTIONS}
                        onChange={setNewTariffEngine}
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <button
                  type="submit"
                  className="chamfer-orange px-5 py-2.5 font-tech-mono text-xs uppercase tracking-wider"
                >
                  {lang === 'ru' ? 'Создать товар' : 'Create product'}
                </button>
              </div>
            </form>
          )}

          {/* Product Cards List */}
          <div className="space-y-4">
            {products.map((product) => (
              <article
                key={product.id}
                className="border border-line bg-surface-cell"
              >
                {/* Product Card Header */}
                <div className="p-4 sm:px-5 border-b border-line bg-surface-subtle/60 flex flex-col xl:flex-row xl:items-center justify-between gap-3.5">
                  <div className="flex items-start gap-3.5 min-w-0">
                    {/* Product Thumbnail / Monogram */}
                    <div className="h-11 w-11 border border-line-strong bg-surface-void flex items-center justify-center shrink-0 overflow-hidden">
                      {product.coverUrl &&
                      (product.coverUrl.startsWith('data:') ||
                        product.coverUrl.startsWith('http')) ? (
                        <img
                          src={product.coverUrl}
                          alt={product.title}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <span className="font-brutal text-sm font-extrabold text-accent-text">
                          {product.title.slice(0, 2).toUpperCase()}
                        </span>
                      )}
                    </div>

                    <div className="min-w-0 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <h2 className="font-brutal text-sm sm:text-base font-extrabold uppercase text-white leading-tight">
                          {product.title}
                        </h2>

                        {/* Inline Compact Status Dropdown */}
                        <div className="w-[152px] border border-line-strong">
                          <BrutalistSelect
                            ariaLabel="Статус"
                            size="compact"
                            value={product.status}
                            options={CATALOG_STATUS_OPTIONS_SHORT}
                            onChange={(val) => handleStatusChange(product.id, val)}
                          />
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5 font-tech-mono text-[10px]">
                        {product.category && (
                          <span className="border border-[#1F573C] bg-[#0B1711] px-2 py-0.5 uppercase font-bold text-[#38B87C]">
                            {product.category}
                          </span>
                        )}
                        <span className="border border-accent/40 bg-accent/10 px-2 py-0.5 uppercase font-bold text-accent-text">
                          {product.project}
                        </span>
                        <span className="border border-line bg-surface-void px-2 py-0.5 text-gray-500 truncate max-w-[260px]">
                          /product/{product.slug}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Product Header Actions */}
                  <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => setEditingProductId(product.id)}
                      className="chamfer-dark px-2.5 py-1.5 font-tech-mono text-[10px] sm:text-[11px] uppercase tracking-wider"
                    >
                      <Pencil className="h-3 w-3 text-accent-text" />
                      <span>{lang === 'ru' ? 'Редактировать' : 'Edit'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setCoverProductId(product.id)}
                      className="chamfer-dark px-2.5 py-1.5 font-tech-mono text-[10px] sm:text-[11px] uppercase tracking-wider"
                    >
                      <ImageIcon className="h-3 w-3 text-gray-300" />
                      <span>{lang === 'ru' ? 'Обложка' : 'Cover'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        setTariffModalState({ productId: product.id, tariff: null })
                      }
                      className="border border-accent/50 bg-accent/15 hover:bg-accent text-accent-text hover:text-white px-2.5 py-1.5 font-tech-mono text-[10px] sm:text-[11px] uppercase tracking-wider inline-flex items-center gap-1 transition-colors cursor-pointer"
                    >
                      <Plus className="h-3 w-3" />
                      <span>{lang === 'ru' ? 'Тариф' : 'Tariff'}</span>
                    </button>

                    <Link
                      to={`/product/${product.slug}`}
                      className="chamfer-dark px-2.5 py-1.5 font-tech-mono text-[10px] sm:text-[11px] uppercase tracking-wider"
                    >
                      <span>{lang === 'ru' ? 'Открыть' : 'Open'}</span>
                      <ExternalLink className="h-3 w-3" />
                    </Link>

                    <button
                      type="button"
                      onClick={() => handleDeleteProduct(product.id)}
                      title={lang === 'ru' ? 'Удалить товар' : 'Delete product'}
                      className="h-8 w-8 border border-[#5E2530] bg-surface-void hover:border-[#C44555] hover:bg-[#1A0D10] text-gray-400 hover:text-[#E56B7A] flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                {/* Product Tariffs Table — Desktop */}
                <div className="hidden lg:block">
                  <table className="w-full border-collapse text-left">
                    <thead>
                      <tr className="border-b border-line bg-surface-void/60 font-tech-mono text-[10px] uppercase tracking-wider text-gray-500">
                        <th className="px-5 py-2.5 font-medium">
                          {lang === 'ru' ? 'Тариф' : 'Tariff'}
                        </th>
                        <th className="px-3 py-2.5 font-medium">
                          {lang === 'ru' ? 'Движок выдачи' : 'Engine'}
                        </th>
                        <th className="px-3 py-2.5 font-medium">
                          {lang === 'ru' ? 'Себестоимость' : 'Cost'}
                        </th>
                        <th className="px-3 py-2.5 font-medium">
                          {lang === 'ru' ? 'Цена продажи' : 'Sale price'}
                        </th>
                        <th className="px-3 py-2.5 font-medium">
                          {lang === 'ru' ? 'Маржа' : 'Margin'}
                        </th>
                        <th className="px-3 py-2.5 font-medium">
                          {lang === 'ru' ? 'Статус' : 'Status'}
                        </th>
                        <th className="px-5 py-2.5 font-medium text-right">
                          {lang === 'ru' ? 'Действия' : 'Actions'}
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-line">
                      {product.tariffs.length === 0 ? (
                        <tr>
                          <td
                            colSpan={7}
                            className="px-5 py-6 text-center font-tech-mono text-xs text-gray-500"
                          >
                            {lang === 'ru'
                              ? 'Тарифы не добавлены. Нажмите «+ Тариф».'
                              : 'No tariffs yet. Click "+ Tariff".'}
                          </td>
                        </tr>
                      ) : (
                        product.tariffs.map((tariff) => {
                          const engineBadge = getEngineBadge(tariff.engine);
                          return (
                            <tr
                              key={tariff.id}
                              className="hover:bg-surface-hover/40 transition-colors font-tech-mono text-xs"
                            >
                              <td className="px-5 py-3 whitespace-nowrap">
                                <span className="font-sans text-[13px] font-bold text-white">
                                  {tariff.name}
                                </span>
                                {tariff.durationDays > 0 && (
                                  <span className="text-[11px] text-gray-500 ml-1.5">
                                    ({tariff.durationDays} {lang === 'ru' ? 'дн.' : 'd'})
                                  </span>
                                )}
                              </td>

                              <td className="px-3 py-3 whitespace-nowrap">
                                <span
                                  className={`inline-flex border px-2 py-0.5 text-[10px] uppercase ${engineBadge.cls}`}
                                >
                                  {engineBadge.label}
                                </span>
                                {tariff.engine === 'xenforo_api' && tariff.xenforoGroupId && (
                                  <span className="block text-[10px] text-accent-text mt-0.5">
                                    ID: {tariff.xenforoGroupId}
                                  </span>
                                )}
                              </td>

                              <td className="px-3 py-3 text-gray-400 whitespace-nowrap">
                                {tariff.costValue.toFixed(2)} {tariff.costCurrencyLabel}
                              </td>

                              <td className="px-3 py-3 font-bold text-[#38B87C] whitespace-nowrap">
                                {tariff.salePriceRub.toFixed(2)} RUB
                              </td>

                              <td className="px-3 py-3 text-accent-text whitespace-nowrap">
                                ~ {tariff.marginRub.toFixed(1)} RUB
                              </td>

                              <td className="px-3 py-3 whitespace-nowrap">
                                <span className="inline-flex items-center gap-1.5 border border-[#1F573C] bg-[#0B1711] px-2 py-0.5 text-[10px] uppercase text-[#38B87C]">
                                  <span className="h-1.5 w-1.5 bg-[#26A669]" />
                                  {lang === 'ru' ? 'В продаже' : 'Active'}
                                </span>
                              </td>

                              <td className="px-5 py-3 text-right whitespace-nowrap">
                                <div className="inline-flex items-center gap-1.5">
                                  {tariff.engine === 'xenforo_api' && (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setXenforoModalState({
                                          productId: product.id,
                                          tariff,
                                        })
                                      }
                                      title={
                                        lang === 'ru'
                                          ? 'Настройка выдачи XenForo'
                                          : 'XenForo delivery settings'
                                      }
                                      className="border border-accent/45 bg-accent/10 hover:bg-accent text-accent-text hover:text-white px-2.5 py-1.5 text-[10px] uppercase tracking-wider inline-flex items-center gap-1 transition-colors cursor-pointer"
                                    >
                                      <Settings2 className="h-3 w-3 shrink-0" />
                                      <span className="hidden xl:inline">
                                        {lang === 'ru' ? 'Выдача' : 'Delivery'}
                                      </span>
                                    </button>
                                  )}

                                  <button
                                    type="button"
                                    onClick={() =>
                                      setTariffModalState({
                                        productId: product.id,
                                        tariff,
                                      })
                                    }
                                    title={lang === 'ru' ? 'Редактировать тариф' : 'Edit tariff'}
                                    className="h-8 w-8 border border-line-strong bg-surface-void hover:border-accent text-gray-200 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
                                  >
                                    <Pencil className="h-3.5 w-3.5" />
                                  </button>

                                  <button
                                    type="button"
                                    onClick={() => handleDeleteTariff(product.id, tariff.id)}
                                    title={lang === 'ru' ? 'Удалить тариф' : 'Delete tariff'}
                                    className="h-8 w-8 border border-[#5E2530] bg-surface-void hover:border-[#C44555] hover:bg-[#1A0D10] text-gray-400 hover:text-[#E56B7A] flex items-center justify-center transition-colors cursor-pointer"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>

                {/* Product Tariffs — Mobile / Tablet */}
                <div className="lg:hidden divide-y divide-line">
                  {product.tariffs.length === 0 ? (
                    <div className="p-4 text-center font-tech-mono text-xs text-gray-500">
                      {lang === 'ru' ? 'Тарифы не добавлены' : 'No tariffs'}
                    </div>
                  ) : (
                    product.tariffs.map((tariff) => {
                      const engineBadge = getEngineBadge(tariff.engine);
                      return (
                        <div
                          key={tariff.id}
                          className="p-4 space-y-2.5 font-tech-mono text-xs bg-surface-void/40"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div>
                              <span className="font-sans text-sm font-bold text-white">
                                {tariff.name}
                              </span>
                              {tariff.durationDays > 0 && (
                                <span className="text-[11px] text-gray-500 ml-1.5">
                                  ({tariff.durationDays} {lang === 'ru' ? 'дн.' : 'd'})
                                </span>
                              )}
                            </div>
                            <span className="font-bold text-[#38B87C]">
                              {tariff.salePriceRub.toFixed(2)} RUB
                            </span>
                          </div>

                          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                            <span
                              className={`border px-2 py-0.5 text-[10px] uppercase ${engineBadge.cls}`}
                            >
                              {engineBadge.label}
                              {tariff.xenforoGroupId ? ` · ID:${tariff.xenforoGroupId}` : ''}
                            </span>
                            <span className="text-gray-400">
                              {tariff.costValue.toFixed(2)} {tariff.costCurrencyLabel} ·{' '}
                              <span className="text-accent-text">
                                ~{tariff.marginRub.toFixed(0)} RUB
                              </span>
                            </span>
                          </div>

                          <div className="flex items-center justify-end gap-1.5 pt-1">
                            {tariff.engine === 'xenforo_api' && (
                              <button
                                type="button"
                                onClick={() =>
                                  setXenforoModalState({ productId: product.id, tariff })
                                }
                                className="border border-accent/45 bg-accent/10 px-2.5 py-1.5 text-[10px] uppercase text-accent-text inline-flex items-center gap-1 cursor-pointer"
                              >
                                <Settings2 className="h-3 w-3" />
                                <span>{lang === 'ru' ? 'Выдача' : 'Delivery'}</span>
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() =>
                                setTariffModalState({ productId: product.id, tariff })
                              }
                              className="h-8 w-8 border border-line-strong bg-surface-void text-gray-200 flex items-center justify-center cursor-pointer"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteTariff(product.id, tariff.id)}
                              className="h-8 w-8 border border-[#5E2530] bg-surface-void text-[#E56B7A] flex items-center justify-center cursor-pointer"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* =====================================================================
          3B. SUB-TAB: CATEGORIES
          ===================================================================== */}
      {subTab === 'categories' && (
        <section className="p-4 sm:p-6 lg:p-8 space-y-5 bg-surface-void border-b border-line">
          <form
            onSubmit={handleAddCategory}
            className="border border-line bg-surface-cell p-4 sm:p-5 space-y-4"
          >
            <h2 className="heading-card font-extrabold uppercase text-white">
              {lang === 'ru' ? 'Создать новую категорию' : 'Create new category'}
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-[1.6fr_0.9fr_auto] gap-3 items-end">
              <div className="space-y-1.5">
                <label className="font-tech-mono text-[10px] sm:text-[11px] uppercase tracking-wider text-gray-400 block">
                  {lang === 'ru' ? 'Название категории *:' : 'Category name *:'}
                </label>
                <input
                  type="text"
                  required
                  value={newCatName}
                  onChange={(e) => setNewCatName(e.target.value)}
                  placeholder={
                    lang === 'ru'
                      ? 'Например: CS2, Rust, Spoofer'
                      : 'Example: CS2, Rust, Spoofer'
                  }
                  className="w-full h-[42px] border border-line bg-surface-void px-3.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-accent"
                />
              </div>

              <div className="space-y-1.5">
                <label className="font-tech-mono text-[10px] sm:text-[11px] uppercase tracking-wider text-gray-400 block">
                  {lang === 'ru' ? 'Порядок сортировки:' : 'Sort order:'}
                </label>
                <input
                  type="number"
                  min={0}
                  value={newCatSort}
                  onChange={(e) => setNewCatSort(e.target.value)}
                  className="w-full h-[42px] border border-line bg-surface-void px-3.5 font-tech-mono text-sm text-white focus:outline-none focus:border-accent"
                />
              </div>

              <button
                type="submit"
                className="chamfer-orange px-5 h-[42px] font-tech-mono text-xs uppercase tracking-wider whitespace-nowrap shrink-0"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>{lang === 'ru' ? 'Новая категория' : 'New category'}</span>
              </button>
            </div>
          </form>

          {/* Desktop Categories Table */}
          <div className="hidden md:block border border-line bg-surface-cell overflow-x-auto">
            <table className="w-full min-w-[660px] border-collapse text-left">
              <thead>
                <tr className="border-b border-line bg-surface-subtle font-tech-mono text-[10px] sm:text-[11px] uppercase tracking-wider text-gray-400">
                  <th className="px-5 py-3 font-medium">
                    {lang === 'ru' ? 'Название категории' : 'Category name'}
                  </th>
                  <th className="px-4 py-3 font-medium">
                    {lang === 'ru' ? 'Slug категории' : 'Slug'}
                  </th>
                  <th className="px-4 py-3 font-medium">
                    {lang === 'ru' ? 'Порядок' : 'Order'}
                  </th>
                  <th className="px-4 py-3 font-medium">
                    {lang === 'ru' ? 'Товаров в категории' : 'Products'}
                  </th>
                  <th className="px-5 py-3 font-medium text-right">
                    {lang === 'ru' ? 'Действия' : 'Actions'}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {categories.map((cat) => (
                  <tr
                    key={cat.id}
                    className="hover:bg-surface-hover/40 transition-colors font-tech-mono text-xs"
                  >
                    <td className="px-5 py-3.5 font-sans text-sm font-bold text-white">
                      {cat.name}
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="border border-accent/35 bg-accent/10 px-2 py-0.5 text-[11px] text-accent-text">
                        {cat.slug}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-gray-400">{cat.sortOrder}</td>
                    <td className="px-4 py-3.5">
                      <span className="border border-accent/40 bg-accent/10 px-2 py-0.5 text-[10px] uppercase font-bold text-accent-text">
                        {cat.productsCount} {lang === 'ru' ? 'шт.' : 'pcs'}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setEditingCategoryId(cat.id)}
                          className="chamfer-dark px-3 py-1.5 font-tech-mono text-[11px] uppercase tracking-wider"
                        >
                          {lang === 'ru' ? 'Редактировать' : 'Edit'}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setCategories((prev) => prev.filter((c) => c.id !== cat.id))
                          }
                          className="border border-[#5E2530] bg-[#1A0D10] hover:border-[#C44555] text-[#E56B7A] px-3 py-1.5 font-tech-mono text-[11px] uppercase tracking-wider transition-colors cursor-pointer"
                        >
                          {lang === 'ru' ? 'Удалить' : 'Delete'}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Categories Cards */}
          <div className="md:hidden border border-line bg-surface-cell divide-y divide-line">
            {categories.map((cat) => (
              <div key={cat.id} className="p-4 space-y-2.5 font-tech-mono text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-sans text-sm font-bold text-white">{cat.name}</span>
                  <span className="border border-accent/40 bg-accent/10 px-2 py-0.5 text-[10px] uppercase text-accent-text">
                    {cat.productsCount} {lang === 'ru' ? 'шт.' : 'pcs'}
                  </span>
                </div>
                <div className="flex items-center justify-between text-[11px] text-gray-400">
                  <span className="text-accent-text">{cat.slug}</span>
                  <span>
                    {lang === 'ru' ? 'Порядок' : 'Order'}: {cat.sortOrder}
                  </span>
                </div>
                <div className="flex items-center justify-end gap-1.5 pt-1">
                  <button
                    type="button"
                    onClick={() => setEditingCategoryId(cat.id)}
                    className="chamfer-dark px-3 py-1.5 text-[10px] uppercase"
                  >
                    {lang === 'ru' ? 'Редактировать' : 'Edit'}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setCategories((prev) => prev.filter((c) => c.id !== cat.id))
                    }
                    className="h-8 w-8 border border-[#5E2530] bg-[#1A0D10] text-[#E56B7A] flex items-center justify-center cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* =====================================================================
          3C. SUB-TAB: PROJECTS
          ===================================================================== */}
      {subTab === 'projects' && (
        <section className="p-4 sm:p-6 lg:p-8 space-y-5 bg-surface-void border-b border-line">
          <form
            onSubmit={handleAddProject}
            className="border border-line bg-surface-cell p-4 sm:p-5 space-y-4"
          >
            <h2 className="heading-card font-extrabold uppercase text-white">
              {lang === 'ru' ? 'Создать новый проект разработчика' : 'Create developer project'}
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5">
              <div className="space-y-1.5">
                <label className="font-tech-mono text-[10px] sm:text-[11px] uppercase tracking-wider text-gray-400 block">
                  {lang === 'ru' ? 'Название проекта *:' : 'Project name *:'}
                </label>
                <input
                  type="text"
                  required
                  value={newProjName}
                  onChange={(e) => setNewProjName(e.target.value)}
                  placeholder={
                    lang === 'ru'
                      ? 'Например: Luminary, Midnight, Neverlose'
                      : 'Example: Luminary, Midnight, Neverlose'
                  }
                  className="w-full h-[46px] border border-line bg-surface-void px-3.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-accent"
                />
              </div>

              <div className="space-y-1.5">
                <span className="font-tech-mono text-[10px] sm:text-[11px] uppercase tracking-wider text-gray-400 block">
                  {lang === 'ru' ? 'Поставщик / Интеграция API:' : 'Supplier / API integration:'}
                </span>
                <div className="border border-line">
                  <BrutalistSelect
                    ariaLabel="Поставщик / Интеграция API"
                    value={newProjSupplier}
                    options={supplierBindOptions}
                    onChange={setNewProjSupplier}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="font-tech-mono text-[10px] sm:text-[11px] uppercase tracking-wider text-gray-400 block">
                  {lang === 'ru' ? 'Логотип (URL или путь):' : 'Logo (URL or path):'}
                </label>
                <input
                  type="text"
                  value={newProjLogo}
                  onChange={(e) => setNewProjLogo(e.target.value)}
                  placeholder="https://... / /static/..."
                  className="w-full h-[46px] border border-line bg-surface-void px-3.5 font-tech-mono text-xs text-white placeholder-gray-500 focus:outline-none focus:border-accent"
                />
              </div>

              <div className="space-y-1.5">
                <label className="font-tech-mono text-[10px] sm:text-[11px] uppercase tracking-wider text-gray-400 block">
                  {lang === 'ru' ? 'Порядок сортировки:' : 'Sort order:'}
                </label>
                <input
                  type="number"
                  min={0}
                  value={newProjSort}
                  onChange={(e) => setNewProjSort(e.target.value)}
                  className="w-full h-[46px] border border-line bg-surface-void px-3.5 font-tech-mono text-sm text-white focus:outline-none focus:border-accent"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="font-tech-mono text-[10px] sm:text-[11px] uppercase tracking-wider text-gray-400 block">
                {lang === 'ru'
                  ? 'Описание разработчика / проекта:'
                  : 'Developer / project description:'}
              </label>
              <input
                type="text"
                value={newProjDesc}
                onChange={(e) => setNewProjDesc(e.target.value)}
                placeholder={
                  lang === 'ru'
                    ? 'Краткая информация о разработчике и софтах...'
                    : 'Short info about developer and products...'
                }
                className="w-full h-[42px] border border-line bg-surface-void px-3.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-accent"
              />
            </div>

            <div>
              <button
                type="submit"
                className="chamfer-orange px-5 py-2.5 font-tech-mono text-xs uppercase tracking-wider whitespace-nowrap"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>{lang === 'ru' ? 'Новый проект' : 'New project'}</span>
              </button>
            </div>
          </form>

          {/* Desktop Projects Table */}
          <div className="hidden lg:block border border-line bg-surface-cell overflow-x-auto">
            <table className="w-full min-w-[780px] border-collapse text-left">
              <thead>
                <tr className="border-b border-line bg-surface-subtle font-tech-mono text-[10px] sm:text-[11px] uppercase tracking-wider text-gray-400">
                  <th className="px-5 py-3 font-medium">
                    {lang === 'ru' ? 'Название проекта' : 'Project name'}
                  </th>
                  <th className="px-4 py-3 font-medium">
                    {lang === 'ru' ? 'Поставщик / API' : 'Supplier / API'}
                  </th>
                  <th className="px-4 py-3 font-medium">
                    {lang === 'ru' ? 'Slug проекта' : 'Slug'}
                  </th>
                  <th className="px-4 py-3 font-medium">
                    {lang === 'ru' ? 'Порядок' : 'Order'}
                  </th>
                  <th className="px-4 py-3 font-medium">
                    {lang === 'ru' ? 'Товаров в проекте' : 'Products'}
                  </th>
                  <th className="px-5 py-3 font-medium text-right">
                    {lang === 'ru' ? 'Действия' : 'Actions'}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {projects.map((proj) => (
                  <tr
                    key={proj.id}
                    className="hover:bg-surface-hover/40 transition-colors font-tech-mono text-xs"
                  >
                    <td className="px-5 py-3.5 font-sans text-sm font-bold text-white">
                      {proj.name}
                    </td>
                    <td className="px-4 py-3.5">
                      {proj.supplierName ? (
                        <div className="space-y-0.5">
                          <span className="inline-flex border border-accent/40 bg-accent/10 px-2 py-0.5 text-[10px] uppercase text-accent-text">
                            {proj.supplierName}
                          </span>
                          {proj.supplierType && (
                            <span className="block text-[10px] text-gray-500">
                              {proj.supplierType}
                            </span>
                          )}
                        </div>
                      ) : (
                        <span className="text-gray-600">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="border border-accent/35 bg-accent/10 px-2 py-0.5 text-[11px] text-accent-text">
                        {proj.slug}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-gray-400">{proj.sortOrder}</td>
                    <td className="px-4 py-3.5">
                      <span className="border border-accent/40 bg-accent/10 px-2 py-0.5 text-[10px] uppercase font-bold text-accent-text">
                        {proj.productsCount} {lang === 'ru' ? 'шт.' : 'pcs'}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setEditingProjectId(proj.id)}
                          className="chamfer-dark px-3 py-1.5 font-tech-mono text-[11px] uppercase tracking-wider"
                        >
                          {lang === 'ru' ? 'Редактировать' : 'Edit'}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setProjects((prev) => prev.filter((p) => p.id !== proj.id))
                          }
                          className="border border-[#5E2530] bg-[#1A0D10] hover:border-[#C44555] text-[#E56B7A] px-3 py-1.5 font-tech-mono text-[11px] uppercase tracking-wider transition-colors cursor-pointer"
                        >
                          {lang === 'ru' ? 'Удалить' : 'Delete'}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Projects Cards */}
          <div className="lg:hidden border border-line bg-surface-cell divide-y divide-line">
            {projects.map((proj) => (
              <div key={proj.id} className="p-4 space-y-2.5 font-tech-mono text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-sans text-sm font-bold text-white">{proj.name}</span>
                  <span className="border border-accent/40 bg-accent/10 px-2 py-0.5 text-[10px] uppercase text-accent-text">
                    {proj.productsCount} {lang === 'ru' ? 'шт.' : 'pcs'}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-2 text-[11px]">
                  <span className="text-accent-text">{proj.slug}</span>
                  <span className="text-gray-500">
                    · {lang === 'ru' ? 'Порядок' : 'Order'}: {proj.sortOrder}
                  </span>
                  {proj.supplierName && (
                    <span className="border border-accent/35 bg-accent/10 px-1.5 py-0.5 text-[10px] text-accent-text">
                      {proj.supplierName}
                    </span>
                  )}
                </div>
                <div className="flex items-center justify-end gap-1.5 pt-1">
                  <button
                    type="button"
                    onClick={() => setEditingProjectId(proj.id)}
                    className="chamfer-dark px-3 py-1.5 text-[10px] uppercase"
                  >
                    {lang === 'ru' ? 'Редактировать' : 'Edit'}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setProjects((prev) => prev.filter((p) => p.id !== proj.id))
                    }
                    className="h-8 w-8 border border-[#5E2530] bg-[#1A0D10] text-[#E56B7A] flex items-center justify-center cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* =====================================================================
          4. MODALS
          ===================================================================== */}
      {guideOpen && (
        <XenforoGuideModal lang={lang} onClose={() => setGuideOpen(false)} />
      )}

      {editingProduct && (
        <ProductEditModal
          product={editingProduct}
          categoryOptions={categoryOptions}
          projectOptions={projectOptions}
          lang={lang}
          onSave={handleSaveProduct}
          onClose={() => setEditingProductId(null)}
        />
      )}

      {coverProduct && (
        <ProductCoverModal
          product={coverProduct}
          lang={lang}
          onSave={(url) => handleSaveCover(coverProduct.id, url)}
          onClose={() => setCoverProductId(null)}
        />
      )}

      {editingCategory && (
        <CategoryEditModal
          category={editingCategory}
          lang={lang}
          onSave={handleSaveCategory}
          onClose={() => setEditingCategoryId(null)}
        />
      )}

      {editingProject && (
        <ProjectEditModal
          project={editingProject}
          supplierOptions={supplierBindOptions}
          lang={lang}
          onSave={handleSaveProject}
          onClose={() => setEditingProjectId(null)}
        />
      )}

      {tariffModalState && tariffModalProduct && (
        <TariffEditModal
          productTitle={tariffModalProduct.title}
          tariff={tariffModalState.tariff}
          lang={lang}
          onSave={(saved) => handleSaveTariff(tariffModalState.productId, saved)}
          onOpenXenforoSettings={(draftTariff) => {
            handleSaveTariff(tariffModalState.productId, draftTariff);
            setXenforoModalState({
              productId: tariffModalState.productId,
              tariff: draftTariff,
            });
          }}
          onClose={() => setTariffModalState(null)}
        />
      )}

      {xenforoModalState && (
        <XenforoDeliveryModal
          tariff={xenforoModalState.tariff}
          lang={lang}
          onSave={(settings) =>
            handleSaveXenforoSettings(
              xenforoModalState.productId,
              xenforoModalState.tariff.id,
              settings
            )
          }
          onClose={() => setXenforoModalState(null)}
        />
      )}
    </div>
  );
};
