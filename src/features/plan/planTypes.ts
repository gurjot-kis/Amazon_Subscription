// ============================================================================
// PLAN DURATION TYPES
// ============================================================================

export type PlanDurationType = "day" | "month" | "year";

export interface PlanDuration {
  _id: string;
  label: string;
  type: PlanDurationType;
  years: number;
  months: number;
  days: number;
  totalMonths: number;
  totalDays: number;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface PlanPagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export interface PlanApiResponse<T> {
  success: boolean;
  code?: number;
  message: string;
  data: T;
}

export interface PlanDurationListData {
  durations: PlanDuration[];
  pagination: PlanPagination;
}

export interface FetchPlanDurationListParams {
  page?: number;
  limit?: number;
  search?: string;
  type?: PlanDurationType;
  isActive?: boolean;
}

export interface CreatePlanDurationPayload {
  label: string;
  type: PlanDurationType;
  years?: number;
  months?: number;
  days?: number;
  isActive?: boolean;
}

export interface UpdatePlanDurationPayload {
  durationId: string;
  label?: string;
  type?: PlanDurationType;
  years?: number;
  months?: number;
  days?: number;
  isActive?: boolean;
}

export interface DeletePlanDurationResponseData {
  duration_id: string;
}

export type FetchPlanDurationListResponse =
  PlanApiResponse<PlanDurationListData>;
export type GetPlanDurationByIdResponse = PlanApiResponse<PlanDuration>;
export type CreatePlanDurationResponse = PlanApiResponse<PlanDuration>;
export type UpdatePlanDurationResponse = PlanApiResponse<PlanDuration>;
export type TogglePlanDurationStatusResponse = PlanApiResponse<PlanDuration>;
export type DeletePlanDurationResponse =
  PlanApiResponse<DeletePlanDurationResponseData>;

// ============================================================================
// PACKAGE TYPES
// ============================================================================

export type PackageType = "admin" | "vendor";
export type PackageStatus = "active" | "inactive";

export interface PackageContentItem {
  label: string;
  iconUrl?: string;
  info?: string;
  iconFile?: File | null;
}

export interface PackageDurationSummary {
  _id: string;
  label: string;
  type: PlanDurationType;
  years: number;
  months: number;
  days: number;
  totalMonths: number;
  totalDays: number;
  isActive: boolean;
}

export interface PlanPackage {
  _id: string;
  name: string;
  plan: string;
  price: number;
  compareAtPrice: number | null;
  duration: string | PackageDurationSummary;
  packageType: PackageType;
  isRecommended: boolean;
  content: PackageContentItem[];
  status: PackageStatus;
  createdAt?: string;
  updatedAt?: string;
}

export interface PackageListData {
  packages: PlanPackage[];
  pagination: PlanPagination;
}

export interface FetchPackageListParams {
  page?: number;
  limit?: number;
  search?: string;
  packageType?: PackageType;
  duration?: string;
  status?: PackageStatus;
  isRecommended?: boolean;
}

export interface CreatePackagePayload {
  name: string;
  plan: string;
  price: number;
  compareAtPrice?: number | null;
  duration: string;
  packageType: PackageType;
  isRecommended?: boolean;
  content?: PackageContentItem[];
  status?: PackageStatus;
}

export interface UpdatePackagePayload {
  packageId: string;
  name?: string;
  plan?: string;
  price?: number;
  compareAtPrice?: number | null;
  duration?: string;
  packageType?: PackageType;
  isRecommended?: boolean;
  content?: PackageContentItem[];
  status?: PackageStatus;
}

export interface DeletePackageResponseData {
  package_id: string;
}

export type FetchPackageListResponse = PlanApiResponse<PackageListData>;
export type GetPackageByIdResponse = PlanApiResponse<PlanPackage>;
export type CreatePackageResponse = PlanApiResponse<PlanPackage>;
export type UpdatePackageResponse = PlanApiResponse<PlanPackage>;
export type TogglePackageStatusResponse = PlanApiResponse<PlanPackage>;
export type DeletePackageResponse = PlanApiResponse<DeletePackageResponseData>;

// ============================================================================
// ADMIN PACKAGE TYPES (packages shown on the admin Subscription page)
// ----------------------------------------------------------------------------
// The admin endpoint returns a plain array in `data` (no pagination) and the
// `duration` field is already populated as an object.
// ============================================================================

export interface AdminPackage extends Omit<PlanPackage, "duration"> {
  duration: PackageDurationSummary;
}

export type FetchAdminPackagesResponse = PlanApiResponse<AdminPackage[]>;

// ============================================================================
// SUBSCRIPTION TYPES (Add subscription order, verify & status types here later)
// ============================================================================
// ============================================================================
// SUBSCRIPTION TYPES
// ============================================================================

export type SubscriptionPaymentStatus =
  | "pending"
  | "paid"
  | "failed"
  | "expired"
  | "cancelled";

export interface CreateSubscriptionOrderPayload {
  package_id: string;
}

export interface SubscriptionOrderData {
  key_id: string;
  subscription_payment_id: string;
  package_id: string;
  package_name: string;
  duration_label: string;
  razorpay_order_id: string;
  amount: number;
  amount_minor: number;
  currency: string;
  expires_at: string;
}

export type CreateSubscriptionOrderResponse =
  PlanApiResponse<SubscriptionOrderData>;

export interface VerifySubscriptionPaymentPayload {
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature: string;
}

export interface SubscriptionPaymentPackageSummary {
  _id: string;
  name: string;
  plan: string;
  price: number;
  packageType: PackageType;
}

export interface SubscriptionPaymentDurationSummary {
  _id: string;
  label: string;
  type: PlanDurationType;
  totalMonths: number;
  totalDays: number;
}

export interface SubscriptionGatewayDetails {
  provider: string;
  order_ref: string | null;
  payment_ref: string | null;
  method: string | null;
  signature: string | null;
  last_event_id: string | null;
  error_code: string | null;
}

export interface SubscriptionPaymentRecord {
  _id: string;
  user_id: string;
  package_id: SubscriptionPaymentPackageSummary | string;
  duration_id: SubscriptionPaymentDurationSummary | string;
  amount: number;
  currency: string;
  status: SubscriptionPaymentStatus;
  period_start: string | null;
  period_end: string | null;
  paid_at: string | null;
  expires_at: string | null;
  failure_reason: string;
  gateway: SubscriptionGatewayDetails;
  createdAt?: string;
  updatedAt?: string;
}

export interface VerifySubscriptionPaymentData {
  payment: SubscriptionPaymentRecord;
  isSubscribed: boolean;
}

export type VerifySubscriptionPaymentResponse =
  PlanApiResponse<VerifySubscriptionPaymentData>;

// ============================================================================
// ADMIN SUBSCRIPTION STATUS
// ============================================================================

export interface AdminSubscriptionLatestPayment {
  _id: string;
  amount: number;
  currency: string;
  status: SubscriptionPaymentStatus;
  period_start: string | null;
  period_end: string | null;
  paid_at: string | null;
}

export interface AdminSubscriptionStatusData {
  isSubscribed: boolean;
  subscriptionExpiresAt: string | null;
  activePackage: AdminPackage | null;
  latestPayment: AdminSubscriptionLatestPayment | null;
}

export type FetchMySubscriptionResponse =
  PlanApiResponse<AdminSubscriptionStatusData>;

// ============================================================================
// SUBSCRIPTION PAYMENT HISTORY (Admin)
// ============================================================================

export interface SubscriptionPaymentListData {
  payments: SubscriptionPaymentRecord[];
  pagination: PlanPagination;
}

export interface FetchSubscriptionPaymentsParams {
  page?: number;
  limit?: number;
}

export type FetchSubscriptionPaymentsResponse =
  PlanApiResponse<SubscriptionPaymentListData>;

export interface ActivateFreeTrialPayload {
  package_id: string;
}

export interface ActivateFreeTrialData {
  payment: SubscriptionPaymentRecord;
  isSubscribed: boolean;
  subscriptionExpiresAt: string;
}

export type ActivateFreeTrialResponse = PlanApiResponse<ActivateFreeTrialData>;
