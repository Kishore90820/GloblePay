/**
 * GlobePay POC — Frontend-safe TypeScript types
 * Derived from actual API responses. Do not change backend to match these.
 */

// --- Envelope ---

export interface SuccessResponse<T> {
  ok: true;
  data: T;
}

export interface ErrorResponse {
  ok: false;
  error: {
    code: ApiErrorCode;
    message: string;
  };
}

export type ApiResponse<T> = SuccessResponse<T> | ErrorResponse;

export type ApiErrorCode =
  | 'VALIDATION_ERROR'
  | 'UNAUTHORIZED'
  | 'FORBIDDEN'
  | 'NOT_FOUND'
  | 'INSUFFICIENT_FUNDS'
  | 'USER_FROZEN'
  | 'IDEMPOTENCY_REPLAY'
  | 'CONFLICT'
  | 'INTERNAL_ERROR';

// --- Auth ---

export interface SignupRequestBody {
  email: string;
  password: string;
  phone?: string;
  display_name?: string;
  country_code?: string; // 2 chars, e.g. US, BR
  primary_currency?: string; // 3 chars, default USD
}

export interface LoginRequestBody {
  email: string;
  password: string;
}

export interface UserSummary {
  id: string;
  email: string;
  display_name: string | null;
  primary_currency: string;
  role: 'USER' | 'ADMIN';
}

export interface AuthData {
  user: UserSummary;
  accessToken: string;
}

export interface MeData {
  id: string;
  email: string;
  phone: string | null;
  display_name: string | null;
  role: 'USER' | 'ADMIN';
  status: 'ACTIVE' | 'FROZEN' | 'CLOSED';
  country_code: string | null;
  primary_currency: string | null;
  created_at: string; // ISO8601
}

export interface WalletSummary {
  id: string;
  currency: string;
  status: 'OPEN' | 'FROZEN' | 'CLOSED';
}

export interface BalanceData {
  currency: string;
  balanceMinor: string; // numeric string to avoid precision issues
}

// --- Payments ---

export interface SendPaymentRequestBody {
  receiverUserId: string; // UUID
  amountMinor: number; // positive integer
  currency: string; // 3-letter code
}

/** Response shape for POST /payments/send */
export interface SendPaymentData {
  paymentId: string;
  status: string;
  senderAmountMinor: number;
  receiverAmountMinor: number;
  senderCurrency: string;
  receiverCurrency: string;
  fxRate?: string;
}

/** Full payment row as returned by GET /payments/:id and GET /transactions (snake_case) */
export interface PaymentRow {
  id: string;
  reference_id: string | null;
  sender_user_id: string;
  receiver_user_id: string;
  sender_currency: string;
  receiver_currency: string;
  sender_amount_minor: number;
  receiver_amount_minor: number;
  fx_rate: number | null;
  fx_fee_minor: number;
  status: string;
  failure_code: string | null;
  failure_message: string | null;
  idempotency_key: string;
  idempotency_scope: string;
  created_at: string;
  updated_at: string;
}

// --- Admin ---

export interface FreezeResponseData {
  id: string;
  status: string;
}

export interface ReversePaymentData {
  reversalPaymentId: string;
  originalPaymentId: string;
  status: string;
}

/** Fraud flag row (with joined payment fields from list) */
export interface FraudFlagRow {
  id: string;
  payment_id: string;
  flag_type: string;
  severity: string;
  status: string;
  reason: string | null;
  created_at: string;
  resolved_at?: string | null;
  resolved_by?: string | null;
  sender_user_id: string;
  receiver_user_id: string;
  sender_amount_minor: number;
  receiver_amount_minor: number;
}

// --- FX ---

export interface FxRateRow {
  base_currency: string;
  quote_currency: string;
  rate: string;
  effective_at: string;
  source: string;
}

// --- Pagination (no total/page in API; client uses limit/offset) ---

export interface PaginationParams {
  limit?: number;
  offset?: number;
}
