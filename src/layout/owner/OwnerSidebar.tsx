import React, { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useDispatch } from "react-redux";
import {
  LuLayoutDashboard,
  LuUserRound,
  LuContactRound,
  LuUsers,
  LuStore,
  LuFolderTree,
  LuPackage,
  LuTicketPercent,
  LuCircleHelp,
  LuSettings,
  LuShoppingCart,
  LuWallet,
  LuListChecks,
  LuChevronDown,
  LuLogOut,
  LuX,
  LuCrown,
  LuCreditCard,
  LuUserCog,
  LuShieldCheck,
  LuCalendarClock,
  LuGem,
} from "react-icons/lu";
import { MdLayers, MdTune } from "react-icons/md";

import { getStoredUser, clearAuthSession } from "../../utils/auth";
import { resolveMediaUrl } from "../../config/api";
import { OWNER_ROUTES, ROUTES } from "../../routes";
import { useLayout } from "../LayoutContext";
import { logout } from "../../features/auth/authSlice";
import { baseApi } from "../../store/api/baseApi";
import "../../styles/OwnerSidebar.css";

interface OwnerNavSubItem {
  id: string;
  label: string;
  path: string;
  activePaths: string[];
  icon?: React.ReactElement;
}

interface OwnerNavItem {
  id: string;
  label: string;
  path?: string;
  activePaths?: string[];
  icon: React.ReactElement;
  children?: OwnerNavSubItem[];
}

interface StoredOwnerUser {
  name?: string;
  email?: string;
  profilePicture?: string;
}

const OWNER_NAV_ITEMS: OwnerNavItem[] = [
  {
    id: "owner-dashboard",
    label: "Dashboard",
    path: OWNER_ROUTES.dashboard,
    activePaths: [OWNER_ROUTES.dashboard],
    icon: <LuLayoutDashboard size={17} />,
  },
  {
    id: "owner-profile",
    label: "Profile",
    path: OWNER_ROUTES.profile,
    activePaths: [OWNER_ROUTES.profile],
    icon: <LuUserRound size={20} />,
  },
  {
    id: "owner-admins",
    label: "Admins",
    path: OWNER_ROUTES.admin,
    activePaths: [OWNER_ROUTES.admin, OWNER_ROUTES.addAdmin, "/owner/admin/"],
    icon: <LuShieldCheck size={20} />,
  },
  {
    id: "owner-subscription",
    label: "Subscriptions",
    path: OWNER_ROUTES.subscription,
    activePaths: [OWNER_ROUTES.subscription],
    icon: <LuCrown size={20} />,
  },
  {
    id: "owner-plans",
    label: "Plans",
    path: OWNER_ROUTES.plans,
    activePaths: [OWNER_ROUTES.plans, OWNER_ROUTES.addPlan, "/owner/plans/"],
    icon: <LuGem size={20} />,
  },
  {
    id: "owner-plan-durations",
    label: "Plan Durations",
    path: OWNER_ROUTES.planDuration,
    activePaths: [
      OWNER_ROUTES.planDuration,
      OWNER_ROUTES.addPlanDuration,
      "/owner/plan-duration/",
    ],
    icon: <LuCalendarClock size={20} />,
  },
];

