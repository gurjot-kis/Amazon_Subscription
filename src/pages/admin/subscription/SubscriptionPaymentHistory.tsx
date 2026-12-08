import React, { useMemo, useState } from "react";
import { useFetchSubscriptionPaymentsQuery } from "../../../features/plan/planApi";
import type {
  SubscriptionPaymentDurationSummary,
  SubscriptionPaymentPackageSummary,
  SubscriptionPaymentRecord,
  SubscriptionPaymentStatus,
} from "../../../features/plan/planTypes";
import { DataTable } from "../../../components/common/DataTable/DataTable";
import type { DataTableColumn } from "../../../components/common/DataTable/DataTable.types";

const PAGE_LIMIT = 10;

interface SubscriptionPaymentHistoryProps {
  activePaymentId?: string | null;
}

const STATUS_META: Record<
  SubscriptionPaymentStatus,
  { label: string; bg: string; color: string; dot: string }
> = {
  paid: {
    label: "Paid",
    bg: "#dcfce7",
    color: "#15803d",
    dot: "#16a34a",
  },
  pending: {
    label: "Pending",
    bg: "#fef9c3",
    color: "#a16207",
    dot: "#eab308",
  },
  failed: {
    label: "Failed",
    bg: "#fee2e2",
    color: "#b91c1c",
    dot: "#ef4444",
  },
  expired: {
    label: "Expired",
    bg: "#f1f5f9",
    color: "#475569",
    dot: "#64748b",
  },
  cancelled: {
    label: "Cancelled",
    bg: "#ffedd5",
    color: "#c2410c",
    dot: "#f97316",
  },
};

const formatCurrency = (amount: number, currency = "INR"): string => {
  try {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency,
      maximumFractionDigits: 2,
    }).format(amount);
  } catch {
    return `${currency} ${amount}`;
  }
};

