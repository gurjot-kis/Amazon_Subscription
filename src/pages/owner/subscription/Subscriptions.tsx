import React, { useEffect, useMemo, useState } from "react";
import {
  LuCalendarClock,
  LuCircleCheck,
  LuCirclePlus,
  LuClock,
  LuCreditCard,
  LuHash,
  LuIndianRupee,
} from "react-icons/lu";
import { useGetAdminSubscriptionsQuery } from "../../../features/subscription/subscriptionApi";
import type { AdminSubscriptionItem } from "../../../features/subscription/subscriptionTypes";
import { DataTable } from "../../../components/common/DataTable/DataTable";
import type { DataTableColumn } from "../../../components/common/DataTable/DataTable.types";
import { useHeader } from "../../../layout/LayoutContext";
import { resolveMediaUrl } from "../../../config/api";
import ManualPlanPurchaseModal from "../../../components/common/ManualPlanPurchaseModal";
import UpdateTransactionIdModal from "../../../components/common/UpdateTransactionIdModal";
import "../../../styles/plan/ownersubscription.css";

const PAGE_LIMIT = 10;

const Subscriptions = (): React.ReactElement => {
  const { setHeaderConfig } = useHeader();

  const [page, setPage] = useState<number>(1);
  const [searchInput, setSearchInput] = useState<string>("");
  const [search, setSearch] = useState<string>("");
  const [selectedAdmin, setSelectedAdmin] =
    useState<AdminSubscriptionItem | null>(null);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [txTargetAdmin, setTxTargetAdmin] =
    useState<AdminSubscriptionItem | null>(null);
  const [isTxModalOpen, setIsTxModalOpen] = useState<boolean>(false);

  useEffect(() => {
    setHeaderConfig({
      title: "Admin Subscriptions",
      subtitle:
        "Manage admin subscriptions, active plans, payment references, and manual plan activations",
    });
  }, [setHeaderConfig]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, 400);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const { data, isLoading, isFetching, isError, error, refetch } =
    useGetAdminSubscriptionsQuery({
      page,
      limit: PAGE_LIMIT,
      search: search || undefined,
    });

  const admins = data?.data?.admins ?? [];
  const pagination = data?.data?.pagination;

  const stats = useMemo(() => {
    const subscribed = admins.filter((a) => a.is_active && a.plan).length;
    const noPlanYet = admins.length - subscribed;
    return {
      subscribed,
      noPlanYet,
      total: pagination?.total ?? admins.length,
    };
  }, [admins, pagination]);

  const handleOpenManualModal = (admin: AdminSubscriptionItem) => {
    setSelectedAdmin(admin);
    setIsModalOpen(true);
  };

  const handleCloseManualModal = () => {
    setIsModalOpen(false);
    setSelectedAdmin(null);
  };

  const handleOpenTxModal = (admin: AdminSubscriptionItem) => {
    setTxTargetAdmin(admin);
    setIsTxModalOpen(true);
  };

  const handleCloseTxModal = () => {
    setIsTxModalOpen(false);
    setTxTargetAdmin(null);
  };

  const getInitials = (name?: string): string => {
    if (!name || !name.trim()) return "A";

    const words = name.trim().split(/\s+/);
    if (words.length === 1) {
      return words[0].charAt(0).toUpperCase();
    }

    return `${words[0].charAt(0).toUpperCase()}${words[words.length - 1]
      .charAt(0)
      .toUpperCase()}`;
  };

  const formatDate = (dateStr?: string | null): string => {
    if (!dateStr) return "—";
    const parsed = new Date(dateStr);
    if (Number.isNaN(parsed.getTime())) return "—";
    return parsed.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const getTransactionId = (item: AdminSubscriptionItem): string | null => {
    const payment = item.payment;
    if (!payment) return null;

    return (
      payment.payment_ref?.trim() ||
      payment.gateway?.payment_ref?.trim() ||
      payment.order_id?.trim() ||
      null
    );
  };

  const columns: DataTableColumn<AdminSubscriptionItem>[] = [
    {
      key: "admin_name",
      header: "Admin",
      isPrimary: true,
      render: (item) => {
        const imageSrc = item.profile_image
          ? resolveMediaUrl(item.profile_image)
          : null;
        const isSubscribed = Boolean(item.is_active && item.plan);

        return (
          <div className="owner-subscription-profile">
            <div className="owner-subscription-avatar-frame">
              {imageSrc ? (
                <img
                  src={imageSrc}
                  alt={item.admin_name || "Admin"}
                  className="owner-subscription-avatar-img"
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                    const fallback = e.currentTarget
                      .nextElementSibling as HTMLElement | null;
                    if (fallback) fallback.style.display = "flex";
                  }}
                />
              ) : null}
              <div
                className="owner-subscription-avatar"
                style={{ display: imageSrc ? "none" : "flex" }}
              >
                {getInitials(item.admin_name)}
              </div>
            </div>

            <div className="owner-subscription-name-block">
              <div className="owner-subscription-name-row">
                <span className="owner-subscription-name">
                  {item.admin_name || "—"}
                </span>
                <span
                  className={`owner-subscription-badge ${
                    isSubscribed
                      ? "owner-subscription-badge--subscribed"
                      : "owner-subscription-badge--no-plan"
                  }`}
                >
                  {isSubscribed ? (
                    <>
                      <LuCircleCheck size={12} />
                      <span>Subscribed</span>
                    </>
                  ) : (
                    <>
                      <LuClock size={12} />
                      <span>No Plan Yet</span>
                    </>
                  )}
                </span>
              </div>
              <span className="owner-subscription-subtext d-md-none">
                {item.plan?.name || "Awaiting plan activation"}
              </span>
            </div>
          </div>
        );
      },
    },
    {
      key: "plan",
      header: "Plan",
      headerClassName: "d-none d-md-table-cell",
      cellClassName: "d-none d-md-table-cell",
      render: (item) =>
        item.plan ? (
          <div className="owner-subscription-plan">
            <span className="owner-subscription-plan-pill">
              {item.plan.name}
            </span>
            <span className="owner-subscription-plan-price">
              <LuIndianRupee size={13} />
              <span>{item.plan.price.toLocaleString("en-IN")}</span>
            </span>
          </div>
        ) : (
          <span className="owner-subscription-muted">No Plan Yet</span>
        ),
    },
    {
      key: "payment",
      header: "Payment",
      headerClassName: "d-none d-lg-table-cell",
      cellClassName: "d-none d-lg-table-cell",
      render: (item) =>
        item.payment ? (
          <div className="owner-subscription-payment">
            <span className="owner-subscription-payment-top">
              <LuCreditCard size={13} className="owner-subscription-icon" />
              <span className="owner-subscription-provider">
                {item.payment.provider}
              </span>
            </span>
            {item.payment.method ? (
              <span className="owner-subscription-method-badge">
                {item.payment.method.replaceAll("_", " ")}
              </span>
            ) : null}
          </div>
        ) : (
          <span className="owner-subscription-muted">—</span>
        ),
    },

    {
      key: "transaction_id",
      header: "Transaction ID",
      headerClassName: "d-none d-lg-table-cell",
      cellClassName: "d-none d-lg-table-cell",
      render: (item) => {
        const txId = getTransactionId(item);
        return txId ? (
          <span className="owner-subscription-tx-code" title={txId}>
            <LuHash size={13} className="owner-subscription-icon" />
            <span className="owner-subscription-tx-value">{txId}</span>
          </span>
        ) : (
          <span className="owner-subscription-muted">—</span>
        );
      },
    },

    {
      key: "subscription_expires_at",
      header: "Expires On",
      headerClassName: "d-none d-xl-table-cell",
      cellClassName: "d-none d-xl-table-cell",
      render: (item) => (
        <span className="owner-subscription-expiry">
          <LuCalendarClock size={14} className="owner-subscription-icon" />
          <span>{formatDate(item.subscription_expires_at)}</span>
        </span>
      ),
    },
    {
      key: "actions",
      header: "Action",
      headerClassName: "text-end",
      cellClassName: "text-end",
      render: (item) => (
        <div className="owner-subscription-actions">
          <button
            type="button"
            className="owner-subscription-action-btn"
            onClick={() => handleOpenManualModal(item)}
          >
            <LuCirclePlus size={15} />
            <span>
              {item.plan ? "Renew / Change Plan" : "Manual Plan Purchase"}
            </span>
          </button>
          <button
            type="button"
            className="owner-subscription-tx-btn"
            disabled={!item.payment?._id}
            title={
              item.payment?._id
                ? "Add or update transaction ID"
                : "No payment available"
            }
            onClick={() => handleOpenTxModal(item)}
          >
            <LuHash size={14} />
            <span>
              {item.payment?.payment_ref || item.payment?.gateway?.payment_ref
                ? "Update Transaction ID"
                : "Add Transaction ID"}
            </span>{" "}
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="owner-subscription-page">
      <DataTable
        statPills={[
          {
            label: `${stats.total} total admins`,
            navy: true,
          },
          { label: `${stats.subscribed} subscribed · this page` },
          { label: `${stats.noPlanYet} no plan yet · this page` },
        ]}
        columns={columns}
        data={admins}
        getId={(item) => item._id}
        searchValue={searchInput}
        onSearchChange={setSearchInput}
        searchPlaceholder="Search by admin name..."
        isLoading={isLoading}
        isFetching={isFetching}
        isError={isError}
        errorMessage={`Couldn't load admin subscriptions${
          error && "status" in error ? ` (${error.status})` : ""
        }.`}
        onRetry={refetch}
        emptyMessage={
          search
            ? `No admin subscriptions match "${search}".`
            : "No admin subscriptions found."
        }
        pagination={pagination}
        onPageChange={setPage}
      />

      <ManualPlanPurchaseModal
        isOpen={isModalOpen}
        admin={selectedAdmin}
        onClose={handleCloseManualModal}
        onSuccess={refetch}
      />

      <UpdateTransactionIdModal
        isOpen={isTxModalOpen}
        admin={txTargetAdmin}
        onClose={handleCloseTxModal}
        onSuccess={refetch}
      />
    </div>
  );
};

export default Subscriptions;
