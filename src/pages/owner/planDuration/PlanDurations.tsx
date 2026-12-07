import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { LuClock } from "react-icons/lu";
import { MdDelete, MdModeEdit } from "react-icons/md";
import {
  useDeletePlanDurationMutation,
  useFetchPlanDurationsQuery,
  useTogglePlanDurationStatusMutation,
} from "../../../features/plan/planApi";
import type {
  PlanDuration,
  PlanDurationType,
} from "../../../features/plan/planTypes";
import { ConfirmationModal } from "../../../components/common/ConfirmationModal";
import {
  DataTable,
  DataTableStatusToggle,
} from "../../../components/common/DataTable/DataTable";
import type { DataTableColumn } from "../../../components/common/DataTable/DataTable.types";
import { useHeader } from "../../../layout/LayoutContext";
import "../../../styles/plan/PlanDurations.css";

const PAGE_LIMIT = 10;

const TYPE_BADGE_CONFIG: Record<
  PlanDurationType,
  { label: string; className: string }
> = {
  day: {
    label: "Day",
    className: "plan-duration-type-badge--day",
  },
  month: {
    label: "Month",
    className: "plan-duration-type-badge--month",
  },
  year: {
    label: "Year",
    className: "plan-duration-type-badge--year",
  },
};

const formatBreakdown = (item: PlanDuration): string => {
  const parts: string[] = [];
  if (item.years > 0) {
    parts.push(`${item.years} ${item.years === 1 ? "year" : "years"}`);
  }
  if (item.months > 0) {
    parts.push(`${item.months} ${item.months === 1 ? "month" : "months"}`);
  }
  if (item.days > 0) {
    parts.push(`${item.days} ${item.days === 1 ? "day" : "days"}`);
  }
  return parts.length > 0 ? parts.join(", ") : "—";
};

