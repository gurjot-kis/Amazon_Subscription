import { baseApi } from "../../store/api/baseApi";
import type {
  AdminDetailResponse,
  AdminListParams,
  AdminListResponse,
  CreateAdminResponse,
  DeleteAdminResponse,
  ToggleAdminStatusResponse,
  UpdateAdminRequest,
  UpdateAdminResponse,
} from "./adminTypes";

export const adminApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // Fetch Admin List
    getAdmins: builder.query<AdminListResponse, AdminListParams | void>({
      query: (params) => {
        const queryParams: Record<string, string | number> = {};

        if (params?.search?.trim()) {
          queryParams.search = params.search.trim();
        }
        if (params?.status !== undefined && params.status !== "") {
          queryParams.status = params.status;
        }
        if (params?.page !== undefined) {
          queryParams.page = params.page;
        }
        if (params?.limit !== undefined) {
          queryParams.limit = params.limit;
        }

        return {
          url: "/owner/admins",
          method: "GET",
          params: queryParams,
        };
      },
      extraOptions: {
        requiresAuth: true,
      },
      providesTags: ["Admin"],
    }),

    // Get Admin by ID
    getAdminById: builder.query<AdminDetailResponse, string>({
      query: (id) => ({
        url: `/owner/admins/${id}`,
        method: "GET",
      }),
      extraOptions: {
        requiresAuth: true,
      },
      providesTags: ["Admin"],
    }),

    // Create Admin (multipart/form-data)
    createAdmin: builder.mutation<
      CreateAdminResponse,
      FormData | Record<string, unknown>
    >({
      query: (payload) => ({
        url: "/owner/admins",
        method: "POST",
        body: payload,
      }),
      extraOptions: {
        requiresAuth: true,
      },
      invalidatesTags: ["Admin","OwnerSubscriptions"],
    }),

    // Update Admin (PUT with multipart/form-data or JSON)
    updateAdmin: builder.mutation<UpdateAdminResponse, UpdateAdminRequest>({
      query: ({ id, payload }) => ({
        url: `/owner/admins/${id}`,
        method: "PUT",
        body: payload,
      }),
      extraOptions: {
        requiresAuth: true,
      },
      invalidatesTags: ["Admin", "OwnerSubscriptions"],
    }),

    // Toggle Admin Status
    toggleAdminStatus: builder.mutation<ToggleAdminStatusResponse, string>({
      query: (id) => ({
        url: `/owner/admins/${id}/status`,
        method: "PATCH",
      }),
      extraOptions: {
        requiresAuth: true,
      },
      invalidatesTags: ["Admin"],
    }),

    // Delete Admin
    deleteAdmin: builder.mutation<DeleteAdminResponse, string>({
      query: (id) => ({
        url: `/owner/admins/${id}`,
        method: "DELETE",
      }),
      extraOptions: {
        requiresAuth: true,
      },
      invalidatesTags: ["Admin", "OwnerSubscriptions"],
    }),
  }),
});

export const {
  useGetAdminsQuery,
  useLazyGetAdminsQuery,
  useGetAdminByIdQuery,
  useLazyGetAdminByIdQuery,
  useCreateAdminMutation,
  useUpdateAdminMutation,
  useToggleAdminStatusMutation,
  useDeleteAdminMutation,
} = adminApi;
