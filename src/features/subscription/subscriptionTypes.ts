export type ManualPaymentMethod = "cash" | "upi" | "bank_transfer" | "cheque";

export interface Pagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export interface ApiResponse<T> {
  success: boolean;
  code: number;
  message: string;
  data: T;
}

// --- Fetch Admin Subscriptions Types ---

export interface AdminSubscriptionPlan {
  _id: string;
  name: string;
  price: number;
}

export interface AdminSubscriptionPaymentSummary {
  _id: string;
  status: string;
  amount: number;
  currency: string;
  provider: string;
  order_id: string | null;
  payment_ref?: string | null;
  method: ManualPaymentMethod;
  paid_at: string;
  period_start: string;
  period_end: string;
  gateway?: {
    provider?: string;
    order_ref?: string | null;
    payment_ref?: string | null;
    method?: ManualPaymentMethod | string | null;
  };
}

export interface AdminSubscriptionItem {
  _id: string;
  admin_name: string;
  profile_image: string;
  is_active: boolean;
  subscription_expires_at: string | null;
  plan: AdminSubscriptionPlan | null;
  payment: AdminSubscriptionPaymentSummary | null;
}

export interface GetAdminSubscriptionsData {
  admins: AdminSubscriptionItem[];
  pagination: Pagination;
}

export type GetAdminSubscriptionsResponse =
  ApiResponse<GetAdminSubscriptionsData>;

export interface GetAdminSubscriptionsParams {
  page?: number;
  limit?: number;
  search?: string;
}

// --- Payment & Manual Subscription Detail Types ---

export interface SubscriptionPackageDetail {
  _id: string;
  name: string;
  plan: string;
  price: number;
  packageType: string;
}

export interface SubscriptionDurationDetail {
  _id: string;
  label: string;
  type: string;
  totalMonths: number;
  totalDays: number;
}

export interface PaymentGatewayDetail {
  provider: string;
  order_ref: string | null;
  payment_ref: string | null;
  method: ManualPaymentMethod;
  signature: string | null;
  last_event_id: string | null;
  error_code: string | null;
}

export interface SubscriptionPaymentDetail {
  _id: string;
  user_id: string;
  package_id: SubscriptionPackageDetail;
  duration_id: SubscriptionDurationDetail;
  amount: number;
  currency: string;
  status: string;
  period_start: string;
  period_end: string;
  paid_at: string;
  expires_at: string;
  failure_reason: string;
  gateway: PaymentGatewayDetail;
  createdAt: string;
  updatedAt: string;
}

// --- Activate Manual Subscription Types ---

export interface ActivateManualSubscriptionPayload {
  admin_id: string;
  package_id: string;
  transaction_id?: string;
  method: ManualPaymentMethod;
}

export interface ActivateManualSubscriptionData {
  payment: SubscriptionPaymentDetail;
  isSubscribed: boolean;
  subscriptionExpiresAt: string;
}

export type ActivateManualSubscriptionResponse =
  ApiResponse<ActivateManualSubscriptionData>;

// --- Update Manual Transaction ID Types ---

export interface UpdateManualTransactionIdPayload {
  paymentId: string;
  transaction_id: string;
}

export interface UpdateManualTransactionIdData {
  payment: SubscriptionPaymentDetail;
}

export type UpdateManualTransactionIdResponse =
  ApiResponse<UpdateManualTransactionIdData>;