const formatDate = (value?: string | null): string => {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const getPackageInfo = (
  pkg: SubscriptionPaymentPackageSummary | string,
): { name: string; plan: string } => {
  if (typeof pkg === "object" && pkg !== null) {
    return { name: pkg.name || "—", plan: pkg.plan || "" };
  }
  return { name: "—", plan: "" };
};

const getDurationLabel = (
  duration: SubscriptionPaymentDurationSummary | string,
): string => {
  if (typeof duration === "object" && duration !== null) {
    return duration.label || "—";
  }
  return "—";
};

export default function SubscriptionPaymentHistory({
  activePaymentId = null,
}: SubscriptionPaymentHistoryProps): React.ReactElement {
  const [page, setPage] = useState<number>(1);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [searchInput, setSearchInput] = useState<string>("");

  const { data, isLoading, isFetching, isError, error, refetch } =
    useFetchSubscriptionPaymentsQuery({
      page,
      limit: PAGE_LIMIT,
    });

  const rawPayments = data?.data?.payments ?? [];
  const pagination = data?.data?.pagination;

  const isRecordActive = (record: SubscriptionPaymentRecord): boolean => {
    if (record.status !== "paid") return false;
    if (activePaymentId && record._id === activePaymentId) return true;

    if (!activePaymentId && record.period_end) {
      return new Date(record.period_end).getTime() > Date.now();
    }

    return false;
  };

  const filteredPayments = useMemo(() => {
    const q = searchInput.trim().toLowerCase();

    return rawPayments.filter((item) => {
      if (statusFilter === "active") {
        if (!isRecordActive(item)) return false;
      } else if (statusFilter !== "all" && item.status !== statusFilter) {
        return false;
      }

      if (!q) return true;

      const pkg = getPackageInfo(item.package_id);
      const paymentRef = item.gateway?.payment_ref ?? "";
      const orderRef = item.gateway?.order_ref ?? "";

      return (
        pkg.name.toLowerCase().includes(q) ||
        pkg.plan.toLowerCase().includes(q) ||
        paymentRef.toLowerCase().includes(q) ||
        orderRef.toLowerCase().includes(q)
      );
    });
  }, [rawPayments, statusFilter, searchInput, activePaymentId]);

  const stats = useMemo(() => {
    const paidCount = rawPayments.filter((p) => p.status === "paid").length;
    const failedCount = rawPayments.filter((p) => p.status === "failed").length;
    return {
      total: pagination?.total ?? rawPayments.length,
      paidCount,
      failedCount,
    };
  }, [rawPayments, pagination]);

  const columns: DataTableColumn<SubscriptionPaymentRecord>[] = [
    {
      key: "package",
      header: "Plan",
      isPrimary: true,
      render: (record) => {
        const pkg = getPackageInfo(record.package_id);
        const duration = getDurationLabel(record.duration_id);
        const active = isRecordActive(record);

        return (
          <div className="sub-history__plan">
            <div className="sub-history__plan-title-row">
              <span className="sub-history__plan-name">{pkg.name}</span>
              {active && (
                <span className="sub-history__active-badge">
                  <span className="sub-history__active-dot" />
                  Active
                </span>
              )}
            </div>
            <span className="sub-history__plan-meta">
              {[pkg.plan, duration].filter(Boolean).join(" • ")}
            </span>
          </div>
        );
      },
    },
    {
      key: "amount",
      header: "Amount",
      render: (record) => (
        <span className="sub-history__amount">
          {formatCurrency(record.amount, record.currency)}
        </span>
      ),
    },
    {
      key: "period",
      header: "Validity Period",
      headerClassName: "d-none d-md-table-cell",
      cellClassName: "d-none d-md-table-cell",
      render: (record) =>
        record.period_start || record.period_end ? (
          <span className="sub-history__period">
            {formatDate(record.period_start)} – {formatDate(record.period_end)}
          </span>
        ) : (
          <span>—</span>
        ),
    },
    {
      key: "reference",
      header: "Transaction / Order ID",
      headerClassName: "d-none d-lg-table-cell",
      cellClassName: "d-none d-lg-table-cell",
      render: (record) => {
        const ref =
          record.gateway?.payment_ref || record.gateway?.order_ref || "—";
        const method = record.gateway?.method;

        return (
          <div className="sub-history__ref-wrap">
            <span className="sub-history__ref" title={ref}>
              {ref}
            </span>
            {method && (
              <span className="sub-history__method">
                {method.toUpperCase()}
              </span>
            )}
          </div>
        );
      },
    },
    {
      key: "paidAt",
      header: "Date",
      headerClassName: "d-none d-sm-table-cell",
      cellClassName: "d-none d-sm-table-cell",
      render: (record) => (
        <span>{formatDate(record.paid_at || record.createdAt)}</span>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (record) => {
        const meta = STATUS_META[record.status] ?? STATUS_META.pending;
        return (
          <span
            className="sub-history__status"
            style={{ backgroundColor: meta.bg, color: meta.color }}
            title={record.failure_reason || undefined}
          >
            <span
              className="sub-history__status-dot"
              style={{ backgroundColor: meta.dot }}
            />
            {meta.label}
          </span>
        );
      },
    },
  ];

  return (
    <section className="sub-history" aria-labelledby="sub-history-heading">
      <header className="sub-history__header">
        <h2 id="sub-history-heading" className="sub-history__title">
          Payment History
        </h2>
        <p className="sub-history__subtitle">
          View your past subscription transactions, billing periods, and payment
          statuses
        </p>
      </header>

      <DataTable
        statPills={[
          { label: `${stats.total} total payments`, navy: true },
          { label: `${stats.paidCount} paid · this page` },
          { label: `${stats.failedCount} failed · this page` },
        ]}
        columns={columns}
        data={filteredPayments}
        getId={(row) => row._id}
        searchValue={searchInput}
        onSearchChange={setSearchInput}
        searchPlaceholder="Search by plan, payment ID, or order ID..."
        filters={[
          {
            value: statusFilter,
            onChange: setStatusFilter,
            options: [
              { value: "all", label: "All Status" },
              { value: "active", label: "Active Plan", badgeDot: "#2563eb" },
              { value: "paid", label: "Paid", badgeDot: "#16a34a" },
              { value: "pending", label: "Pending", badgeDot: "#eab308" },
              { value: "failed", label: "Failed", badgeDot: "#ef4444" },
              { value: "expired", label: "Expired", badgeDot: "#64748b" },
              { value: "cancelled", label: "Cancelled", badgeDot: "#f97316" },
            ],
          },
        ]}
        isLoading={isLoading}
        isFetching={isFetching}
        isError={isError}
        errorMessage={`Couldn't load payment history${
          error && "status" in error ? ` (${error.status})` : ""
        }.`}
        onRetry={refetch}
        emptyMessage={
          searchInput.trim() || statusFilter !== "all"
            ? "No payment records match your current filter."
            : "No subscription payment history found yet."
        }
        pagination={pagination}
        onPageChange={setPage}
      />
    </section>
  );
}
