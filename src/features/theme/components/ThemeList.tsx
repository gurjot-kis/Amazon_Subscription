import { useEffect, useState } from "react";
import { generatePath, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { MdDelete, MdModeEdit, MdPalette, MdStorefront } from "react-icons/md";
import { FiEye } from "react-icons/fi";
import {
  useDeleteThemeMutation,
  useGetThemesQuery,
  useToggleThemeStatusMutation,
} from "../themeApi";
import type { ThemeListItem, ThemePanel } from "../themeTypes";
import { ConfirmationModal } from "../../../components/common/ConfirmationModal";
import {
  DataTable,
  DataTableStatusToggle,
} from "../../../components/common/DataTable/DataTable";
import type { DataTableColumn } from "../../../components/common/DataTable/DataTable.types";
import { useHeader } from "../../../layout/LayoutContext";
import { ROUTES, VENDOR_ROUTES } from "../../../routes";
import "../../../styles/theme/ThemeList.css";

const PAGE_LIMIT = 10;
const ASSET_URL = (import.meta.env.VITE_API_ASSET_URL as string) || "";
const SWATCHES = ["primary", "secondary", "accent"] as const;

const getName = (theme: ThemeListItem) =>
  theme.is_default ? "Default Theme" : theme.store_name || "Unnamed store";

const getErrorMessage = (error: unknown) =>
  (error as { data?: { message?: string } })?.data?.message ||
  "Something went wrong. Please try again.";

const ThemeList = ({ panel }: { panel: ThemePanel }) => {
  const [page, setPage] = useState(1);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [selectedTheme, setSelectedTheme] = useState<ThemeListItem | null>(
    null,
  );

  const navigate = useNavigate();
  const { setHeaderConfig } = useHeader();
  const routes = panel === "admin" ? ROUTES : VENDOR_ROUTES;

  useEffect(() => {
    setHeaderConfig({ title: "Store Themes" });
  }, [setHeaderConfig]);

  const { data, isLoading, isFetching, isError, error, refetch } =
    useGetThemesQuery({ panel, page, limit: PAGE_LIMIT });

  const [toggleStatus] = useToggleThemeStatusMutation();
  const [deleteTheme, { isLoading: isDeleting }] = useDeleteThemeMutation();

  const themes = data?.data ?? [];
  const pagination = data?.pagination;

  // Vendors can only view the default theme
  const isReadOnly = (theme: ThemeListItem) =>
    panel === "vendor" && theme.is_default;

  const handleToggleStatus = async (theme: ThemeListItem) => {
    setUpdatingId(theme._id);
    try {
      const res = await toggleStatus({ panel, themeId: theme._id }).unwrap();
      toast.success(res.message);
    } catch (err) {
      toast.error("Failed to update status", {
        description: getErrorMessage(err),
      });
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!selectedTheme) return;
    const themeName = getName(selectedTheme);
    try {
      await deleteTheme({ panel, themeId: selectedTheme._id }).unwrap();
      setSelectedTheme(null);
      if (themes.length === 1 && page > 1) setPage(page - 1);
      toast.success("Theme deleted", {
        description: `"${themeName}" has been successfully removed.`,
      });
    } catch (err) {
      toast.error("Failed to delete theme", {
        description: getErrorMessage(err),
      });
    }
  };

  const columns: DataTableColumn<ThemeListItem>[] = [
    {
      key: "store_name",
      header: "Theme",
      isPrimary: true,
      render: (theme) => {
        const logo = theme.branding?.logo;
        const logoUrl = logo
          ? logo.startsWith("http")
            ? logo
            : `${ASSET_URL}${logo}`
          : null;

        return (
          <div className="themelist-info">
            <span className="themelist-thumb">
              {logoUrl ? (
                <img src={logoUrl} alt="" />
              ) : theme.is_default ? (
                <MdPalette size={22} />
              ) : (
                <MdStorefront size={22} />
              )}
            </span>
            <div>
              <div className="themelist-name">{getName(theme)}</div>
              <div className="themelist-subtext">
                {theme.is_default
                  ? "Used by stores without their own theme"
                  : "Custom store theme"}
              </div>
            </div>
          </div>
        );
      },
    },
    {
      key: "colors",
      header: "Colors",
      render: (theme) => (
        <div className="themelist-swatches">
          {SWATCHES.map((key) => {
            const color = theme.colors?.[key];
            return (
              <span
                key={key}
                className={`themelist-swatch ${color ? "" : "themelist-swatch--empty"}`}
                style={color ? { backgroundColor: color } : undefined}
                title={`${key}: ${color ?? "inherited"}`}
              />
            );
          })}
        </div>
      ),
    },
    {
      key: "is_active",
      header: "Status",
      render: (theme) =>
        isReadOnly(theme) ? (
          <span className="themelist-subtext">
            {theme.is_active ? "Active" : "Inactive"}
          </span>
        ) : (
          <DataTableStatusToggle
            active={theme.is_active}
            isUpdating={updatingId === theme._id}
            onChange={() => handleToggleStatus(theme)}
          />
        ),
    },
    {
      key: "updatedAt",
      header: "Last Updated",
      headerClassName: "d-none d-md-table-cell",
      cellClassName: "d-none d-md-table-cell",
      render: (theme) => (
        <span className="themelist-subtext">
          {theme.updatedAt
            ? new Date(theme.updatedAt).toLocaleDateString("en-IN")
            : "—"}
        </span>
      ),
    },
    {
      key: "actions",
      header: "Actions",
      headerClassName: "text-end",
      cellClassName: "text-end",
      render: (theme) => (
        <div className="themelist-actions">
          <button
            type="button"
            className="themelist-icon-btn"
            title={isReadOnly(theme) ? "View" : "Edit"}
            onClick={() =>
              navigate(generatePath(routes.editTheme, { themeId: theme._id }))
            }
          >
            {isReadOnly(theme) ? <FiEye /> : <MdModeEdit color="#1b3a5c" />}
          </button>
          {!isReadOnly(theme) && (
            <button
              type="button"
              className="themelist-icon-btn"
              title="Delete"
              onClick={() => setSelectedTheme(theme)}
            >
              <MdDelete color="red" />
            </button>
          )}
        </div>
      ),
    },
  ];

  return (
    <>
      <DataTable
        statPills={[
          { label: `${pagination?.total ?? themes.length} total`, navy: true },
        ]}
        columns={columns}
        data={themes}
        getId={(theme) => theme._id}
        addButtonLabel="Add Theme"
        onAddClick={() => navigate(routes.addTheme)}
        isLoading={isLoading}
        isFetching={isFetching}
        isError={isError}
        errorMessage={`Couldn't load themes${
          error && "status" in error ? ` (${error.status})` : ""
        }.`}
        onRetry={refetch}
        emptyMessage="No themes yet."
        pagination={pagination}
        onPageChange={setPage}
      />

      <ConfirmationModal
        isOpen={!!selectedTheme}
        onClose={() => setSelectedTheme(null)}
        onConfirm={handleDeleteConfirm}
        isLoading={isDeleting}
        title="Delete Theme"
        message={
          <>
            Are you sure you want to delete the theme for{" "}
            <strong>"{selectedTheme && getName(selectedTheme)}"</strong>?
          </>
        }
      />
    </>
  );
};

export default ThemeList;