export default function PlanDurations(): React.ReactElement {
  const navigate = useNavigate();
  const { setHeaderConfig } = useHeader();

  const [page, setPage] = useState<number>(1);
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [searchInput, setSearchInput] = useState<string>("");
  const [search, setSearch] = useState<string>("");
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState<boolean>(false);
  const [selectedDuration, setSelectedDuration] = useState<PlanDuration | null>(
    null,
  );

  useEffect(() => {
    setHeaderConfig({
      title: "Plan Durations",
      subtitle:
        "Manage flexible day, month, and year durations for subscription plans",
    });
  }, [setHeaderConfig]);

  // Debounce search query so server isn't hit on every keystroke[cite: 14]
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, 400);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const activeTypeQuery: PlanDurationType | undefined =
    typeFilter === "all" ? undefined : (typeFilter as PlanDurationType);

  const activeStatusQuery: boolean | undefined =
    statusFilter === "all" ? undefined : statusFilter === "true";

  // RTK Query with server-side search, type/status filters, and pagination[cite: 14]
  const { data, isLoading, isFetching, isError, error, refetch } =
    useFetchPlanDurationsQuery({
      page,
      limit: PAGE_LIMIT,
      type: activeTypeQuery,
      isActive: activeStatusQuery,
      search: search || undefined,
    });

  const [togglePlanDurationStatus] = useTogglePlanDurationStatusMutation();
  const [deletePlanDuration, { isLoading: isDeleting }] =
    useDeletePlanDurationMutation();

  const durations = data?.data?.durations ?? [];
  const pagination = data?.data?.pagination;

  const stats = useMemo(() => {
    const active = durations.filter((d) => d.isActive).length;
    const inactive = durations.filter((d) => !d.isActive).length;
    return { active, inactive, total: pagination?.total ?? durations.length };
  }, [durations, pagination]);

  const handleToggleStatus = async (item: PlanDuration) => {
    const targetId = item._id;
    const nextActive = !item.isActive;
    setUpdatingId(targetId);

    try {
      await togglePlanDurationStatus(targetId).unwrap();

      toast.success("Status updated", {
        description: `"${item.label}" is now ${
          nextActive ? "Active" : "Inactive"
        }.`,
      });
    } catch (err: any) {
      console.error("Failed to update plan duration status:", err);
      toast.error("Failed to update status", {
        description:
          err?.data?.message ||
          "Could not update plan duration status. Please try again.",
      });
    } finally {
      setUpdatingId(null);
    }
  };

  const openDeleteModal = (item: PlanDuration) => {
    setSelectedDuration(item);
    setIsDeleteModalOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!selectedDuration) return;
    const targetId = selectedDuration._id;
    const durationLabel = selectedDuration.label || "Plan duration";

    try {
      await deletePlanDuration(targetId).unwrap();
      setIsDeleteModalOpen(false);
      setSelectedDuration(null);
      toast.success("Plan duration deleted", {
        description: `"${durationLabel}" has been successfully removed.`,
      });
    } catch (err: any) {
      console.error("Failed to delete plan duration:", err);
      toast.error("Failed to delete plan duration", {
        description:
          err?.data?.message || "Something went wrong. Please try again.",
      });
    }
  };

  const columns: DataTableColumn<PlanDuration>[] = [
    {
      key: "label",
      header: "Duration Label",
      isPrimary: true,
      render: (item) => (
        <div className="plan-duration-name-wrapper">
          <span className="plan-duration-name">{item.label || "—"}</span>
          <span className="plan-duration-subtext d-md-none">
            {item.type ? item.type.toUpperCase() : "—"} · {item.totalDays} days
          </span>
        </div>
      ),
    },
    {
      key: "type",
      header: "Type",
      render: (item) => {
        const badge = TYPE_BADGE_CONFIG[item.type] ?? {
          label: item.type || "—",
          className: "plan-duration-type-badge--month",
        };

        return (
          <span className={`plan-duration-type-badge ${badge.className}`}>
            <span className="plan-duration-type-dot" />
            <span>{badge.label}</span>
          </span>
        );
      },
    },
    {
      key: "breakdown",
      header: "Breakdown",
      headerClassName: "d-none d-lg-table-cell",
      cellClassName: "d-none d-lg-table-cell",
      render: (item) => (
        <span className="plan-duration-breakdown-text">
          <LuClock size={14} className="plan-duration-icon" />
          <span>{formatBreakdown(item)}</span>
        </span>
      ),
    },
    {
      key: "totals",
      header: "Totals",
      render: (item) => (
        <div className="plan-duration-totals-group">
          <span
            className="plan-duration-total-pill plan-duration-total-pill--months"
            title="Total Months"
          >
            <span className="plan-duration-total-value">
              {item.totalMonths}
            </span>
            <span className="plan-duration-total-unit">mo</span>
          </span>
          <span
            className="plan-duration-total-pill plan-duration-total-pill--days"
            title="Total Days"
          >
            <span className="plan-duration-total-value">{item.totalDays}</span>
            <span className="plan-duration-total-unit">days</span>
          </span>
        </div>
      ),
    },
    {
      key: "isActive",
      header: "Status",
      render: (item) => (
        <div className="plan-duration-status-wrapper">
          <DataTableStatusToggle
            active={Boolean(item.isActive)}
            isUpdating={updatingId === item._id}
            onChange={() => handleToggleStatus(item)}
          />
        </div>
      ),
    },
    {
      key: "actions",
      header: "Actions",
      headerClassName: "text-end",
      cellClassName: "text-end",
      render: (item) => (
        <div className="plan-duration-actions">
          <button
            type="button"
            className="plan-duration-action-btn plan-duration-action-btn--edit"
            title="Edit"
            onClick={() => navigate(`/owner/plan-durations/${item._id}/edit`)}
          >
            <MdModeEdit color="#1b3a5c" size={16} />
          </button>
          <button
            type="button"
            className="plan-duration-action-btn plan-duration-action-btn--delete"
            title="Delete"
            onClick={() => openDeleteModal(item)}
          >
            <MdDelete color="#dc2626" size={16} />
          </button>
        </div>
      ),
    },
  ];

  return (
    <>
      <div className="plan-duration-page">
        <DataTable
          statPills={[
            {
              label: `${pagination?.total ?? durations.length} total durations`,
              navy: true,
            },
            { label: `${stats.active} active · this page` },
            { label: `${stats.inactive} inactive · this page` },
          ]}
          columns={columns}
          data={durations}
          getId={(item) => item._id}
          searchValue={searchInput}
          onSearchChange={setSearchInput}
          searchPlaceholder="Search by label or type..."
          filters={[
            {
              value: typeFilter,
              onChange: (v) => {
                setTypeFilter(v);
                setPage(1);
              },
              options: [
                { value: "all", label: "All Types" },
                { value: "day", label: "Day" },
                { value: "month", label: "Month" },
                { value: "year", label: "Year" },
              ],
            },
            {
              value: statusFilter,
              onChange: (v) => {
                setStatusFilter(v);
                setPage(1);
              },
              options: [
                { value: "all", label: "All Status" },
                { value: "true", label: "Active", badgeDot: "#16a34a" },
                { value: "false", label: "Inactive", badgeDot: "#ef4444" },
              ],
            },
          ]}
          addButtonLabel="Add Duration"
          onAddClick={() => navigate("/owner/plan-durations/add")}
          isLoading={isLoading}
          isFetching={isFetching}
          isError={isError}
          errorMessage={`Couldn't load plan durations${
            error && "status" in error ? ` (${error.status})` : ""
          }.`}
          onRetry={refetch}
          emptyMessage={
            search
              ? `No plan durations match "${search}".`
              : "No plan durations found in records."
          }
          pagination={pagination}
          onPageChange={setPage}
        />
      </div>

      <ConfirmationModal
        isOpen={isDeleteModalOpen}
        onClose={() => {
          setIsDeleteModalOpen(false);
          setSelectedDuration(null);
        }}
        onConfirm={handleDeleteConfirm}
        isLoading={isDeleting}
        title="Delete Plan Duration"
        message={
          <>
            Are you sure you want to delete{" "}
            <strong>"{selectedDuration?.label || "this duration"}"</strong>?
            This action cannot be undone.
          </>
        }
      />
    </>
  );
}