export default function OwnerSidebar(): React.ReactElement {
  const ownerUser = getStoredUser() as StoredOwnerUser | null;
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { pathname } = useLocation();
  const { isSidebarOpen, setIsSidebarOpen } = useLayout();

  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>(
    {},
  );

  useEffect(() => {
    OWNER_NAV_ITEMS.forEach((item) => {
      if (item.children?.length) {
        const hasActiveChild = item.children.some((sub) =>
          sub.activePaths.some((p) => pathname.startsWith(p)),
        );
        if (hasActiveChild) {
          setExpandedGroups((prev) => ({ ...prev, [item.id]: true }));
        }
      }
    });
  }, [pathname]);

  const handleToggleGroup = (groupId: string) => {
    setExpandedGroups((prev) => ({ ...prev, [groupId]: !prev[groupId] }));
  };

  const handleNavigate = (path: string) => {
    navigate(path);
    if (window.innerWidth < 992) {
      setIsSidebarOpen(false);
    }
  };

  const handleSignOut = () => {
    dispatch(baseApi.util.resetApiState());
    dispatch(logout());
    clearAuthSession();
    navigate(ROUTES.login, { replace: true });
  };

  return (
    <>
      <div
        className={`own-sb-backdrop ${isSidebarOpen ? "own-sb-backdrop-show" : ""}`}
        onClick={() => setIsSidebarOpen(false)}
      />

      <aside
        className={`own-sb-root ${isSidebarOpen ? "own-sb-open" : ""}`}
        aria-label="Owner Sidebar Navigation"
      >
        {/* Brand Header */}
        <div className="own-sb-header">
          <div className="own-sb-brand">
            <div className="own-sb-brand-mark">
              <LuCrown size={18} strokeWidth={2.3} />
            </div>
            <div className="own-sb-brand-text-wrap">
              <div className="own-sb-brand-title">
                Ever<span>Mart</span>
              </div>
              <span className="own-sb-brand-badge">Executive Console</span>
            </div>
          </div>

          <button
            type="button"
            className="own-sb-close-btn d-lg-none"
            onClick={() => setIsSidebarOpen(false)}
            aria-label="Close owner sidebar"
          >
            <LuX size={18} />
          </button>
        </div>

        {/* Owner Profile Card */}
        <div className="own-sb-profile-card">
          <div className="own-sb-avatar-box">
            {ownerUser?.profilePicture ? (
              <img
                src={resolveMediaUrl(ownerUser.profilePicture)}
                alt={ownerUser?.name || "Owner Avatar"}
                className="own-sb-avatar-img"
              />
            ) : (
              <div className="own-sb-avatar-fallback">
                {ownerUser?.name ? ownerUser.name.charAt(0).toUpperCase() : "O"}
              </div>
            )}
            <span className="own-sb-online-dot" />
          </div>

          <div className="own-sb-profile-meta">
            <div className="own-sb-profile-top">
              <p className="own-sb-profile-name">
                {ownerUser?.name || "Platform Owner"}
              </p>
              <span className="own-sb-role-pill">Owner</span>
            </div>
            <p className="own-sb-profile-sub">
              {ownerUser?.email || "owner@evermart.com"}
            </p>
          </div>
        </div>

        {/* Navigation Links */}
        <div className="own-sb-nav-scroll">
          <span className="own-sb-section-label">Workspace</span>

          <nav className="own-sb-nav-list">
            {OWNER_NAV_ITEMS.map((item) => {
              if (item.children && item.children.length > 0) {
                const isExpanded = !!expandedGroups[item.id];
                const isGroupActive = item.children.some((sub) =>
                  sub.activePaths.some((p) => pathname.startsWith(p)),
                );

                return (
                  <div key={item.id}>
                    <button
                      type="button"
                      className={`own-sb-nav-btn own-sb-parent-btn ${
                        isGroupActive ? "own-sb-parent-open-active" : ""
                      }`}
                      onClick={() => handleToggleGroup(item.id)}
                    >
                      <span className="own-sb-nav-icon">{item.icon}</span>
                      <span className="own-sb-nav-label">{item.label}</span>
                      <LuChevronDown
                        size={16}
                        className={`own-sb-chevron ${
                          isExpanded ? "own-sb-chevron-rotated" : ""
                        }`}
                      />
                    </button>

                    {isExpanded && (
                      <div className="own-sb-submenu">
                        {item.children.map((sub) => {
                          const isSubActive = sub.activePaths.some((p) =>
                            pathname.startsWith(p),
                          );

                          return (
                            <button
                              key={sub.id}
                              type="button"
                              className={`own-sb-sub-btn ${
                                isSubActive ? "own-sb-sub-active" : ""
                              }`}
                              onClick={() => handleNavigate(sub.path)}
                            >
                              {sub.icon && (
                                <span className="own-sb-sub-icon">
                                  {sub.icon}
                                </span>
                              )}
                              <span>{sub.label}</span>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              }

              const isItemActive = item.activePaths?.some((p) =>
                pathname.startsWith(p),
              );

              return (
                <button
                  key={item.id}
                  type="button"
                  className={`own-sb-nav-btn ${
                    isItemActive ? "own-sb-active" : ""
                  }`}
                  onClick={() => item.path && handleNavigate(item.path)}
                >
                  <span className="own-sb-nav-icon">{item.icon}</span>
                  <span className="own-sb-nav-label">{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Footer */}
        <div className="own-sb-footer">
          <button
            type="button"
            className="own-sb-logout-btn"
            onClick={handleSignOut}
          >
            <LuLogOut size={17} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>
    </>
  );
}
