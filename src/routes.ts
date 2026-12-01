export const PUBLIC_ROUTES = {
  login: "/login",
  forgotPassword: "/forgot-password",
  verifyOtp: "/verify-otp",
  resetPassword: "/reset-password",
} as const;

export const ROUTES = {
  ...PUBLIC_ROUTES,
  landingPage: "/landing-page",
};
