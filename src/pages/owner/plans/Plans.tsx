import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { LuClock, LuListChecks, LuStar } from "react-icons/lu";
import { MdDelete, MdModeEdit } from "react-icons/md";
import {
  useDeletePackageMutation,
  useFetchPackagesQuery,
  useTogglePackageStatusMutation,
} from "../../../features/plan/planApi";
import type {
  PackageStatus,
  PackageType,
  PlanPackage,
} from "../../../features/plan/planTypes";
import { ConfirmationModal } from "../../../components/common/ConfirmationModal";
import {
  DataTable,
  DataTableStatusToggle,
} from "../../../components/common/DataTable/DataTable";
import type { DataTableColumn } from "../../../components/common/DataTable/DataTable.types";
import { useHeader } from "../../../layout/LayoutContext";
import "../../../styles/plan/Plans.css";

const PAGE_LIMIT = 10;

const formatCurrency = (amount: number): string => {
  const num = Number(amount) || 0;
  return `₹${num.toLocaleString("en-IN")}`;
};

const getDurationLabel = (pkg: PlanPackage): string => {
  if (typeof pkg.duration === "object" && pkg.duration !== null) {
    return pkg.duration.label || "—";
  }
  return pkg.duration || "—";
};

export default function Plans(): React.ReactElement {
  const navigate = useNavigate();
  const { setHeaderConfig } = useHeader();

  const [page, setPage] = useState<number>(1);
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [searchInput, setSearchInput] = useState<string>("");
  const [search, setSearch] = useState<string>("");
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState<boolean>(false);
  const [selectedPackage, setSelectedPackage] = useState<PlanPackage | null>(
    null,
  );

  useEffect(() => {
    setHeaderConfig({
      title: "Plans & Packages",
      subtitle:
        "Manage admin and vendor subscription packages, pricing, and durations",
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

  const activeTypeQuery: PackageType | undefined =
    typeFilter === "all" ? undefined : (typeFilter as PackageType);

  const activeStatusQuery: PackageStatus | undefined =
    statusFilter === "all" ? undefined : (statusFilter as PackageStatus);

  // RTK Query with server-side search, packageType/status filters, and pagination[cite: 14]
  const { data, isLoading, isFetching, isError, error, refetch } =
    useFetchPackagesQuery({
      page,
      limit: PAGE_LIMIT,
      packageType: activeTypeQuery,
      status: activeStatusQuery,
      search: search || undefined,
    });

  const [togglePackageStatus] = useTogglePackageStatusMutation();
  const [deletePackage, { isLoading: isDeleting }] = useDeletePackageMutation();

  const packages = data?.data?.packages ?? [];
  const pagination = data?.data?.pagination;

  const stats = useMemo(() => {
    const active = packages.filter((p) => p.status === "active").length;
    const inactive = packages.filter((p) => p.status === "inactive").length;
    return { active, inactive, total: pagination?.total ?? packages.length };
  }, [packages, pagination]);

  const handleToggleStatus = async (pkg: PlanPackage) => {
    const targetId = pkg._id;
    const nextStatus = pkg.status === "active" ? "inactive" : "active";
    setUpdatingId(targetId);

    try {
      await togglePackageStatus(targetId).unwrap();

      toast.success("Status updated", {
        description: `"${pkg.name}" is now ${
          nextStatus === "active" ? "Active" : "Inactive"
        }.`,
      });
    } catch (err: any) {
      console.error("Failed to update package status:", err);
      toast.error("Failed to update status", {
        description:
          err?.data?.message ||
          "Could not update package status. Please try again.",
      });
    } finally {
      setUpdatingId(null);
    }
  };

  const openDeleteModal = (pkg: PlanPackage) => {
    setSelectedPackage(pkg);
    setIsDeleteModalOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!selectedPackage) return;
    const targetId = selectedPackage._id;
    const packageName = selectedPackage.name || "Package";

    try {
      await deletePackage(targetId).unwrap();
      setIsDeleteModalOpen(false);
      setSelectedPackage(null);
      toast.success("Package deleted", {
        description: `"${packageName}" has been successfully removed.`,
      });
    } catch (err: any) {
      console.error("Failed to delete package:", err);
      toast.error("Failed to delete package", {
        description:
          err?.data?.message || "Something went wrong. Please try again.",
      });
    }
  };

  const columns: DataTableColumn<PlanPackage>[] = [
    {
      key: "name",
      header: "Package",
      isPrimary: true,
      render: (pkg) => (
        <div className="plans-name-wrapper">
          <div className="plans-name-row">
            <span className="plans-name">{pkg.name || "—"}</span>
            {pkg.isRecommended && (
              <span className="plans-recommended-badge">
                <LuStar size={11} /> Recommended
              </span>
            )}
          </div>
          <span className="plans-slug">{pkg.plan || "—"}</span>
          <span className="plans-subtext d-md-none">
            {pkg.packageType?.toUpperCase()} · {formatCurrency(pkg.price)}
          </span>
        </div>
      ),
    },
    // {
    //   key: "packageType",
    //   header: "For Role",
    //   headerClassName: "d-none d-md-table-cell",
    //   cellClassName: "d-none d-md-table-cell",
    //   render: (pkg) => {
    //     const isVendor = pkg.packageType === "vendor";
    //     return (
    //       <span
    //         className={`plans-type-badge ${
    //           isVendor ? "plans-type-badge--vendor" : "plans-type-badge--admin"
    //         }`}
    //       >
    //         <span className="plans-type-dot" />
    //         <span className="text-capitalize">{pkg.packageType || "—"}</span>
    //       </span>
    //     );
    //   },
    // },
    {
      key: "duration",
      header: "Duration",
      headerClassName: "d-none d-lg-table-cell",
      cellClassName: "d-none d-lg-table-cell",
      render: (pkg) => (
        <span className="plans-duration-chip">
          <LuClock size={14} className="plans-icon" />
          <span>{getDurationLabel(pkg)}</span>
        </span>
      ),
    },
    {
      key: "price",
      header: "Pricing",
      headerClassName: "d-none d-md-table-cell",
      cellClassName: "d-none d-md-table-cell",
      render: (pkg) => (
        <div className="plans-price-wrapper">
          <span className="plans-price-current">
            {formatCurrency(pkg.price)}
          </span>
          {pkg.compareAtPrice !== null &&
            pkg.compareAtPrice !== undefined &&
            pkg.compareAtPrice > pkg.price && (
              <span className="plans-price-compare">
                {formatCurrency(pkg.compareAtPrice)}
              </span>
            )}
        </div>
      ),
    },
    {
      key: "content",
      header: "Features",
      headerClassName: "d-none d-xl-table-cell",
      cellClassName: "d-none d-xl-table-cell",
      render: (pkg) => {
        const count = Array.isArray(pkg.content) ? pkg.content.length : 0;
        return (
          <span className="plans-features-pill">
            <LuListChecks size={14} className="plans-icon" />
            <span>
              {count} {count === 1 ? "point" : "points"}
            </span>
          </span>
        );
      },
    },
    {
      key: "status",
      header: "Status",
      render: (pkg) => (
        <div className="plans-status-wrapper">
          <DataTableStatusToggle
            active={pkg.status === "active"}
            isUpdating={updatingId === pkg._id}
            onChange={() => handleToggleStatus(pkg)}
          />
        </div>
      ),
    },
    {
      key: "actions",
      header: "Actions",
      headerClassName: "text-end",
      cellClassName: "text-end",
      render: (pkg) => (
        <div className="plans-actions">
          <button
            type="button"
            className="plans-action-btn plans-action-btn--edit"
            title="Edit"
            onClick={() => navigate(`/owner/plans/${pkg._id}/edit`)}
          >
            <MdModeEdit color="#1b3a5c" size={16} />
          </button>
          <button
            type="button"
            className="plans-action-btn plans-action-btn--delete"
            title="Delete"
            onClick={() => openDeleteModal(pkg)}
          >
            <MdDelete color="#dc2626" size={16} />
          </button>
        </div>
      ),
    },
  ];

  return (
    <>
      <div className="plans-page">
        <DataTable
          statPills={[
            {
              label: `${pagination?.total ?? packages.length} total plans`,
              navy: true,
            },
            { label: `${stats.active} active · this page` },
            { label: `${stats.inactive} inactive · this page` },
          ]}
          columns={columns}
          data={packages}
          getId={(pkg) => pkg._id}
          searchValue={searchInput}
          onSearchChange={setSearchInput}
          searchPlaceholder="Search by name or plan slug..."
          filters={[
            // {
            //   value: typeFilter,
            //   onChange: (v) => {
            //     setTypeFilter(v);
            //     setPage(1);
            //   },
            //   options: [
            //     { value: "all", label: "All Types" },
            //     { value: "admin", label: "Admin" },
            //     { value: "vendor", label: "Vendor" },
            //   ],
            // },
            {
              value: statusFilter,
              onChange: (v) => {
                setStatusFilter(v);
                setPage(1);
              },
              options: [
                { value: "all", label: "All Status" },
                { value: "active", label: "Active", badgeDot: "#16a34a" },
                { value: "inactive", label: "Inactive", badgeDot: "#ef4444" },
              ],
            },
          ]}
          addButtonLabel="Add Plan"
          onAddClick={() => navigate("/owner/plans/add")}
          isLoading={isLoading}
          isFetching={isFetching}
          isError={isError}
          errorMessage={`Couldn't load plans${
            error && "status" in error ? ` (${error.status})` : ""
          }.`}
          onRetry={refetch}
          emptyMessage={
            search
              ? `No plans match "${search}".`
              : "No plans found in records."
          }
          pagination={pagination}
          onPageChange={setPage}
        />
      </div>

      <ConfirmationModal
        isOpen={isDeleteModalOpen}
        onClose={() => {
          setIsDeleteModalOpen(false);
          setSelectedPackage(null);
        }}
        onConfirm={handleDeleteConfirm}
        isLoading={isDeleting}
        title="Delete Plan"
        message={
          <>
            Are you sure you want to delete{" "}
            <strong>"{selectedPackage?.name || "this plan"}"</strong>? This
            action cannot be undone.
          </>
        }
      />
    </>
  );
}
