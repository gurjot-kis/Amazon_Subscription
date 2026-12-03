import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { LuPhone, LuMail, LuMapPin } from "react-icons/lu";
import { MdDelete, MdModeEdit } from "react-icons/md";
import {
  useDeleteAdminMutation,
  useGetAdminsQuery,
  useToggleAdminStatusMutation,
} from "../../../features/admin/adminApi";
import type { AdminItem } from "../../../features/admin/adminTypes";
import { ConfirmationModal } from "../../../components/common/ConfirmationModal";
import {
  DataTable,
  DataTableStatusToggle,
} from "../../../components/common/DataTable/DataTable";
import type { DataTableColumn } from "../../../components/common/DataTable/DataTable.types";
import { useHeader } from "../../../layout/LayoutContext";
import { resolveMediaUrl } from "../../../config/api";
import "../../../styles/user/UserList.css";

const PAGE_LIMIT = 10;

export default function AdminList(): React.ReactElement {
  const navigate = useNavigate();
  const { setHeaderConfig } = useHeader();

  const [page, setPage] = useState<number>(1);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [searchInput, setSearchInput] = useState<string>("");
  const [search, setSearch] = useState<string>("");
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState<boolean>(false);
  const [selectedAdmin, setSelectedAdmin] = useState<AdminItem | null>(null);

  useEffect(() => {
    setHeaderConfig({
      title: "Admins Management",
      subtitle:
        "View and manage platform admins, access status, and contact details",
    });
  }, [setHeaderConfig]);

  // Debounce search query so server isn't hit on every keystroke
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, 400);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const activeStatusQuery =
    statusFilter === "all" ? undefined : Number(statusFilter);

  // RTK Query with server-side search, status filter, and pagination
  const { data, isLoading, isFetching, isError, error, refetch } =
    useGetAdminsQuery({
      page,
      limit: PAGE_LIMIT,
      status: activeStatusQuery,
      search: search || undefined,
    });

  const [toggleAdminStatus] = useToggleAdminStatusMutation();
  const [deleteAdmin, { isLoading: isDeleting }] = useDeleteAdminMutation();

  const admins = data?.data?.admins ?? [];
  const pagination = data?.data?.pagination;

  const stats = useMemo(() => {
    const active = admins.filter((a) => a.status === 1).length;
    const inactive = admins.filter((a) => a.status === 0).length;
    return { active, inactive, total: pagination?.total ?? admins.length };
  }, [admins, pagination]);

  const handleToggleStatus = async (admin: AdminItem) => {
    const targetId = admin._id || admin.user_id;
    const nextStatus = admin.status === 1 ? 0 : 1;
    setUpdatingId(targetId);

    try {
      await toggleAdminStatus(targetId).unwrap();

      toast.success("Status updated", {
        description: `"${admin.fullName || "Admin"}" is now ${
          nextStatus === 1 ? "Active" : "Inactive"
        }.`,
      });
    } catch (err: any) {
      console.error("Failed to update admin status:", err);
      toast.error("Failed to update status", {
        description:
          err?.data?.message ||
          "Could not update admin status. Please try again.",
      });
    } finally {
      setUpdatingId(null);
    }
  };

  const openDeleteModal = (admin: AdminItem) => {
    setSelectedAdmin(admin);
    setIsDeleteModalOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!selectedAdmin) return;
    const targetId = selectedAdmin._id || selectedAdmin.user_id;
    const adminName = selectedAdmin.fullName || "Admin";

    try {
      await deleteAdmin(targetId).unwrap();
      setIsDeleteModalOpen(false);
      setSelectedAdmin(null);
      toast.success("Admin deleted", {
        description: `"${adminName}" has been successfully removed.`,
      });
    } catch (err: any) {
      console.error("Failed to delete admin:", err);
      toast.error("Failed to delete admin", {
        description:
          err?.data?.message || "Something went wrong. Please try again.",
      });
    }
  };

  const getInitials = (name?: string): string => {
    if (!name || !name.trim()) return "A";

    const words = name.trim().split(/\s+/);
    if (words.length === 1) {
      return words[0].charAt(0).toUpperCase();
    }

    const firstLetter = words[0].charAt(0).toUpperCase();
    const lastLetter = words[words.length - 1].charAt(0).toUpperCase();

    return `${firstLetter}${lastLetter}`;
  };

  const columns: DataTableColumn<AdminItem>[] = [
    {
      key: "fullName",
      header: "Admin",
      isPrimary: true,
      render: (admin) => {
        const imageSrc = admin.profilePicture
          ? resolveMediaUrl(admin.profilePicture)
          : null;

        return (
          <div className="user-table-profile">
            <div className="user-table-avatar-frame">
              {imageSrc ? (
                <img
                  src={imageSrc}
                  alt={admin.fullName || "Admin"}
                  className="user-table-avatar-img"
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                    const fallback = e.currentTarget
                      .nextElementSibling as HTMLElement | null;
                    if (fallback) fallback.style.display = "flex";
                  }}
                />
              ) : null}
              <div
                className="user-table-avatar"
                style={{ display: imageSrc ? "none" : "flex" }}
              >
                {getInitials(admin.fullName)}
              </div>
            </div>

            <div className="user-table-name-wrapper">
              <span className="user-table-name">{admin.fullName || "—"}</span>
              <span className="user-table-subtext d-md-none">
                {admin.email || admin.phone}
              </span>
            </div>
          </div>
        );
      },
    },
    {
      key: "email",
      header: "Email",
      headerClassName: "d-none d-md-table-cell",
      cellClassName: "d-none d-md-table-cell",
      render: (admin) => (
        <span className="user-table-contact-text">
          <LuMail size={14} className="user-table-icon" />
          <span>{admin.email || "—"}</span>
        </span>
      ),
    },
    {
      key: "phone",
      header: "Phone",
      headerClassName: "d-none d-lg-table-cell",
      cellClassName: "d-none d-lg-table-cell",
      render: (admin) => (
        <span className="user-table-contact-text">
          <LuPhone size={14} className="user-table-icon" />
          <span>
            {admin.countryCode ? `${admin.countryCode} - ` : ""}
            {admin.phone || "—"}
          </span>
        </span>
      ),
    },
    {
      key: "address",
      header: "Address",
      headerClassName: "d-none d-xl-table-cell",
      cellClassName: "d-none d-xl-table-cell",
      render: (admin) => (
        <span className="user-table-address-text" title={admin.address}>
          <LuMapPin size={14} className="user-table-icon" />
          <span>{admin.address || "—"}</span>
        </span>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (admin) => {
        const rowId = admin._id || admin.user_id;
        return (
          <div className="user-table-status-wrapper">
            <DataTableStatusToggle
              active={admin.status === 1}
              isUpdating={updatingId === rowId}
              onChange={() => handleToggleStatus(admin)}
            />
          </div>
        );
      },
    },
    {
      key: "actions",
      header: "Actions",
      headerClassName: "text-end",
      cellClassName: "text-end",
      render: (admin) => {
        const targetId = admin._id || admin.user_id;
        return (
          <div className="user-table-actions">
            <button
              type="button"
              className="user-table-action-btn"
              title="Edit"
              onClick={() => navigate(`/owner/admin/${targetId}/edit`)}
            >
              <MdModeEdit color="#1b3a5c" />
            </button>
            <button
              type="button"
              className="user-table-action-btn"
              title="Delete"
              onClick={() => openDeleteModal(admin)}
            >
              <MdDelete color="red" />
            </button>
          </div>
        );
      },
    },
  ];

  return (
    <>
      <div className="user-list-page">
        <DataTable
          statPills={[
            {
              label: `${pagination?.total ?? admins.length} total admins`,
              navy: true,
            },
            { label: `${stats.active} active · this page` },
            { label: `${stats.inactive} inactive · this page` },
          ]}
          columns={columns}
          data={admins}
          getId={(admin) => admin._id || admin.user_id}
          searchValue={searchInput}
          onSearchChange={setSearchInput}
          searchPlaceholder="Search by name, email, or phone..."
          filters={[
            {
              value: statusFilter,
              onChange: (v) => {
                setStatusFilter(v);
                setPage(1);
              },
              options: [
                { value: "all", label: "All Status" },
                { value: "1", label: "Active", badgeDot: "#16a34a" },
                { value: "0", label: "Inactive", badgeDot: "#ef4444" },
              ],
            },
          ]}
          addButtonLabel="Add Admin"
          onAddClick={() => navigate("/owner/admin/add")}
          isLoading={isLoading}
          isFetching={isFetching}
          isError={isError}
          errorMessage={`Couldn't load admins${
            error && "status" in error ? ` (${error.status})` : ""
          }.`}
          onRetry={refetch}
          emptyMessage={
            search
              ? `No admins match "${search}".`
              : "No admins found in records."
          }
          pagination={pagination}
          onPageChange={setPage}
        />
      </div>

      <ConfirmationModal
        isOpen={isDeleteModalOpen}
        onClose={() => {
          setIsDeleteModalOpen(false);
          setSelectedAdmin(null);
        }}
        onConfirm={handleDeleteConfirm}
        isLoading={isDeleting}
        title="Delete Admin"
        message={
          <>
            Are you sure you want to delete{" "}
            <strong>"{selectedAdmin?.fullName || "this admin"}"</strong>? This
            action cannot be undone.
          </>
        }
      />
    </>
  );
}
