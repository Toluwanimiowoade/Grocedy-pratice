export interface PublicUser {
  id: string;
  name: string;
  email: string;
  createdAt: string;
}

export interface AuthResponse {
  token: string;
  user: PublicUser;
}

export interface MeResponse {
  user: PublicUser;
  walletBalance: number;
}

export interface Product {
  id: string;
  title: string;
  price: number;
  stock: number;
  createdAt: string;
}

export interface ListProductsResponse {
  items: Product[];
  total: number;
  page: number;
  pageSize: number;
}

export interface CheckoutResponse {
  reference: string;
  totalPrice: number;
  remainingStock: number;
  walletBalance: number;
}

export interface InitiatePaymentResponse {
  reference: string;
  authorizationUrl: string | null;
  mocked: boolean;
  provider: string;
}

export type LedgerType = 'CREDIT' | 'DEBIT';
export type LedgerStatus = 'SUCCESS' | 'FAILED';

export interface Transaction {
  id: string;
  amount: number;
  type: LedgerType;
  status: LedgerStatus;
  reference: string;
  description: string;
  createdAt: string;
}

export interface ListTransactionsResponse {
  items: Transaction[];
  total: number;
  page: number;
  pageSize: number;
}

export interface ApiEnvelope<T> {
  success: true;
  data: T;
}

export interface ApiErrorEnvelope {
  success: false;
  error: { code: string; message: string };
}
