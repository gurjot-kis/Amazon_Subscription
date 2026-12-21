import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useHeader } from "../../layout/LayoutContext";
// adjust this path to where your dashboardApi file lives
import { useGetOwnerDashboardQuery } from "../../features/dashboard/dashboardApi";
import "../../styles/dashboard/admin_dashboard.css";

const Icons = {
  Admins: () => (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  ),
  Subscriptions: () => (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect width="20" height="14" x="2" y="5" rx="2" />
      <line x1="2" x2="22" y1="10" y2="10" />
    </svg>
  ),
  TrendUp: () => (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{ width: 12, height: 12 }}
    >
      <polyline points="22 7 13.5 15.5 8.5 10.5 2 17" />
      <polyline points="16 7 22 7 22 13" />
    </svg>
  ),
};

const OwnerDashboard: React.FC = () => {
  const navigate = useNavigate();
  const { setHeaderConfig } = useHeader();

  const { data, isLoading, isError, refetch } = useGetOwnerDashboardQuery();
  const stats = data?.data;

  useEffect(() => {
    setHeaderConfig({
      title: "Owner Dashboard",
      subtitle: "Manage your admins and monitor active subscriptions",
    });
  }, [setHeaderConfig]);

  const cards = [
    {
      id: "admins",
      title: "Total Admins",
      value: (stats?.totalAdmins ?? 0).toLocaleString(),
      variant: "earnings",
      icon: <Icons.Admins />,
      badge: "Active",
      caption: "Registered admin accounts",
      navigatePath: "admin/list",
    },
    {
      id: "subscriptions",
      title: "Admin Subscriptions",
      value: (stats?.subscribedAdmins ?? 0).toLocaleString(),
      variant: "orders",
      icon: <Icons.Subscriptions />,
      badge: "Subscribed",
      caption: `${(stats?.unsubscribedAdmins ?? 0).toLocaleString()} not subscribed`,
      navigatePath: "subscription/list",
    },
  ];

  if (isError) {
    return (
      <div className="db-grid">
        <div className="db-stat-card">
          <h4 className="db-card-title">Unable to load dashboard data</h4>
          <button
            type="button"
            className="db-card-badge"
            style={{ cursor: "pointer", marginTop: 12 }}
            onClick={() => refetch()}
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="db-grid">
      {cards.map((card) => {
        if (isLoading) {
          return (
            <div key={card.id} className="db-stat-card">
              <div className="db-card-header">
                <div>
                  <div className="db-card-skeleton db-card-skeleton--title" />
                  <div className="db-card-skeleton db-card-skeleton--val" />
                </div>
                <div className="db-card-skeleton db-card-skeleton--icon" />
              </div>
            </div>
          );
        }

        return (
          <div
            key={card.id}
            className={`db-stat-card db-stat-card--${card.variant}`}
            style={{ cursor: card.navigatePath ? "pointer" : "default" }}
            onClick={() => {
              if (card.navigatePath) {
                navigate(`/owner/${card.navigatePath}`);
              }
            }}
          >
            <div className="db-card-header">
              <div>
                <h4 className="db-card-title">{card.title}</h4>
                <p className="db-card-value">{card.value}</p>
              </div>
              <div className="db-card-icon">{card.icon}</div>
            </div>

            <div className="db-card-footer">
              <span className="db-card-badge">
                <Icons.TrendUp />
                {card.badge}
              </span>
              <span className="db-card-caption">{card.caption}</span>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default OwnerDashboard;
