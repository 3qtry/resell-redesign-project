export type AdminLang = 'ru' | 'en';

export type AdminSectionId =
  | 'overview'
  | 'sales'
  | 'orders'
  | 'subscriptions'
  | 'catalog'
  | 'keys'
  | 'providers'
  | 'payments'
  | 'withdrawals'
  | 'settlements'
  | 'promocodes'
  | 'clients'
  | 'content'
  | 'reviews'
  | 'support'
  | 'profile';

export interface AdminNavItem {
  id: Exclude<AdminSectionId, 'profile'>;
  labelRu: string;
  labelEn: string;
  implemented?: boolean;
}

export interface LowStockItem {
  id: string;
  productName: string;
  tariffLabel: string;
  remaining: number;
  project: string;
}

export type AdminOrderStatus = 'completed' | 'cancelled' | 'pending';

export interface AdminOrderRow {
  id: string;
  orderCode: string;
  productName: string;
  tariffLabel: string;
  amountRub: number;
  status: AdminOrderStatus;
  customerEmail: string;
  gateway: string;
  createdAt: string;
  deliveryType: 'KEY_POOL' | 'API_AUTO';
  licenseKey?: string;
}

export interface AdminProfileData {
  login: string;
  email: string;
  roleRu: string;
  roleEn: string;
  balanceRub: number;
  categories: string[];
  projects: string[];
}

export type AdminTicketStatus = 'needs_reply' | 'answered' | 'closed';

export interface AdminTicketMessage {
  id: string;
  sender: 'client' | 'admin';
  author: string;
  timestamp: string;
  text: string;
}

export interface AdminSupportTicket {
  id: string;
  code: string;
  updatedAt: string;
  clientName: string;
  clientEmail: string;
  subject: string;
  orderCode: string | null;
  status: AdminTicketStatus;
  messages: AdminTicketMessage[];
}

export interface AdminReviewItem {
  id: string;
  createdAt: string;
  productName: string;
  buyerName: string;
  rating: number;
  comment: string;
  storeReply: string | null;
  status: 'published' | 'hidden';
}

export interface AdminArticleItem {
  id: string;
  title: string;
  slug: string;
  coverUrl: string;
  htmlContent: string;
  createdAt: string;
  published: boolean;
}

export interface AdminInfoPageItem {
  id: string;
  title: string;
  path: string;
  updatedAt: string;
  htmlContent: string;
}

export interface AdminPromocodeItem {
  id: string;
  code: string;
  discountType: 'percent' | 'fixed';
  discountValue: number;
  usedCount: number;
  maxUses: number | null;
  active: boolean;
  createdAt: string;
}

export type WithdrawalMethod =
  | 'sbp'
  | 'ru_card'
  | 'usdt'
  | 'ltc'
  | 'yoomoney';

export type WithdrawalStatus = 'pending' | 'paid' | 'rejected';

export interface AdminWithdrawalRequest {
  id: string;
  code: string;
  amountRub: number;
  method: WithdrawalMethod;
  requisites: string;
  note: string;
  status: WithdrawalStatus;
  createdAt: string;
}

export type AdminClientRole = 'client' | 'admin' | 'owner';

export interface AdminClientRow {
  id: string;
  username: string;
  email: string | null;
  telegramId: string | null;
  role: AdminClientRole;
  balanceRub: number;
  discountPct: number;
  ordersCount: number;
  registeredAt: string;
  blocked: boolean;
}

export interface AdminPaymentGateway {
  id: string;
  name: string;
  code: string;
  methodsShort: string;
  description: string;
  enabled: boolean;
  keysConfigured: boolean;
  missingEnvKeys?: string[];
  feePercent: number;
  maxAmountRub: number | null;
  webhookUrl: string;
  supportsTestMode?: boolean;
  testMode?: boolean;
}

export interface AdminKeyPoolTariff {
  id: string;
  productName: string;
  tariffLabel: string;
  priceRub: number;
  available: number;
  reserved: number;
  issued: number;
}

export interface AdminKeyLicenseRow {
  id: string;
  productName: string;
  tariffLabel: string;
  status: 'in_stock' | 'issued';
  keyMasked: string;
  issuedAt: string | null;
}

