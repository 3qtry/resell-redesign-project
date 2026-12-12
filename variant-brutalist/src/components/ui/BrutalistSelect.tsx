import React, { useEffect, useId, useRef, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';

export interface BrutalistSelectOption<T extends string = string> {
  value: T;
  label: string;
  meta?: string;
}

interface BrutalistSelectProps<T extends string = string> {
  ariaLabel: string;
  value: T;
  options: Array<BrutalistSelectOption<T>>;
  onChange: (nextValue: T) => void;
  prefixTag?: string;
  size?: 'default' | 'compact';
}

/**
 * Sharp 0px-radius Cyber-Brutalist custom dropdown menu in dark theme.
 */
export function BrutalistSelect<T extends string = string>({
  ariaLabel,
  value,
  options,
  onChange,
  prefixTag,
  size = 'default',
}: BrutalistSelectProps<T>): React.ReactElement {
  const isCompact = size === 'compact';
  const listboxId = useId();
  const rootRef = useRef<HTMLDivElement | null>(null);

  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [focusedIndex, setFocusedIndex] = useState<number>(0);

  const selectedOption = options.find((o) => o.value === value) ?? options[0];

  useEffect(() => {
    if (!isOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', onPointerDown);
    return () => document.removeEventListener('mousedown', onPointerDown);
  }, [isOpen]);

  const toggleOpen = () => {
    setIsOpen((prev) => {
      const next = !prev;
      if (next) {
        const idx = options.findIndex((o) => o.value === value);
        setFocusedIndex(idx >= 0 ? idx : 0);
      }
      return next;
    });
  };

  const selectOption = (val: T) => {
    onChange(val);
    setIsOpen(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!isOpen) {
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown') {
        e.preventDefault();
        toggleOpen();
      }
      return;
    }
    if (e.key === 'Escape') {
      e.preventDefault();
      setIsOpen(false);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setFocusedIndex((i) => (i + 1) % options.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setFocusedIndex((i) => (i - 1 + options.length) % options.length);
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      const item = options[focusedIndex];
      if (item) selectOption(item.value);
    }
  };

  return (
    <div ref={rootRef} className="relative h-full w-full" onKeyDown={handleKeyDown}>
      <button
        type="button"
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-controls={listboxId}
        onClick={toggleOpen}
        className={`w-full h-full ${
          isCompact ? 'min-h-[28px] px-2.5 py-1' : 'min-h-[46px] px-3.5 py-2.5'
        } text-left flex items-center justify-between gap-2 transition-colors cursor-pointer ${
          isOpen
            ? 'bg-surface-hover text-white ring-1 ring-inset ring-accent'
            : 'bg-surface-subtle text-gray-200 hover:bg-surface-hover'
        }`}
      >
        <span className="flex items-center gap-2 min-w-0 truncate">
          {prefixTag && (
            <span className="font-tech-mono text-[10px] uppercase tracking-widest text-accent-text shrink-0">
              {prefixTag}
            </span>
          )}
          <span
            className={`font-tech-mono ${
              isCompact ? 'text-[10px] sm:text-[11px]' : 'text-xs'
            } uppercase tracking-wider truncate`}
          >
            {selectedOption?.label}
          </span>
        </span>

        <span className="flex items-center gap-2 shrink-0">
          {selectedOption?.meta && (
            <span className="border border-line-strong bg-surface-base px-1.5 py-0.5 font-tech-mono text-[10px] text-[#26A669]">
              {selectedOption.meta}
            </span>
          )}
          <ChevronDown
            className={`${isCompact ? 'h-3.5 w-3.5' : 'h-4 w-4'} transition-transform duration-150 ${
              isOpen ? 'rotate-180 text-accent-text' : 'text-gray-500'
            }`}
          />
        </span>
      </button>

      {isOpen && (
        <div
          id={listboxId}
          role="listbox"
          aria-label={ariaLabel}
          className="absolute left-0 right-0 top-full z-50 border border-accent bg-surface-solid shadow-[0_24px_48px_rgba(0,0,0,0.95)]"
        >
          <div className="max-h-80 overflow-y-auto divide-y divide-line">
            {options.map((opt, idx) => {
              const selected = opt.value === value;
              const focused = idx === focusedIndex;

              return (
                <button
                  key={opt.value}
                  type="button"
                  role="option"
                  aria-selected={selected}
                  onMouseEnter={() => setFocusedIndex(idx)}
                  onClick={() => selectOption(opt.value)}
                  className={`w-full ${
                    isCompact ? 'px-2.5 py-1.5 text-[11px]' : 'px-3.5 py-2.5 text-xs'
                  } text-left font-tech-mono uppercase tracking-wider flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                    selected
                      ? 'bg-accent text-black font-bold'
                      : focused
                        ? 'bg-surface-hover text-white'
                        : 'text-gray-300 hover:bg-surface-hover'
                  }`}
                >
                  <span className="truncate">{opt.label}</span>
                  <span className="flex items-center gap-2 shrink-0">
                    {opt.meta && (
                      <span
                        className={`px-1.5 py-0.5 text-[10px] ${
                          selected
                            ? 'bg-black/20 text-black font-bold'
                            : 'bg-surface-base text-gray-400 border border-line'
                        }`}
                      >
                        {opt.meta}
                      </span>
                    )}
                    {selected && <Check className="h-3.5 w-3.5 stroke-[2.5]" />}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
