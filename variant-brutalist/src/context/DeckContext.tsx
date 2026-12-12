import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type {
  MascotMood,
  Product,
  PurchasedLicense,
  SupportTicket,
  UserOrder,
} from '../types/catalog';
import { DEMO_LICENSES, DEMO_ORDERS, INITIAL_TICKETS } from '../data/storeData';

export interface DemoUser {
  username: string;
  email: string;
  emailVerified: boolean;
  telegramHandle: string | null;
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
  loginDemoUser: (customName?: string, viaTelegram?: boolean) => void;
  logoutUser: () => void;
  topUpBalance: (amountRub: number, gatewayLabel: string) => void;
  updateUserEmail: (newEmail: string) => void;
  toggleTelegramLink: (handle?: string) => void;
  licenses: PurchasedLicense[];
  orders: UserOrder[];
  addPurchasedLicense: (license: PurchasedLicense) => void;
  tickets: SupportTicket[];
  createTicket: (payload: {
    subject: string;
    category: SupportTicket['category'];
    message: string;
    orderRef?: string;
  }) => SupportTicket;
  replyToTicket: (ticketId: string, text: string) => void;
}

const DeckContext = createContext<DeckContextValue | null>(null);

const DEFAULT_DEMO_USER: DemoUser = {
  username: 'fayzer_operator',
  email: 'fayzer_operator@resell.ltd',
  emailVerified: true,
  telegramHandle: null,
  balanceRub: 1450,
};

function normalizeStoredUser(raw: unknown): DemoUser | null {
  if (!raw || typeof raw !== 'object') return null;
  const candidate = raw as Partial<DemoUser>;
  const username =
    typeof candidate.username === 'string' && candidate.username.trim()
      ? candidate.username.trim()
      : DEFAULT_DEMO_USER.username;
  const email =
    typeof candidate.email === 'string' && candidate.email.trim()
      ? candidate.email.trim()
      : username.includes('@')
        ? username
        : `${username}@resell.ltd`;
  return {
    username,
    email,
    emailVerified:
      typeof candidate.emailVerified === 'boolean' ? candidate.emailVerified : true,
    telegramHandle:
      typeof candidate.telegramHandle === 'string' && candidate.telegramHandle.trim()
        ? candidate.telegramHandle.trim()
        : null,
    balanceRub:
      typeof candidate.balanceRub === 'number' && Number.isFinite(candidate.balanceRub)
        ? candidate.balanceRub
        : DEFAULT_DEMO_USER.balanceRub,
  };
}

function formatNowDate(): string {
  const now = new Date();
  const dd = String(now.getDate()).padStart(2, '0');
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const yyyy = now.getFullYear();
  const hh = String(now.getHours()).padStart(2, '0');
  const min = String(now.getMinutes()).padStart(2, '0');
  return `${dd}.${mm}.${yyyy} · ${hh}:${min}`;
}

