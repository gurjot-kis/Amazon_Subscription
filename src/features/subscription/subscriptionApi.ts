import { baseApi } from "../../store/api/baseApi";
import type {
  GetAdminSubscriptionsParams,
  GetAdminSubscriptionsResponse,
  ActivateManualSubscriptionPayload,
  ActivateManualSubscriptionResponse,
  UpdateManualTransactionIdPayload,
  UpdateManualTransactionIdResponse,
} from "./subscriptionTypes";

export const subscriptionApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getAdminSubscriptions: builder.query<
      GetAdminSubscriptionsResponse,
      GetAdminSubscriptionsParams | void
    >({
      query: ({ page, limit, search } = {}) => {
        const params = new URLSearchParams();

        if (page !== undefined) {
          params.set("page", String(page));
        }

        if (limit !== undefined) {
          params.set("limit", String(limit));
        }

        if (search?.trim()) {
          params.set("search", search.trim());
        }

        const qs = params.toString();

        return {
          url: `/owner/subscription/admin-subscriptions${qs ? `?${qs}` : ""}`,
          method: "GET",
        };
      },

      extraOptions: {
        requiresAuth: true,
      },

      providesTags: ["OwnerSubscriptions"],
    }),

    activateManualSubscription: builder.mutation<
      ActivateManualSubscriptionResponse,
      ActivateManualSubscriptionPayload
    >({
      query: (data) => ({
        url: "/owner/subscription/admin-subscriptions/manual-activate",
        method: "POST",
        body: data,
      }),

      extraOptions: {
        requiresAuth: true,
      },

      invalidatesTags: ["OwnerSubscriptions"],
    }),

    updateManualTransactionId: builder.mutation<
      UpdateManualTransactionIdResponse,
      UpdateManualTransactionIdPayload
    >({
      query: ({ paymentId, transaction_id }) => ({
        url: `/owner/subscription/admin-subscriptions/payments/${paymentId}/transaction-id`,
        method: "PATCH",
        body: { transaction_id },
      }),

      extraOptions: {
        requiresAuth: true,
      },

      invalidatesTags: ["OwnerSubscriptions"],
    }),
  }),

  overrideExisting: false,
});

export const {
  useGetAdminSubscriptionsQuery,
  useActivateManualSubscriptionMutation,
  useUpdateManualTransactionIdMutation,
} = subscriptionApi;
