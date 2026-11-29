import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Grid, List, RotateCcw, Search } from 'lucide-react';
import { CATEGORIES, PARTNER_PROJECTS, PRODUCTS } from '../data/storeData';
import type { CategorySlug, DeliveryMethod } from '../types/catalog';
import { BrutalistProductCell, BrutalistProductRow } from '../components/ui/BrutalistProductCell';
import { BrutalistSelect, type BrutalistSelectOption } from '../components/ui/BrutalistSelect';
import { CrtMascot } from '../components/mascot/CrtMascot';

type SortOption = 'popular' | 'price-asc' | 'price-desc' | 'title-asc';

const SORT_OPTIONS: Array<BrutalistSelectOption<SortOption>> = [
  { value: 'popular', label: 'По популярности', meta: 'TOP' },
  { value: 'price-asc', label: 'Сначала дешевле', meta: 'RUB ↑' },
  { value: 'price-desc', label: 'Сначала дороже', meta: 'RUB ↓' },
  { value: 'title-asc', label: 'По названию (А-Я)', meta: 'A–Z' },
];

export const CatalogPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const [viewMode, setViewMode] = useState<'matrix' | 'index'>('matrix');

  const activeCategory = (searchParams.get('category') as CategorySlug | null) ?? 'all';
  const activeProject = searchParams.get('project') ?? 'all';
  const activeDelivery = (searchParams.get('delivery') as DeliveryMethod | 'all' | null) ?? 'all';
  const activeSort = (searchParams.get('sort') as SortOption | null) ?? 'popular';
  const query = searchParams.get('q') ?? '';

  const updateParam = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams);
    if (value === 'all' || value === '') next.delete(key);
    else next.set(key, value);
    setSearchParams(next, { replace: true });
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT')) {
        return;
      }
      const matched = CATEGORIES.find((c) => c.keyBind === e.key);
      if (matched) {
        const next = new URLSearchParams(searchParams);
        if (matched.slug === 'all') next.delete('category');
        else next.set('category', matched.slug);
        setSearchParams(next, { replace: true });
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [searchParams, setSearchParams]);

  const projectOptions = useMemo<Array<BrutalistSelectOption<string>>>(
    () => [
      { value: 'all', label: 'Все проекты', meta: String(PRODUCTS.length) },
      ...PARTNER_PROJECTS.map((proj) => ({
        value: proj.slug,
        label: proj.name,
        meta: String(PRODUCTS.filter((p) => p.projectSlug === proj.slug).length),
      })),
    ],
    []
  );

  const filteredProducts = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = PRODUCTS.filter((item) => {
      if (activeCategory !== 'all' && item.category !== activeCategory) return false;
      if (activeProject !== 'all' && item.projectSlug !== activeProject) return false;
      if (activeDelivery !== 'all' && item.deliveryMethod !== activeDelivery) return false;
      if (
        q &&
        !item.title.toLowerCase().includes(q) &&
        !item.projectName.toLowerCase().includes(q) &&
        !item.shortSubtitle.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (activeSort === 'price-asc') return a.startingPriceRub - b.startingPriceRub;
      if (activeSort === 'price-desc') return b.startingPriceRub - a.startingPriceRub;
      if (activeSort === 'title-asc') return a.title.localeCompare(b.title, 'ru');
      return (a.featuredRank ?? 99) - (b.featuredRank ?? 99);
    });
  }, [activeCategory, activeProject, activeDelivery, activeSort, query]);

  return (
    <div className="w-full">
      {/* =====================================================================
          CLEAN FULL-BLEED FILTER HEADER
          ===================================================================== */}
      <section className="relative z-30 border-b border-[#202530] bg-[#090A0D]">
        <div className="grid grid-cols-1 lg:grid-cols-12 border-b border-[#202530]">
          <div className="lg:col-span-8 p-4 sm:p-8 border-b lg:border-b-0 lg:border-r border-[#202530] space-y-1.5">
            <span className="font-tech-mono text-[11px] uppercase text-[#38B87C] block">
              Найдено товаров: {filteredProducts.length} из {PRODUCTS.length}
            </span>
            <h1 className="heading-page font-extrabold uppercase text-white">
              Каталог подписок и ключей
            </h1>
            <p className="text-xs sm:text-sm text-gray-400 max-w-2xl leading-relaxed">
              Выберите игровую категорию, проект или тип выдачи для быстрого поиска нужной лицензии.
            </p>
          </div>

          {/* Right Mode & Delivery Type Controls */}
          <div className="lg:col-span-4 p-4 sm:p-6 bg-[#0C0E13] flex flex-col justify-between gap-3">
            <div className="flex items-center justify-between gap-2">
              <span className="font-tech-mono text-[10px] uppercase tracking-wider text-gray-500">
                Вид:
              </span>
              <div className="inline-flex border border-[#282F3E] bg-[#090A0D]">
                <button
                  type="button"
                  onClick={() => setViewMode('matrix')}
                  className={`px-2.5 sm:px-3 py-1.5 font-tech-mono text-[10px] sm:text-[11px] uppercase flex items-center gap-1.5 cursor-pointer ${
                    viewMode === 'matrix' ? 'bg-[#D44B1E] text-black font-bold' : 'text-gray-400'
                  }`}
                >
                  <Grid className="h-3.5 w-3.5" />
                  <span>Плитка</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('index')}
                  className={`px-2.5 sm:px-3 py-1.5 font-tech-mono text-[10px] sm:text-[11px] uppercase flex items-center gap-1.5 border-l border-[#282F3E] cursor-pointer ${
                    viewMode === 'index' ? 'bg-[#D44B1E] text-black font-bold' : 'text-gray-400'
                  }`}
                >
                  <List className="h-3.5 w-3.5" />
                  <span>Список</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-4 border border-[#202530] divide-x divide-[#202530]">
              {(
                [
                  { id: 'all', label: 'Все' },
                  { id: 'key', label: 'Ключ' },
                  { id: 'api', label: 'API' },
                  { id: 'manual', label: 'Пакет' },
                ] as const
              ).map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => updateParam('delivery', d.id)}
                  className={`py-2 font-tech-mono text-[10px] sm:text-[11px] uppercase transition-colors cursor-pointer ${
                    activeDelivery === d.id
                      ? 'bg-[#0B1711] text-[#38B87C] font-bold'
                      : 'bg-[#090A0D] text-gray-400 hover:text-white'
                  }`}
                >
                  {d.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Flush Filter Bar: Search Input + Custom Dark Selects */}
        <div className="relative z-40 grid grid-cols-1 md:grid-cols-12 border-b border-[#202530] divide-y md:divide-y-0 md:divide-x divide-[#202530]">
          <div className="md:col-span-5 flex items-center px-3.5 sm:px-4 bg-[#0C0E13] min-h-[46px]">
            <Search className="h-4 w-4 text-gray-400 mr-2.5 shrink-0" />
            <input
              type="search"
              value={query}
              onChange={(e) => updateParam('q', e.target.value)}
              placeholder="Поиск по названию или проекту..."
              className="w-full bg-transparent font-tech-mono text-xs text-white placeholder-gray-500 focus:outline-none"
            />
          </div>

          <div className="md:col-span-4">
            <BrutalistSelect
              ariaLabel="Проект"
              value={activeProject}
              options={projectOptions}
              onChange={(val) => updateParam('project', val)}
            />
          </div>

          <div className="md:col-span-3">
            <BrutalistSelect
              ariaLabel="Сортировка"
              value={activeSort}
              options={SORT_OPTIONS}
              onChange={(val) => updateParam('sort', val)}
            />
          </div>
        </div>

        {/* Category Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 divide-x divide-y lg:divide-y-0 divide-[#202530] bg-[#090A0D]">
          {CATEGORIES.map((cat) => {
            const selected = activeCategory === cat.slug;
            return (
              <button
                key={cat.slug}
                type="button"
                onClick={() => updateParam('category', cat.slug)}
                className={`px-3 py-2.5 font-tech-mono text-[11px] sm:text-xs uppercase tracking-wider flex items-center justify-between gap-1 transition-colors cursor-pointer ${
                  selected
                    ? 'bg-[#D44B1E] text-black font-bold'
                    : 'text-gray-400 hover:bg-[#141822] hover:text-white'
                }`}
              >
                <span className="truncate">{cat.label}</span>
                <span className={`text-[10px] hidden sm:inline ${selected ? 'text-black/70' : 'text-gray-600'}`}>
                  {cat.keyBind}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* =====================================================================
          ZERO-GAP PRODUCT MATRIX OR INDEX TABLE
          ===================================================================== */}
      {filteredProducts.length === 0 ? (
        <section className="py-16 px-6 text-center border-b border-[#222733] space-y-4">
          <CrtMascot size="compact" moodOverride="sleep" statusLine="EMPTY_QUERY_RESULT" />
          <h2 className="font-brutal text-2xl font-extrabold uppercase text-white">
            В ВЫБРАННОМ СЕКТОРЕ СЛОТОВ НЕТ [X_X]
          </h2>
          <button
            type="button"
            onClick={() => setSearchParams({}, { replace: true })}
            className="chamfer-orange px-6 py-3 font-tech-mono text-xs uppercase tracking-widest"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>СБРОСИТЬ ПАРАМЕТРЫ</span>
          </button>
        </section>
      ) : viewMode === 'matrix' ? (
        <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3">
          {filteredProducts.map((product, idx) => (
            <BrutalistProductCell key={product.id} product={product} slotIndex={idx} />
          ))}
        </section>
      ) : (
        <section>
          {filteredProducts.map((product, idx) => (
            <BrutalistProductRow key={product.id} product={product} slotIndex={idx} />
          ))}
        </section>
      )}
    </div>
  );
};
