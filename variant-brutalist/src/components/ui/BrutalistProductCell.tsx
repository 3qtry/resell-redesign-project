import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Image as ImageIcon, Zap } from 'lucide-react';
import type { Product } from '../../types/catalog';
import { DeliveryBadge, StatusLedBadge } from './DeliveryBadge';
import { useDeck } from '../../context/DeckContext';

interface BrutalistProductCellProps {
  product: Product;
  slotIndex?: number;
  featuredWide?: boolean;
}

export const BrutalistProductCell: React.FC<BrutalistProductCellProps> = ({
  product,
  featuredWide = false,
}) => {
  const { openQuickBuy, setMascotMood } = useDeck();
  const isAvailable = product.status === 'undetected';

  return (
    <article
      onMouseEnter={() => setMascotMood(isAvailable ? 'money' : 'sleep')}
      onMouseLeave={() => setMascotMood('idle')}
      className={`group relative flex flex-col justify-between border-b border-r border-[#202530] bg-[#0D0F14] hover:bg-[#121620] transition-colors ${
        featuredWide ? 'md:col-span-2 md:flex-row' : ''
      }`}
    >
      {/* 16:9 Partner Cover Slot */}
      <Link
        to={`/product/${product.slug}`}
        className={`relative block overflow-hidden bg-[#08090C] shrink-0 ${
          featuredWide
            ? 'aspect-[16/9] md:aspect-auto md:w-[46%] md:min-h-[240px] border-b md:border-b-0 md:border-r border-[#202530]'
            : 'aspect-[16/9] w-full border-b border-[#202530]'
        }`}
      >
        {product.coverImage ? (
          <img
            src={product.coverImage}
            alt={product.title}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            loading="lazy"
          />
        ) : (
          <div className="h-full w-full brutal-hatch flex flex-col items-center justify-center gap-1.5 select-none">
            <div className="flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center border border-[#242B38] bg-[#0D0F14] text-gray-600 group-hover:border-[#D44B1E]/60 group-hover:text-gray-400 transition-colors">
              <ImageIcon className="h-4 w-4 sm:h-5 sm:w-5" />
            </div>
            <span className="font-tech-mono text-[9px] sm:text-[10px] uppercase tracking-widest text-gray-600">
              {product.projectName}
            </span>
          </div>
        )}

        <div className="absolute inset-x-2.5 top-2.5 sm:inset-x-3 sm:top-3 z-10 flex items-center justify-between gap-2">
          <StatusLedBadge status={product.status} overMedia />
          <DeliveryBadge method={product.deliveryMethod} overMedia />
        </div>

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-[#0D0F14] via-[#0D0F14]/50 to-transparent"
        />
      </Link>

      {/* Focused Product Information & Price Panel */}
      <div className="flex flex-1 flex-col justify-between p-4 sm:p-5 bg-[#0D0F14] group-hover:bg-[#121620] transition-colors">
        <div>
          <div className="mb-1 font-tech-mono text-[10px] uppercase tracking-wider text-gray-400">
            {product.projectName}
          </div>

          <Link
            to={`/product/${product.slug}`}
            className="block group/title mb-1.5"
          >
            <h3 className="heading-card font-extrabold uppercase text-white group-hover/title:text-[#E05A2D] transition-colors line-clamp-2">
              {product.title}
            </h3>
          </Link>

          <p className="text-xs text-gray-400 line-clamp-2 mb-4 leading-relaxed">
            {product.shortSubtitle}
          </p>
        </div>

        <div className="pt-3 border-t border-[#1C212D] flex items-center justify-between gap-2">
          <div className="font-tech-mono min-w-0">
            <span className="text-[9px] uppercase tracking-wider text-gray-500 block">от</span>
            <span className="text-base sm:text-xl font-bold text-white whitespace-nowrap">
              {product.startingPriceRub.toLocaleString('ru-RU')}{' '}
              <span className="text-[11px] sm:text-xs font-normal text-gray-400">₽</span>
            </span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => openQuickBuy(product)}
              title="Быстрый заказ"
              className="chamfer-dark px-2 sm:px-2.5 py-2 font-tech-mono text-[11px] uppercase"
            >
              <Zap className="h-3.5 w-3.5 text-[#D44B1E]" />
            </button>

            <Link
              to={`/product/${product.slug}`}
              className="chamfer-orange px-3 sm:px-3.5 py-2 font-tech-mono text-[11px] uppercase tracking-wider whitespace-nowrap"
            >
              <span>{isAvailable ? 'Купить' : 'Открыть'}</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
};

/**
 * High-density Index Row (`[ ≡ INDEX ]` mode):
 * Subdued burnt-orange row highlight (`#B84118`) paired with opaque `#090A0D` dark-plated
 * semantic tags so green, ochre, steel-blue, and rust-red badges stay 100% legible on hover.
 */
export const BrutalistProductRow: React.FC<{ product: Product; slotIndex: number }> = ({
  product,
  slotIndex,
}) => {
  const { openQuickBuy } = useDeck();
  const code = String(slotIndex + 1).padStart(2, '0');

  return (
    <div className="group flex flex-col sm:grid sm:grid-cols-12 sm:items-center border-b border-[#202530] bg-[#0D0F14] hover:bg-[#B84118] hover:text-white transition-colors px-4 py-3.5 gap-2.5 sm:gap-3">
      <div className="hidden sm:block sm:col-span-1 font-tech-mono text-xs text-gray-500 group-hover:text-white/90">
        {code}
      </div>

      <div className="sm:col-span-4 min-w-0">
        <Link
          to={`/product/${product.slug}`}
          className="font-brutal text-sm sm:text-base font-extrabold uppercase text-white truncate block"
        >
          {product.title}
        </Link>
        <span className="font-tech-mono text-[10px] uppercase text-gray-400 group-hover:text-white/80">
          {product.projectName} · {product.specs.spoofer}
        </span>
      </div>

      <div className="flex flex-wrap items-center justify-between sm:contents gap-2">
        <div className="flex items-center gap-1.5 sm:col-span-4 sm:grid sm:grid-cols-2 sm:gap-2">
          <div>
            <StatusLedBadge status={product.status} overMedia />
          </div>
          <div>
            <DeliveryBadge method={product.deliveryMethod} overMedia />
          </div>
        </div>

        <div className="sm:col-span-3 flex items-center justify-end gap-2 font-tech-mono shrink-0">
          <span className="text-sm sm:text-base font-bold text-white whitespace-nowrap">
            от {product.startingPriceRub} ₽
          </span>
          <button
            type="button"
            onClick={() => openQuickBuy(product)}
            className="border border-[#2E3646] bg-[#090A0D] text-gray-200 group-hover:border-black group-hover:bg-[#090A0D] group-hover:text-white hover:!bg-white hover:!text-black px-2.5 py-1 text-[11px] font-bold uppercase whitespace-nowrap transition-colors cursor-pointer"
          >
            Купить ↗
          </button>
        </div>
      </div>
    </div>
  );
};