export const DeckProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [mascotMood, setMascotMood] = useState<MascotMood>('idle');
  const [isSearchOpen, setIsSearchOpen] = useState<boolean>(false);
  const [quickBuyProduct, setQuickBuyProduct] = useState<Product | null>(null);

  const [user, setUser] = useState<DemoUser | null>(() => {
    try {
      const raw = sessionStorage.getItem('fayzer_brutal_user');
      return raw ? normalizeStoredUser(JSON.parse(raw)) : null;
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

  const [orders, setOrders] = useState<UserOrder[]>(() => {
    try {
      const raw = sessionStorage.getItem('fayzer_brutal_orders');
      return raw ? (JSON.parse(raw) as UserOrder[]) : DEMO_ORDERS;
    } catch {
      return DEMO_ORDERS;
    }
  });

  const [tickets, setTickets] = useState<SupportTicket[]>(() => {
    try {
      const raw = sessionStorage.getItem('fayzer_brutal_tickets');
      return raw ? (JSON.parse(raw) as SupportTicket[]) : INITIAL_TICKETS;
    } catch {
      return INITIAL_TICKETS;
    }
  });

  const persistUser = useCallback((nextUser: DemoUser | null) => {
    try {
      if (nextUser) {
        sessionStorage.setItem('fayzer_brutal_user', JSON.stringify(nextUser));
      } else {
        sessionStorage.removeItem('fayzer_brutal_user');
      }
    } catch {
      // Ignore storage restrictions
    }
  }, []);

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

  const loginDemoUser = useCallback(
    (customName?: string, viaTelegram = false) => {
      const cleaned = customName?.trim() || DEFAULT_DEMO_USER.username;
      const isEmail = cleaned.includes('@');
      const nextUser: DemoUser = {
        ...DEFAULT_DEMO_USER,
        username: isEmail ? cleaned.split('@')[0] : cleaned,
        email: isEmail ? cleaned : `${cleaned}@resell.ltd`,
        telegramHandle: viaTelegram ? '@cyber_buyer' : DEFAULT_DEMO_USER.telegramHandle,
      };
      setUser(nextUser);
      persistUser(nextUser);
      setMascotMood('happy');
    },
    [persistUser]
  );

  const logoutUser = useCallback(() => {
    setUser(null);
    persistUser(null);
    setMascotMood('idle');
  }, [persistUser]);

  const topUpBalance = useCallback(
    (amountRub: number, gatewayLabel: string) => {
      const cleanAmount = Math.max(1, Math.round(amountRub));
      setUser((prev) => {
        if (!prev) return prev;
        const nextUser: DemoUser = {
          ...prev,
          balanceRub: prev.balanceRub + cleanAmount,
        };
        persistUser(nextUser);
        return nextUser;
      });

      const orderItem: UserOrder = {
        id: `ord-${Date.now()}`,
        orderNumber: `TOP-${Math.floor(10000 + Math.random() * 89999)}`,
        title: 'Пополнение баланса',
        subtitle: gatewayLabel,
        date: formatNowDate(),
        amountRub: cleanAmount,
        status: 'paid',
        kind: 'topup',
      };

      setOrders((prev) => {
        const updated = [orderItem, ...prev];
        try {
          sessionStorage.setItem('fayzer_brutal_orders', JSON.stringify(updated));
        } catch {
          // Ignore storage restrictions
        }
        return updated;
      });

      setMascotMood('money');
    },
    [persistUser]
  );

  const updateUserEmail = useCallback(
    (newEmail: string) => {
      const cleaned = newEmail.trim();
      if (!cleaned) return;
      setUser((prev) => {
        if (!prev) return prev;
        const nextUser: DemoUser = {
          ...prev,
          email: cleaned,
          emailVerified: true,
        };
        persistUser(nextUser);
        return nextUser;
      });
    },
    [persistUser]
  );

  const toggleTelegramLink = useCallback(
    (handle = '@cyber_buyer') => {
      setUser((prev) => {
        if (!prev) return prev;
        const nextUser: DemoUser = {
          ...prev,
          telegramHandle: prev.telegramHandle ? null : handle,
        };
        persistUser(nextUser);
        return nextUser;
      });
    },
    [persistUser]
  );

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

    const nextOrder: UserOrder = {
      id: `ord-${Date.now()}`,
      orderNumber: license.orderNumber,
      title: license.productTitle,
      subtitle: `${license.tariffLabel} · ${license.projectName}`,
      date: formatNowDate(),
      amountRub: license.priceRub ?? 0,
      status: 'issued',
      kind: 'purchase',
      productSlug: license.productSlug,
    };

    setOrders((prev) => {
      const updated = [nextOrder, ...prev];
      try {
        sessionStorage.setItem('fayzer_brutal_orders', JSON.stringify(updated));
      } catch {
        // Ignore storage restrictions
      }
      return updated;
    });
  }, []);

  const createTicket = useCallback(
    (payload: {
      subject: string;
      category: SupportTicket['category'];
      message: string;
      orderRef?: string;
    }): SupportTicket => {
      const author = user?.username ?? 'fayzer_operator';
      const item: SupportTicket = {
        id: `TCK-${Math.floor(4200 + Math.random() * 5000)}`,
        subject: payload.subject.trim(),
        category: payload.category,
        status: 'open',
        updatedAt: 'Сейчас',
        orderRef: payload.orderRef?.trim() || undefined,
        messages: [
          {
            id: `m-${Date.now()}`,
            sender: 'user',
            authorName: author,
            timestamp: 'Сейчас',
            text: payload.message.trim() || payload.subject.trim(),
          },
        ],
      };

      setTickets((prev) => {
        const updated = [item, ...prev];
        try {
          sessionStorage.setItem('fayzer_brutal_tickets', JSON.stringify(updated));
        } catch {
          // Ignore storage restrictions
        }
        return updated;
      });

      return item;
    },
    [user]
  );

  const replyToTicket = useCallback(
    (ticketId: string, text: string) => {
      const trimmed = text.trim();
      if (!trimmed) return;
      const author = user?.username ?? 'fayzer_operator';

      setTickets((prev) => {
        const updated = prev.map((t) =>
          t.id === ticketId
            ? {
                ...t,
                updatedAt: 'Сейчас',
                messages: [
                  ...t.messages,
                  {
                    id: `m-${Date.now()}`,
                    sender: 'user' as const,
                    authorName: author,
                    timestamp: 'Сейчас',
                    text: trimmed,
                  },
                ],
              }
            : t
        );
        try {
          sessionStorage.setItem('fayzer_brutal_tickets', JSON.stringify(updated));
        } catch {
          // Ignore storage restrictions
        }
        return updated;
      });
    },
    [user]
  );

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
      topUpBalance,
      updateUserEmail,
      toggleTelegramLink,
      licenses,
      orders,
      addPurchasedLicense,
      tickets,
      createTicket,
      replyToTicket,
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
      topUpBalance,
      updateUserEmail,
      toggleTelegramLink,
      licenses,
      orders,
      addPurchasedLicense,
      tickets,
      createTicket,
      replyToTicket,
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
