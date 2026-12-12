/**
 * Core domain types for Fayzer Resell (resell.ltd) — Variant A.
 */

export type DeliveryMethod = 'key' | 'api' | 'manual';

export type ProductStatus = 'undetected' | 'restocking' | 'updating';

export type CategorySlug =
  | 'all'
  | 'cs2'
  | 'rust'
  | 'spoofer'
  | 'overwatch-2'
  | 'wardogs'
  | 'yuki-cfg'
  | 'elysiumcheats';

export type MascotMood =
  | 'idle'
  | 'happy'
  | 'search'
  | 'sleep'
  | 'money'
  | 'love'
  | 'api'
  | 'alert';

export interface CategoryOption {
  slug: CategorySlug;
  label: string;
  keyBind: string;
}

export interface ProductTariff {
  id: string;
  label: string;
  days: number;
  priceRub: number;
  inStock: boolean;
  badge?: string;
}

export interface ProductSpec {
  os: string;
  cpu: string;
  deliverySpeed: string;
  spoofer: string;
}

export interface ProductFeature {
  title: string;
  description: string;
}

export interface Product {
  id: string;
  slug: string;
  title: string;
  /** Optional partner-supplied cover banner URL (16:9 / 16:10). */
  coverImage?: string;
  shortSubtitle: string;
  projectSlug: string;
  projectName: string;
  category: Exclude<CategorySlug, 'all'>;
  deliveryMethod: DeliveryMethod;
  status: ProductStatus;
  featuredRank?: number;
  isFlagship?: boolean;
  startingPriceRub: number;
  rating: number;
  reviewsCount: number;
  specs: ProductSpec;
  description: string;
  highlights: string[];
  features: ProductFeature[];
  activationSteps: string[];
  developerNote: string;
  tariffs: ProductTariff[];
  restockTelegramId?: string;
}

export interface PartnerProject {
  slug: string;
  name: string;
  code: string;
  tagline: string;
  description: string;
  features: string[];
  accentHex: string;
  deliverySummary: string;
}

export interface NewsPost {
  slug: string;
  title: string;
  date: string;
  tag: string;
  excerpt: string;
  paragraphs: string[];
}

export interface LegalSection {
  heading: string;
  paragraphs: string[];
}

export interface LegalPageData {
  slug: 'faq' | 'delivery' | 'tos' | 'privacy' | 'returns';
  title: string;
  subtitle: string;
  updatedAt: string;
  sections: LegalSection[];
}

export interface PurchasedLicense {
  id: string;
  orderNumber: string;
  productSlug: string;
  productTitle: string;
  projectName: string;
  tariffLabel: string;
  deliveryMethod: DeliveryMethod;
  licenseValue: string;
  purchasedAt: string;
  expiresAt: string;
  isActive: boolean;
  priceRub?: number;
}

export interface UserOrder {
  id: string;
  orderNumber: string;
  title: string;
  subtitle: string;
  date: string;
  amountRub: number;
  status: 'paid' | 'issued' | 'pending';
  kind: 'purchase' | 'topup';
  productSlug?: string;
}

export interface SupportTicketMessage {
  id: string;
  sender: 'user' | 'operator';
  authorName: string;
  timestamp: string;
  text: string;
}

export interface SupportTicket {
  id: string;
  subject: string;
  category: 'payment' | 'key' | 'hwid' | 'api';
  status: 'open' | 'answered' | 'closed';
  updatedAt: string;
  orderRef?: string;
  messages: SupportTicketMessage[];
}
