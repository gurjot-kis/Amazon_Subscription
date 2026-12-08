import { baseApi } from "../../store/api/baseApi";
import type {
  FetchPlanDurationListParams,
  FetchPlanDurationListResponse,
  GetPlanDurationByIdResponse,
  CreatePlanDurationPayload,
  CreatePlanDurationResponse,
  UpdatePlanDurationPayload,
  UpdatePlanDurationResponse,
  TogglePlanDurationStatusResponse,
  DeletePlanDurationResponse,
  FetchPackageListParams,
  FetchPackageListResponse,
  GetPackageByIdResponse,
  CreatePackagePayload,
  CreatePackageResponse,
  UpdatePackagePayload,
  UpdatePackageResponse,
  TogglePackageStatusResponse,
  DeletePackageResponse,
  PackageContentItem,
  FetchAdminPackagesResponse,
  CreateSubscriptionOrderPayload,
  CreateSubscriptionOrderResponse,
  VerifySubscriptionPaymentPayload,
  VerifySubscriptionPaymentResponse,
  FetchMySubscriptionResponse,
  FetchSubscriptionPaymentsParams,
  FetchSubscriptionPaymentsResponse,
  ActivateFreeTrialResponse,
  ActivateFreeTrialPayload,
} from "./planTypes";

const hasPackageIconFiles = (content?: PackageContentItem[]): boolean => {
  if (!Array.isArray(content)) return false;
  return content.some((item) => item?.iconFile instanceof File);
};

const createPackageFormData = (payload: Record<string, unknown>): FormData => {
  const formData = new FormData();

  Object.entries(payload).forEach(([key, value]) => {
    if (value === undefined || value === null) return;

    if (key === "content" && Array.isArray(value)) {
      const items = value as PackageContentItem[];
      const serializedItems = items.map((item) => ({
        label: item.label ?? "",
        iconUrl: item.iconUrl ?? "",
        info: item.info ?? "",
      }));

      formData.append("content", JSON.stringify(serializedItems));

      items.forEach((item, index) => {
        if (item?.iconFile instanceof File) {
          formData.append(`content[${index}][icon]`, item.iconFile);
        }
      });
      return;
    }

    if (value instanceof File) {
      formData.append(key, value);
    } else {
      formData.append(key, String(value));
    }
  });

  return formData;
};

const buildPackageRequestBody = (payload: Record<string, unknown>) => {
  const content = payload.content as PackageContentItem[] | undefined;

  if (hasPackageIconFiles(content)) {
    return createPackageFormData(payload);
  }

  if (Array.isArray(content)) {
    return {
      ...payload,
      content: content.map((item) => ({
        label: item.label ?? "",
        iconUrl: item.iconUrl ?? "",
        info: item.info ?? "",
      })),
    };
  }

  return payload;
};

// ============================================================================
// PLAN API (Plan Duration & Package now; Subscription can be added here later)
// ============================================================================

