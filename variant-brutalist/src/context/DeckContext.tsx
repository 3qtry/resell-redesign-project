import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { MascotMood, Product, PurchasedLicense } from '../types/catalog';
import { DEMO_LICENSES } from '../data/storeData';

export interface DemoUser {
  username: string;
  telegramHandle: string;
  balanceRub: number;
}

interface DeckContextValue {
  mascotMood: MascotMood;
  setMascotMood: (mood: MascotMood) => void;
  isSearchOpen: boolean;
  openSearch: () => void;
  closeSearch: () => void;
  quickBuyProduct: Product | null;
  openQuickBuy: (product: Product) => void;
  closeQuickBuy: () => void;
  user: DemoUser | null;
  loginDemoUser: (customName?: string) => void;
  logoutUser: () => void;
  licenses: PurchasedLicense[];
  addPurchasedLicense: (license: PurchasedLicense) => void;
}

const DeckContext = createContext<DeckContextValue | null>(null);

const DEFAULT_DEMO_USER: DemoUser = {
  username: 'fayzer_operator',
  telegramHandle: '@cyber_buyer',
  balanceRub: 1450,
};

export const DeckProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [mascotMood, setMascotMood] = useState<MascotMood>('idle');
  const [isSearchOpen, setIsSearchOpen] = useState<boolean>(false);
  const [quickBuyProduct, setQuickBuyProduct] = useState<Product | null>(null);

  const [user, setUser] = useState<DemoUser | null>(() => {
    try {
      const raw = sessionStorage.getItem('fayzer_brutal_user');
      return raw ? (JSON.parse(raw) as DemoUser) : null;
    } catch {
      return null;
    }
  });

  const [licenses, setLicenses] = useState<PurchasedLicense[]>(() => {
    try {
      const raw = sessionStorage.getItem('fayzer_brutal_licenses');
      return raw ? (JSON.parse(raw) as PurchasedLicense[]) : DEMO_LICENSES;
    } catch {
      return DEMO_LICENSES;
    }
  });

  const openSearch = useCallback(() => {
    setMascotMood('search');
    setIsSearchOpen(true);
  }, []);

  const closeSearch = useCallback(() => {
    setIsSearchOpen(false);
    setMascotMood('idle');
  }, []);

  const openQuickBuy = useCallback((product: Product) => {
    setMascotMood(product.status === 'undetected' ? 'money' : 'sleep');
    setQuickBuyProduct(product);
  }, []);

  const closeQuickBuy = useCallback(() => {
    setQuickBuyProduct(null);
    setMascotMood('idle');
  }, []);

  const loginDemoUser = useCallback((customName?: string) => {
    const nextUser: DemoUser = {
      ...DEFAULT_DEMO_USER,
      username: customName?.trim() ? customName.trim() : DEFAULT_DEMO_USER.username,
    };
    setUser(nextUser);
    try {
      sessionStorage.setItem('fayzer_brutal_user', JSON.stringify(nextUser));
    } catch {
      // Ignore storage restrictions
    }
    setMascotMood('happy');
  }, []);

  const logoutUser = useCallback(() => {
    setUser(null);
    try {
      sessionStorage.removeItem('fayzer_brutal_user');
    } catch {
      // Ignore storage restrictions
    }
    setMascotMood('idle');
  }, []);

  const addPurchasedLicense = useCallback((license: PurchasedLicense) => {
    setLicenses((prev) => {
      const updated = [license, ...prev];
      try {
        sessionStorage.setItem('fayzer_brutal_licenses', JSON.stringify(updated));
      } catch {
        // Ignore storage restrictions
      }
      return updated;
    });
  }, []);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const isInputFocused =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);

      if (event.key === '/' && !isInputFocused && !isSearchOpen) {
        event.preventDefault();
        openSearch();
      } else if (event.key === 'Escape') {
        if (isSearchOpen) {
          event.preventDefault();
          closeSearch();
        } else if (quickBuyProduct) {
          event.preventDefault();
          closeQuickBuy();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isSearchOpen, quickBuyProduct, openSearch, closeSearch, closeQuickBuy]);

  const value = useMemo<DeckContextValue>(
    () => ({
      mascotMood,
      setMascotMood,
      isSearchOpen,
      openSearch,
      closeSearch,
      quickBuyProduct,
      openQuickBuy,
      closeQuickBuy,
      user,
      loginDemoUser,
      logoutUser,
      licenses,
      addPurchasedLicense,
    }),
    [
      mascotMood,
      isSearchOpen,
      openSearch,
      closeSearch,
      quickBuyProduct,
      openQuickBuy,
      closeQuickBuy,
      user,
      loginDemoUser,
      logoutUser,
      licenses,
      addPurchasedLicense,
    ]
  );

  return <DeckContext.Provider value={value}>{children}</DeckContext.Provider>;
};

export function useDeck(): DeckContextValue {
  const ctx = useContext(DeckContext);
  if (!ctx) {
    throw new Error('useDeck must be used inside a <DeckProvider>');
  }
  return ctx;
}
