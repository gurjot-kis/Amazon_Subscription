export const PUBLIC_ROUTES = {
  login: "/login",
  forgotPassword: "/forgot-password",
  verifyOtp: "/verify-otp",
  resetPassword: "/reset-password",
} as const;

export const ROUTES = {
  ...PUBLIC_ROUTES,
  dashboard: "/admin/dashboard",

  categories: "/admin/categories",
  addCategory: "/admin/categories/add",
  editCategory: "/admin/categories/:categoryId/edit",

  variantType: "/admin/variant-type",

  variantOption: "/admin/variant-option",
  addVariantOption: "/admin/variant-option/add",
  editVariantOption: "/admin/variant-option/:id/edit",

  orders: "/admin/orders",
  vendorOrders: "/admin/orders/vendor-wise/:vendorId",
  vendorOrderDetails: "/admin/orders/vendor-wise/details/:vendorId/:orderId",

  users: "/admin/users",
  profile: "/admin/profile",

  vendors: "/admin/vendors",
  vendorCreate: "/admin/vendors/add",
  vendorEdit: "admin/vendors/:vendorId/edit",

  cartSettings: "/admin/cart-settings",
  addCartSettings: "/admin/cart-settings/add",
  editCartSettings: "/admin/cart-settings/:id/edit",

  stores: "/admin/stores",
  storeDetails: "/admin/store/:storeId/details",

  couponList: "/admin/coupons",
  addCoupon: "/admin/coupons/add",
  editCoupon: "/admin/coupons/:id/edit",

  walletSettings: "/admin/wallet-settings",
  addWalletSetings: "/admin/wallet-settings/add",
  editWalletSetings: "/admin/wallet-settings/:id/edit",

  themes: "/admin/theme",
  addTheme: "/admin/theme/add",
  editTheme: "/admin/theme/:themeId/edit",

  faqlist: "/admin/faqs",

  subscriptions: "/admin/plans",

  support: "/admin/support",
} as const;

export const VENDOR_ROUTES = {
  dashboard: "/vendor/dashboard",
  profile: "/vendor/profile",
  support: "/vendor/support",

  users: "/vendor/users",

  products: "/vendor/products",
  productsNew: "/vendor/products/add",
  productEdit: "/vendor/products/:productId/edit",
  productDetails: "/vendor/products/:productId/details",

  stores: "/vendor/stores",
  addStore: "/vendor/stores/add",
  editStore: "/vendor/stores/:storeId/edit",

  couponList: "/vendor/coupons",
  addCoupon: "/vendor/coupons/add",
  editCoupon: "/vendor/coupons/:id/edit",

  orders: "/vendor/orders",
  orderDetails: "/vendor/orders/:orderId/details",

  banners: "/vendor/banners",
  addBanner: "/vendor/banners/add",
  editBanner: "/vendor/banners/:id/edit",

  themes: "/vendor/theme",
  addTheme: "/vendor/theme/add",
  editTheme: "/vendor/theme/:themeId/edit",
} as const;

export const OWNER_ROUTES = {
  dashboard: "/owner/dashboard",
  profile: "/owner/profile",

  admin: "/owner/admin/list",
  addAdmin: "/owner/admin/add",
  editAdmin: "/owner/admin/:id/edit",

  subscription: "/owner/subscription/list",

  plans: "/owner/plans",
  addPlan: "/owner/plans/add",
  editPlan: "/owner/plans/:id/edit",

  planDuration: "/owner/plan-durations/list",
  addPlanDuration: "/owner/plan-durations/add",
  editPlanDuration: "/owner/plan-durations/:id/edit",
};