export const planApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // ------------------------------------------------------------------------
    // PLAN DURATION ENDPOINTS (Owner)
    // ------------------------------------------------------------------------
    fetchPlanDurations: builder.query<
      FetchPlanDurationListResponse,
      FetchPlanDurationListParams | undefined
    >({
      query: (params) => {
        const queryParams = new URLSearchParams();

        if (params) {
          if (params.page !== undefined)
            queryParams.set("page", String(params.page));
          if (params.limit !== undefined)
            queryParams.set("limit", String(params.limit));
          if (params.search?.trim())
            queryParams.set("search", params.search.trim());
          if (params.type) queryParams.set("type", params.type);
          if (params.isActive !== undefined)
            queryParams.set("isActive", String(params.isActive));
        }

        const qs = queryParams.toString();

        return {
          url: `/owner/plan-durations${qs ? `?${qs}` : ""}`,
          method: "GET",
        };
      },
      extraOptions: { requiresAuth: true },
      providesTags: ["PlanDuration"],
    }),

    getPlanDurationById: builder.query<GetPlanDurationByIdResponse, string>({
      query: (durationId) => ({
        url: `/owner/plan-durations/${durationId}`,
        method: "GET",
      }),
      extraOptions: { requiresAuth: true },
      providesTags: (_result, _error, durationId) => [
        { type: "PlanDuration", id: durationId },
      ],
    }),

    createPlanDuration: builder.mutation<
      CreatePlanDurationResponse,
      CreatePlanDurationPayload
    >({
      query: (body) => ({
        url: "/owner/plan-durations",
        method: "POST",
        body,
      }),
      extraOptions: { requiresAuth: true },
      invalidatesTags: ["PlanDuration"],
    }),

    updatePlanDuration: builder.mutation<
      UpdatePlanDurationResponse,
      UpdatePlanDurationPayload
    >({
      query: ({ durationId, ...body }) => ({
        url: `/owner/plan-durations/${durationId}`,
        method: "PUT",
        body,
      }),
      extraOptions: { requiresAuth: true },
      invalidatesTags: (_result, _error, { durationId }) => [
        "PlanDuration",
        { type: "PlanDuration", id: durationId },
      ],
    }),

    togglePlanDurationStatus: builder.mutation<
      TogglePlanDurationStatusResponse,
      string
    >({
      query: (durationId) => ({
        url: `/owner/plan-durations/${durationId}/status`,
        method: "PATCH",
      }),
      extraOptions: { requiresAuth: true },
      invalidatesTags: (_result, _error, durationId) => [
        "PlanDuration",
        { type: "PlanDuration", id: durationId },
      ],
    }),

    deletePlanDuration: builder.mutation<DeletePlanDurationResponse, string>({
      query: (durationId) => ({
        url: `/owner/plan-durations/${durationId}`,
        method: "DELETE",
      }),
      extraOptions: { requiresAuth: true },
      invalidatesTags: ["PlanDuration"],
    }),

    // ------------------------------------------------------------------------
    // PACKAGE ENDPOINTS (Owner)
    // ------------------------------------------------------------------------
    fetchPackages: builder.query<
      FetchPackageListResponse,
      FetchPackageListParams | undefined
    >({
      query: (params) => {
        const queryParams = new URLSearchParams();

        if (params) {
          if (params.page !== undefined)
            queryParams.set("page", String(params.page));
          if (params.limit !== undefined)
            queryParams.set("limit", String(params.limit));
          if (params.search?.trim())
            queryParams.set("search", params.search.trim());
          if (params.packageType)
            queryParams.set("packageType", params.packageType);
          if (params.duration?.trim())
            queryParams.set("duration", params.duration.trim());
          if (params.status) queryParams.set("status", params.status);
          if (params.isRecommended !== undefined)
            queryParams.set("isRecommended", String(params.isRecommended));
        }

        const qs = queryParams.toString();

        return {
          url: `/owner/packages${qs ? `?${qs}` : ""}`,
          method: "GET",
        };
      },
      extraOptions: { requiresAuth: true },
      providesTags: ["Package"],
    }),

    getPackageById: builder.query<GetPackageByIdResponse, string>({
      query: (packageId) => ({
        url: `/owner/packages/${packageId}`,
        method: "GET",
      }),
      extraOptions: { requiresAuth: true },
      providesTags: (_result, _error, packageId) => [
        { type: "Package", id: packageId },
      ],
    }),

    createPackage: builder.mutation<
      CreatePackageResponse,
      CreatePackagePayload | FormData
    >({
      query: (body) => ({
        url: "/owner/packages",
        method: "POST",
        body:
          body instanceof FormData
            ? body
            : buildPackageRequestBody(
                body as unknown as Record<string, unknown>,
              ),
      }),
      extraOptions: { requiresAuth: true },
      invalidatesTags: ["Package"],
    }),

    updatePackage: builder.mutation<
      UpdatePackageResponse,
      UpdatePackagePayload | FormData
    >({
      query: (body) => {
        if (body instanceof FormData) {
          const packageId = String(body.get("packageId") || "");
          return {
            url: `/owner/packages/${packageId}`,
            method: "PUT",
            body,
          };
        }

        const { packageId, ...payload } = body;
        return {
          url: `/owner/packages/${packageId}`,
          method: "PUT",
          body: buildPackageRequestBody(
            payload as unknown as Record<string, unknown>,
          ),
        };
      },
      extraOptions: { requiresAuth: true },
      invalidatesTags: (_result, _error, arg) => {
        const packageId =
          arg instanceof FormData
            ? String(arg.get("packageId") || "")
            : arg.packageId;
        return ["Package", { type: "Package", id: packageId }];
      },
    }),

    togglePackageStatus: builder.mutation<TogglePackageStatusResponse, string>({
      query: (packageId) => ({
        url: `/owner/packages/${packageId}/status`,
        method: "PATCH",
      }),
      extraOptions: { requiresAuth: true },
      invalidatesTags: (_result, _error, packageId) => [
        "Package",
        { type: "Package", id: packageId },
      ],
    }),

    deletePackage: builder.mutation<DeletePackageResponse, string>({
      query: (packageId) => ({
        url: `/owner/packages/${packageId}`,
        method: "DELETE",
      }),
      extraOptions: { requiresAuth: true },
      invalidatesTags: ["Package"],
    }),

    // ------------------------------------------------------------------------
    // ADMIN PACKAGE ENDPOINTS (packages an admin can subscribe to)
    // NOTE: change the URL below if your backend route is different.
    // ------------------------------------------------------------------------
    fetchAdminPackages: builder.query<FetchAdminPackagesResponse, void>({
      query: () => ({
        url: "/admin/subscription/packages",
        method: "GET",
      }),
      extraOptions: { requiresAuth: true },
      providesTags: ["Package"],
    }),

    // ------------------------------------------------------------------------
    // SUBSCRIPTION ENDPOINTS (Add admin subscription endpoints here later)
    // ------------------------------------------------------------------------

    createSubscriptionOrder: builder.mutation<
      CreateSubscriptionOrderResponse,
      CreateSubscriptionOrderPayload
    >({
      query: (body) => ({
        url: "/admin/subscription/create-order",
        method: "POST",
        body,
      }),
      extraOptions: { requiresAuth: true },
    }),

    verifySubscriptionPayment: builder.mutation<
      VerifySubscriptionPaymentResponse,
      VerifySubscriptionPaymentPayload
    >({
      query: (body) => ({
        url: "/admin/subscription/verify",
        method: "POST",
        body,
      }),
      extraOptions: { requiresAuth: true },
      invalidatesTags: ["Package", "SubscriptionPayment"],
    }),

    fetchMySubscription: builder.query<FetchMySubscriptionResponse, void>({
      query: () => ({
        url: "/admin/subscription/me",
        method: "GET",
      }),
      extraOptions: { requiresAuth: true },
      providesTags: ["Package"],
    }),

    activateFreeTrial: builder.mutation<
      ActivateFreeTrialResponse,
      ActivateFreeTrialPayload
    >({
      query: (body) => ({
        url: "/admin/subscription/activate-free",
        method: "POST",
        body,
      }),
      extraOptions: { requiresAuth: true },
      invalidatesTags: ["Package", "SubscriptionPayment"],
    }),

    // ------------------------------------------------------------------------
    // ADMIN SUBSCRIPTION PAYMENT HISTORY
    // ------------------------------------------------------------------------

    fetchSubscriptionPayments: builder.query<
      FetchSubscriptionPaymentsResponse,
      FetchSubscriptionPaymentsParams | undefined
    >({
      query: (params) => {
        const queryParams = new URLSearchParams();

        if (params) {
          if (params.page !== undefined) {
            queryParams.set("page", String(params.page));
          }

          if (params.limit !== undefined) {
            queryParams.set("limit", String(params.limit));
          }
        }

        const qs = queryParams.toString();

        return {
          url: `/admin/subscription/payments${qs ? `?${qs}` : ""}`,
          method: "GET",
        };
      },
      extraOptions: { requiresAuth: true },
      providesTags: ["SubscriptionPayment"],
    }),
  }),
});

