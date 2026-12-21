import { baseApi } from "../../store/api/baseApi";
import type {
  GetDashboardResponse,
  GetOwnerDashboardResponse,
} from "./dashboardTypes";

export const dashboardApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getDashboard: builder.query<GetDashboardResponse, void>({
      query: () => ({
        url: "/admin/dashboard",
        method: "GET",
      }),
      extraOptions: {
        requiresAuth: true,
      },
    }),

    getOwnerDashboard: builder.query<GetOwnerDashboardResponse, void>({
      query: () => ({
        url: "/owner/dashboard",
        method: "GET",
      }),
      extraOptions: {
        requiresAuth: true,
      },
    }),
  }),
});

export const { useGetDashboardQuery, useGetOwnerDashboardQuery } = dashboardApi;
