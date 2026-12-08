import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";
import { ROUTES } from "../routes";
import { getStoredToken, getStoredUser } from "../utils/auth";
import { getPostLoginRoute } from "../utils/roles";
import type { RootState } from "../store/store"; // adjust path to your store

type ProtectedRouteProps = {
  allowedRoles?: string[];
  requireSubscription?: boolean;
};

function getEffectiveSubscriptionStatus(reduxValue?: boolean): boolean {
  if (typeof reduxValue === "boolean") {
    return reduxValue;
  }
  const storedUser = getStoredUser() as { isSubscribed?: boolean } | null;
  return Boolean(storedUser?.isSubscribed ?? false);
}

function ProtectedRoute({
  allowedRoles,
  requireSubscription = true,
}: ProtectedRouteProps) {
  const { pathname } = useLocation();
  const token = getStoredToken();
  const user = getStoredUser() as {
    role?: string;
    isSubscribed?: boolean;
  } | null;
  const reduxSubscribed = useSelector(
    (state: RootState) => state.subscription?.isSubscribed,
  );

  if (!token) {
    return <Navigate to={ROUTES.login} replace />;
  }

  if (allowedRoles?.length) {
    const role = user?.role ?? "";
    if (!allowedRoles.includes(role)) {
      return <Navigate to={getPostLoginRoute(role)} replace />;
    }
  }

  const isSubscribed = getEffectiveSubscriptionStatus(reduxSubscribed);
  const isSubscriptionRoute = pathname.startsWith(ROUTES.subscriptions);

  if (requireSubscription && !isSubscribed && !isSubscriptionRoute) {
    return <Navigate to={ROUTES.subscriptions} replace />;
  }

  return <Outlet />;
}

export function OwnerProtectedRoute() {
  return (
    <ProtectedRoute allowedRoles={["Owner"]} requireSubscription={false} />
  );
}

export function AdminProtectedRoute() {
  return <ProtectedRoute allowedRoles={["SuperAdmin"]} requireSubscription />;
}

export function VendorProtectedRoute() {
  return (
    <ProtectedRoute allowedRoles={["Vendor"]} requireSubscription={false} />
  );
}

export default ProtectedRoute;