// Plan Duration Hooks
export const {
  useFetchPlanDurationsQuery,
  useLazyFetchPlanDurationsQuery,
  useGetPlanDurationByIdQuery,
  useLazyGetPlanDurationByIdQuery,
  useCreatePlanDurationMutation,
  useUpdatePlanDurationMutation,
  useTogglePlanDurationStatusMutation,
  useDeletePlanDurationMutation,
} = planApi;

// Package Hooks
export const {
  useFetchPackagesQuery,
  useLazyFetchPackagesQuery,
  useGetPackageByIdQuery,
  useLazyGetPackageByIdQuery,
  useCreatePackageMutation,
  useUpdatePackageMutation,
  useTogglePackageStatusMutation,
  useDeletePackageMutation,
} = planApi;

// Admin Package Hooks
export const { useFetchAdminPackagesQuery, useLazyFetchAdminPackagesQuery } =
  planApi;

// Subscription Hooks
export const {
  useCreateSubscriptionOrderMutation,
  useVerifySubscriptionPaymentMutation,
  useFetchMySubscriptionQuery,
  useLazyFetchMySubscriptionQuery,
  useActivateFreeTrialMutation,
} = planApi;

// Subscription Payment History Hooks
export const {
  useFetchSubscriptionPaymentsQuery,
  useLazyFetchSubscriptionPaymentsQuery,
} = planApi;
