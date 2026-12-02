import { OWNER_ROUTES, ROUTES, VENDOR_ROUTES } from "../routes";

export const ROLES = {
  OWNER: "Owner",
  SUPER_ADMIN: "SuperAdmin",
  VENDOR: "Vendor",
  USER: "User",
} as const;

export type UserRole = (typeof ROLES)[keyof typeof ROLES];

export const isOwnerRole = (role?: string | null): boolean =>
  role === ROLES.OWNER;

export const isAdminRole = (role?: string | null): boolean =>
  role === ROLES.SUPER_ADMIN;

export const isVendorRole = (role?: string | null): boolean =>
  role === ROLES.VENDOR;

export const getPostLoginRoute = (role?: string | null): string => {
  if (isOwnerRole(role)) return OWNER_ROUTES.dashboard;
  if (isVendorRole(role)) return VENDOR_ROUTES.dashboard;
  return ROUTES.dashboard;
};
