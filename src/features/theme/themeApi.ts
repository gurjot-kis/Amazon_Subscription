import { baseApi } from "../../store/api/baseApi";
import type {
  CreateThemePayload,
  DeleteThemeResponse,
  GetThemeByIdResponse,
  GetThemesParams,
  GetThemesResponse,
  ThemeFormData,
  ThemeIdParams,
  ThemePanel,
  ThemeResponse,
  UpdateThemePayload,
} from "./themeTypes";

const themeUrl = (panel: ThemePanel, path: string) => `/${panel}/theme/${path}`;

const appendFormData = (form: FormData, value: unknown, key: string) => {
  if (value === undefined) return;

  if (value instanceof File) {
    form.append(key, value);
  } else if (value !== null && typeof value === "object") {
    Object.entries(value).forEach(([childKey, childValue]) =>
      appendFormData(form, childValue, `${key}[${childKey}]`),
    );
  } else {
    form.append(key, String(value));
  }
};

// JSON normally, FormData only when an image is selected
const buildBody = ({
  logo,
  login_banner,
  ...rest
}: ThemeFormData & { store_id?: string }) => {
  const images = { logo, login_banner };
  const branding: Record<string, string> = {};
  const files: [string, File][] = [];

  Object.entries(images).forEach(([field, value]) => {
    if (value instanceof File) files.push([field, value]);
    else if (value === "") branding[field] = "";
  });

  const body = {
    ...rest,
    ...(Object.keys(branding).length > 0 && { branding }),
  };

  if (files.length === 0) return body;

  const form = new FormData();
  Object.entries(body).forEach(([key, value]) =>
    appendFormData(form, value, key),
  );
  files.forEach(([field, file]) => form.append(field, file));
  return form;
};

export const themeApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getThemes: builder.query<GetThemesResponse, GetThemesParams>({
      query: ({ panel, page, limit, vendor_id, is_active }) => {
        const params = new URLSearchParams();

        if (page !== undefined) params.set("page", String(page));
        if (limit !== undefined) params.set("limit", String(limit));
        if (vendor_id?.trim()) params.set("vendor_id", vendor_id.trim());
        if (is_active !== undefined) {
          params.set("is_active", String(is_active));
        }

        const qs = params.toString();

        return {
          url: themeUrl(panel, `list${qs ? `?${qs}` : ""}`),
          method: "GET",
        };
      },
      extraOptions: { requiresAuth: true },
      providesTags: ["Theme"],
    }),

    getThemeById: builder.query<GetThemeByIdResponse, ThemeIdParams>({
      query: ({ panel, themeId }) => ({
        url: themeUrl(panel, themeId),
        method: "GET",
      }),
      extraOptions: { requiresAuth: true },
      providesTags: ["Theme"],
    }),

    createTheme: builder.mutation<ThemeResponse, CreateThemePayload>({
      query: ({ panel, data }) => ({
        url: themeUrl(panel, "create"),
        method: "POST",
        body: buildBody(data),
      }),
      extraOptions: { requiresAuth: true },
      invalidatesTags: ["Theme"],
    }),

    updateTheme: builder.mutation<ThemeResponse, UpdateThemePayload>({
      query: ({ panel, themeId, data }) => ({
        url: themeUrl(panel, `${themeId}/update`),
        method: "PUT",
        body: buildBody(data),
      }),
      extraOptions: { requiresAuth: true },
      invalidatesTags: ["Theme"],
    }),

    toggleThemeStatus: builder.mutation<ThemeResponse, ThemeIdParams>({
      query: ({ panel, themeId }) => ({
        url: themeUrl(panel, `${themeId}/status`),
        method: "PATCH",
      }),
      extraOptions: { requiresAuth: true },
      invalidatesTags: ["Theme"],
    }),

    deleteTheme: builder.mutation<DeleteThemeResponse, ThemeIdParams>({
      query: ({ panel, themeId }) => ({
        url: themeUrl(panel, themeId),
        method: "DELETE",
      }),
      extraOptions: { requiresAuth: true },
      invalidatesTags: ["Theme"],
    }),
  }),

  overrideExisting: false,
});

export const {
  useGetThemesQuery,
  useGetThemeByIdQuery,
  useCreateThemeMutation,
  useUpdateThemeMutation,
  useToggleThemeStatusMutation,
  useDeleteThemeMutation,
} = themeApi;
