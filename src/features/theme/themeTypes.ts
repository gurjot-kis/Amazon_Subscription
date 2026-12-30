export type ThemePanel = "admin" | "vendor";

export type DeepPartial<T> = {
  [K in keyof T]?: T[K] extends object ? DeepPartial<T[K]> : T[K];
};

export interface ThemeButton {
  background: string;
  text: string;
  pressed_background: string;
}

export interface ThemeConfig {
  colors: {
    primary: string;
    secondary: string;
    accent: string;
    border: string;
    input_focus: string;
  };
  backgrounds: {
    page: string;
    light: string;
    card: string;
    header: string;
    tab_bar: string;
  };
  text_colors: {
    heading: string;
    body: string;
    muted: string;
    link: string;
    header: string;
  };
  tab_bar: {
    active: string;
    inactive: string;
  };
  status_bar_style: "light" | "dark";
  buttons: {
    primary: ThemeButton;
    secondary: ThemeButton;
    add_to_cart: ThemeButton;
    buy_now: ThemeButton;
    disabled: Pick<ThemeButton, "background" | "text">;
  };
  status_colors: {
    success: string;
    error: string;
    warning: string;
    info: string;
  };
  commerce: {
    price: string;
    discount_badge_background: string;
    discount_badge_text: string;
    out_of_stock: string;
    rating_star: string;
  };
  layout: {
    border_radius: number;
  };
}

export interface ThemeBranding {
  logo: string;
  login_banner: string;
}

// Saved values only: missing fields are inherited
export interface Theme extends DeepPartial<ThemeConfig> {
  _id: string;
  admin_id: string;
  store_id: string | null;
  branding?: Partial<ThemeBranding>;
  is_active: boolean;
  updated_by: string;
  createdAt?: string;
  updatedAt?: string;
}

// Final look after merging store, default and system values
export interface ResolvedTheme extends ThemeConfig {
  branding: ThemeBranding;
}

export interface ThemeListItem {
  _id: string;
  store_id: string | null;
  store_name?: string;
  vendor_id?: string;
  is_default: boolean;
  is_active: boolean;
  branding?: Partial<ThemeBranding>;
  colors?: Partial<ThemeConfig["colors"]>;
  updatedAt?: string;
}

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
  pagination?: Pagination;
}

export type GetThemesResponse = ApiResponse<ThemeListItem[]>;
export type GetThemeByIdResponse = ApiResponse<{
  theme: Theme;
  resolved: ResolvedTheme;
}>;
export type ThemeResponse = ApiResponse<Theme>;
export type DeleteThemeResponse = ApiResponse<null>;

export interface GetThemesParams {
  panel: ThemePanel;
  page?: number;
  limit?: number;
  vendor_id?: string; // admin only
  is_active?: boolean;
}

export interface ThemeIdParams {
  panel: ThemePanel;
  themeId: string;
}

export interface ThemeFormData extends DeepPartial<ThemeConfig> {
  // File = upload, "" = remove, undefined = no change
  logo?: File | "";
  login_banner?: File | "";
}

export interface CreateThemePayload {
  panel: ThemePanel;
  // Admin: omit for the default theme. Vendor: required
  data: ThemeFormData & { store_id?: string };
}

export interface UpdateThemePayload extends ThemeIdParams {
  data: ThemeFormData;
}
