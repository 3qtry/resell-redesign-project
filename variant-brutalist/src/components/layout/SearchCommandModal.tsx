import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowUpRight, Search, X } from 'lucide-react';
import { CATEGORIES, PRODUCTS } from '../../data/storeData';
import { useDeck } from '../../context/DeckContext';
import { DeliveryBadge, StatusLedBadge } from '../ui/DeliveryBadge';

export const SearchCommandModal: React.FC = () => {
  const { isSearchOpen, closeSearch } = useDeck();
  const navigate = useNavigate();
  const inputRef = useRef<HTMLInputElement | null>(null);

  const [query, setQuery] = useState<string>('');
  const [selectedIndex, setSelectedIndex] = useState<number>(0);

  useEffect(() => {
    if (isSearchOpen) {
      setQuery('');
      setSelectedIndex(0);
      window.setTimeout(() => inputRef.current?.focus(), 30);
    }
  }, [isSearchOpen]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return PRODUCTS.slice(0, 7);
    return PRODUCTS.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.projectName.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
    );
  }, [query]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  if (!isSearchOpen) return null;

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (results.length > 0 ? (prev + 1) % results.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) =>
        results.length > 0 ? (prev - 1 + results.length) % results.length : 0
      );
    } else if (e.key === 'Enter' && results[selectedIndex]) {
      e.preventDefault();
      const target = results[selectedIndex];
      closeSearch();
      navigate(`/product/${target.slug}`);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Поиск по базе слотов"
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/80 backdrop-blur-sm p-4 pt-16 sm:pt-24"
      onClick={closeSearch}
    >
      <div
        className="w-full max-w-2xl border border-[#D44B1E] bg-[#090A0D] shadow-[0_30px_70px_rgba(0,0,0,0.95)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Title Strip */}
        <div className="flex items-center justify-between px-4 py-2.5 border-b border-[#202530] bg-[#0D0F14] text-gray-200 font-tech-mono text-xs font-bold uppercase tracking-wider">
          <span>Поиск по каталогу</span>
          <button
            type="button"
            onClick={closeSearch}
            aria-label="Закрыть поиск"
            className="p-0.5 text-gray-400 hover:text-white transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Input Row */}
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-[#222733] bg-[#0D0F14]">
          <Search className="h-5 w-5 text-[#D44B1E] shrink-0" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="ВВЕДИТЕ НАЗВАНИЕ СОФТА, ИГРЫ ИЛИ БРЕНДА..."
            className="w-full bg-transparent font-tech-mono text-sm text-white placeholder-gray-600 focus:outline-none"
          />
          <kbd className="border border-[#2B3242] px-2 py-0.5 font-tech-mono text-[10px] text-gray-400">
            ESC
          </kbd>
        </div>

        {/* Category Jump Strip */}
        <div className="flex flex-wrap items-center gap-1.5 px-4 py-2 border-b border-[#222733] bg-[#090A0D]">
          <span className="font-tech-mono text-[10px] uppercase text-gray-500 mr-1">TAGS:</span>
          {CATEGORIES.slice(1, 7).map((cat) => (
            <button
              key={cat.slug}
              type="button"
              onClick={() => {
                closeSearch();
                navigate(`/catalog?category=${cat.slug}`);
              }}
              className="border border-[#222733] hover:border-[#D44B1E] hover:bg-[#D44B1E] hover:text-black px-2 py-0.5 font-tech-mono text-[10px] uppercase text-gray-300 transition-colors cursor-pointer"
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Results Ledger */}
        <div className="max-h-[360px] overflow-y-auto divide-y divide-[#1A1E28]">
          {results.length === 0 ? (
            <div className="py-12 text-center font-tech-mono">
              <div className="text-lg text-[#D44B1E] font-bold mb-1">[0 MATCHES_FOUND]</div>
              <div className="text-xs text-gray-500">ПОПРОБУЙТЕ ЗАПРОС: CS2, STARLINE, YUKICFG</div>
            </div>
          ) : (
            results.map((item, idx) => {
              const active = idx === selectedIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  onMouseEnter={() => setSelectedIndex(idx)}
                  onClick={() => {
                    closeSearch();
                    navigate(`/product/${item.slug}`);
                  }}
                  className={`w-full px-4 py-3 text-left flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                    active ? 'bg-[#171C28] border-l-2 border-l-[#D44B1E]' : 'hover:bg-[#11141C]'
                  }`}
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-tech-mono text-[10px] uppercase text-[#D44B1E]">
                        [{item.projectName}]
                      </span>
                      <span className="font-brutal text-sm font-bold text-white truncate">
                        {item.title}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <StatusLedBadge status={item.status} />
                      <DeliveryBadge method={item.deliveryMethod} />
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0 font-tech-mono">
                    <span className="text-sm font-bold text-white">{item.startingPriceRub} ₽</span>
                    <ArrowUpRight className="h-4 w-4 text-[#D44B1E]" />
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