export type AdminSubscriptionStatus = 'active' | 'expired' | 'revoked';

export interface AdminSubscriptionRow {
  id: string;
  forumUsername: string;
  forumUserId: number;
  clientHandle: string;
  productName: string;
  tariffLabel: string;
  orderCode: string;
  orderDate: string;
  status: AdminSubscriptionStatus;
  expiresAt: string;
  remainingDays: number | null;
  forumName: string;
  secondaryGroups: string;
}

export type AdminFullOrderStatus =
  | 'completed'
  | 'cancelled'
  | 'awaiting_payment'
  | 'paid'
  | 'delivery_error'
  | 'refunded';

export interface AdminFullOrderRow {
  id: string;
  orderCode: string;
  createdAt: string;
  buyerId: string;
  buyerHandle: string;
  productTitle: string;
  forumNick?: string;
  subscriptionUntil?: string;
  amountRub: number;
  status: AdminFullOrderStatus;
  deliveryText: string | null;
  deliveryIsLog?: boolean;
}

export interface AdminSalesCategoryRow {
  slug: string;
  name: string;
  revenueRub: number;
  sharePct: number;
  ordersCount: number;
  unitsSold: number;
  netProfitRub: number;
}

export type AdminProviderIntegration = 'xenforo' | 'manual';
export type AdminProviderCurrency = 'EUR' | 'RUB' | 'USD';

export interface AdminProviderRow {
  id: string;
  name: string;
  enabled: boolean;
  integration: AdminProviderIntegration;
  forumUrl: string | null;
  defaultGroups: string | null;
  groupLabels: string;
  currency: AdminProviderCurrency;
  linkedProjects: string[];
  insecureSsl?: boolean;
  apiKey?: string;
  botUserId?: string;
}

export interface AdminProjectBindingRow {
  id: string;
  projectName: string;
  providerName: string | null;
  providerType: 'XENFORO' | 'MANUAL' | null;
  productsCount: number;
}

export interface AdminSettlementSupplier {
  id: string;
  name: string;
  type: 'XENFORO' | 'MANUAL';
  debtAmount: number;
  currency: 'EUR' | 'RUB';
}

export interface AdminSettlementHistoryRow {
  id: string;
  date: string;
  supplierName: string;
  writtenOffAmount: number;
  currency: 'EUR' | 'RUB';
  sentLtc: number;
  rateEurLtc: number;
  txid: string;
  comment?: string;
}

export type AdminSoftwareStatus =
  | 'undetected'
  | 'updating'
  | 'testing'
  | 'detected';

export type AdminDeliveryEngine = 'key_pool' | 'xenforo_api' | 'manual';

export interface AdminXenforoTariffSettings {
  groupId: string;
  customTitle: string;
  sendAlert: boolean;
  alertText: string;
  alertLink: string;
  alertLinkTitle: string;
  sendPm: boolean;
  pmSubject: string;
  pmSenderId: string;
  pmBody: string;
}

export interface AdminCatalogTariff {
  id: string;
  name: string;
  durationDays: number;
  engine: AdminDeliveryEngine;
  xenforoGroupId?: string;
  xenforoSettings?: AdminXenforoTariffSettings;
  costValue: number;
  costCurrencyLabel: string;
  salePriceRub: number;
  marginRub: number;
  inSale: boolean;
}

export interface AdminCatalogProduct {
  id: string;
  title: string;
  slug: string;
  category: string;
  project: string;
  status: AdminSoftwareStatus;
  active: boolean;
  sortOrder: number;
  coverUrl: string;
  descriptionHtml: string;
  activationInstruction: string;
  tariffs: AdminCatalogTariff[];
}

export interface AdminCatalogCategory {
  id: string;
  name: string;
  slug: string;
  sortOrder: number;
  productsCount: number;
}

export interface AdminCatalogProject {
  id: string;
  name: string;
  slug: string;
  supplierName: string | null;
  supplierType: 'XENFORO' | 'MANUAL' | null;
  logoUrl: string;
  description: string;
  sortOrder: number;
  productsCount: number;
}
