import { baseApi } from "../../store/api/baseApi";
import type {
  ProfileResponse,
  UpdateProfilePayload,
  UpdateProfileResponse,
} from "./profileTypes";

export const profileApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // Admin Profile
    getAdminProfile: builder.query<ProfileResponse, void>({
      query: () => ({
        url: "/admin/profile",
        method: "GET",
      }),
      extraOptions: {
        requiresAuth: true,
      },
      providesTags: ["Profile"],
    }),

    updateAdminProfile: builder.mutation<
      UpdateProfileResponse,
      UpdateProfilePayload
    >({
      query: (payload) => ({
        url: "/admin/profile",
        method: "PATCH",
        body: payload,
      }),
      extraOptions: {
        requiresAuth: true,
      },
      invalidatesTags: ["Profile"],
    }),

    // Vendor Profile
    getVendorProfile: builder.query<ProfileResponse, void>({
      query: () => ({
        url: "/vendor/profile",
        method: "GET",
      }),
      extraOptions: {
        requiresAuth: true,
      },
      providesTags: ["Profile"],
    }),

    updateVendorProfile: builder.mutation<
      UpdateProfileResponse,
      UpdateProfilePayload
    >({
      query: (payload) => ({
        url: "/vendor/profile",
        method: "PATCH",
        body: payload,
      }),
      extraOptions: {
        requiresAuth: true,
      },
      invalidatesTags: ["Profile"],
    }),

    // Owner Profile
    getOwnerProfile: builder.query<ProfileResponse, void>({
      query: () => ({
        url: "/owner/profile",
        method: "GET",
      }),
      extraOptions: {
        requiresAuth: true,
      },
      providesTags: ["Profile"],
    }),

    updateOwnerProfile: builder.mutation<
      UpdateProfileResponse,
      UpdateProfilePayload
    >({
      query: (payload) => ({
        url: "/owner/profile",
        method: "PATCH",
        body: payload,
      }),
      extraOptions: {
        requiresAuth: true,
      },
      invalidatesTags: ["Profile"],
    }),
  }),
});

export const {
  useGetAdminProfileQuery,
  useUpdateAdminProfileMutation,
  useGetVendorProfileQuery,
  useUpdateVendorProfileMutation,
  useGetOwnerProfileQuery,
  useUpdateOwnerProfileMutation,
} = profileApi;
