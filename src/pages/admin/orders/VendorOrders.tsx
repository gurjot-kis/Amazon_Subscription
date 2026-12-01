import React, { useEffect, useState } from "react";
import { generatePath, useNavigate, useParams } from "react-router-dom";
import {
  FiEye,
  FiShoppingBag,
  FiCheckCircle,
  FiPackage,
  FiTruck,
  FiXCircle,
  FiArrowLeft,
} from "react-icons/fi";
import { LuPhone, LuMapPin } from "react-icons/lu";

import { useGetAdminVendorOrdersQuery } from "../../../features/order/orderApi";
import type { Order, OrderStatus } from "../../../features/order/orderTypes";
import { DataTable } from "../../../components/common/DataTable/DataTable";
import type { DataTableColumn } from "../../../components/common/DataTable/DataTable.types";
import { useHeader } from "../../../layout/LayoutContext";
import { ROUTES } from "../../../routes";
import "../../../styles/order/OrderList.css";

const PAGE_LIMIT = 10;
const ASSET_URL = import.meta.env.VITE_API_ASSET_URL as string;

const resolveImage = (path?: string | null) => {
  if (!path) return null;
  return path.startsWith("http") ? path : `${ASSET_URL}${path}`;
};

type StatusConfig = {
  label: string;
  className: string;
  dot: string;
  icon: React.FC<{ size?: number }>;
};

const ORDER_STATUS_CONFIG: Partial<Record<OrderStatus, StatusConfig>> = {
  placed: {
    label: "Placed",
    className: "ol-s--blue",
    dot: "#2563eb",
    icon: FiShoppingBag,
  },
  confirmed: {
    label: "Confirmed",
    className: "ol-s--indigo",
    dot: "#4f46e5",
    icon: FiCheckCircle,
  },
  packed: {
    label: "Packed",
    className: "ol-s--purple",
    dot: "#9333ea",
    icon: FiPackage,
  },
  shipped: {
    label: "Shipped",
    className: "ol-s--cyan",
    dot: "#0891b2",
    icon: FiTruck,
  },
  delivered: {
    label: "Delivered",
    className: "ol-s--green",
    dot: "#16a34a",
    icon: FiCheckCircle,
  },
  cancelled: {
    label: "Cancelled",
    className: "ol-s--rose",
    dot: "#e11d48",
    icon: FiXCircle,
  },
};

const FALLBACK_CONFIG: StatusConfig = {
  label: "Unknown",
  className: "ol-s--gray",
  dot: "#64748b",
  icon: FiShoppingBag,
};

const getCfg = (status: OrderStatus): StatusConfig =>
  ORDER_STATUS_CONFIG[status] ?? { ...FALLBACK_CONFIG, label: status };

const FILTER_STATUSES = Object.keys(ORDER_STATUS_CONFIG) as OrderStatus[];

const fmt = (n: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(n);

const formatDate = (iso: string) => {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

/* Read-only status badge (admin cannot change status) */
const StatusBadge = ({ status }: { status: OrderStatus }) => {
  const cfg = getCfg(status);
  const Icon = cfg.icon;
  return (
    <span
      className={`ol-status-badge ${cfg.className}`}
      style={{ cursor: "default" }}
    >
      <Icon size={12} />
      <span>{cfg.label}</span>
    </span>
  );
};

const VendorOrders: React.FC = () => {
  const navigate = useNavigate();
  const { vendorId = "" } = useParams<{ vendorId: string }>();
  const { setHeaderConfig } = useHeader();

  const [page, setPage] = useState<number>(1);
  const [searchInput, setSearchInput] = useState<string>("");
  const [search, setSearch] = useState<string>("");
  const [statusFilter, setStatusFilter] = useState<OrderStatus | "all">("all");

  // Debounce search
  useEffect(() => {
    const t = setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, 400);
    return () => clearTimeout(t);
  }, [searchInput]);

  const { data, isLoading, isFetching, isError, error, refetch } =
    useGetAdminVendorOrdersQuery(
      {
        vendor_id: vendorId,
        page,
        limit: PAGE_LIMIT,
        search: search || undefined,
        status: statusFilter === "all" ? undefined : statusFilter,
      },
      { skip: !vendorId },
    );

  const orders = data?.data?.orders ?? [];
  const vendor = data?.data?.vendor;
  const pagination = data?.data?.pagination;

  useEffect(() => {
    setHeaderConfig({
      title: vendor?.name ? `${vendor.name}'s Orders` : "Vendor Orders",
      subtitle: "View, search and filter all orders of this vendor",
    });
  }, [setHeaderConfig, vendor?.name]);

  const columns: DataTableColumn<Order>[] = [
    {
      key: "_id",
      header: "Order ID",
      isPrimary: true,
      render: (order) => (
        <div className="ol-order-cell">
          <div className="ol-thumb-box">
            {order.previewImage ? (
              <img
                src={resolveImage(order.previewImage) || undefined}
                alt=""
                className="ol-thumb-img"
                onError={(e) => {
                  e.currentTarget.style.display = "none";
                  const fallback = e.currentTarget
                    .nextElementSibling as HTMLElement | null;
                  if (fallback) fallback.style.display = "flex";
                }}
              />
            ) : null}
            <span
              className="ol-thumb-fallback"
              style={{ display: order.previewImage ? "none" : "flex" }}
            >
              <FiShoppingBag size={14} />
            </span>
          </div>

          <div className="ol-order-meta">
            <span className="ol-order-id" title={order._id}>
              #{order._id.slice(-8).toUpperCase()}
            </span>
            <span className="ol-order-date">{formatDate(order.createdAt)}</span>
          </div>
        </div>
      ),
    },
    {
      key: "store",
      header: "Store",
      headerClassName: "d-none d-md-table-cell",
      cellClassName: "d-none d-md-table-cell",
      render: (order) => (
        <div className="ol-store-pill">
          {order.store?.logo ? (
            <img
              src={resolveImage(order.store.logo) || undefined}
              alt={order.store.name}
              className="ol-store-pill-img"
              onError={(e) => (e.currentTarget.style.display = "none")}
            />
          ) : (
            <div className="ol-store-pill-avatar">
              {order.store?.name?.[0]?.toUpperCase() ?? "S"}
            </div>
          )}
          <span className="ol-store-pill-name" title={order.store?.name}>
            {order.store?.name ?? "—"}
          </span>
        </div>
      ),
    },
    {
      key: "customerName",
      header: "Customer",
      render: (order) => (
        <div className="ol-customer-cell">
          <span className="ol-customer-name">{order.customerName || "—"}</span>
          <div className="ol-customer-sub">
            {order.phone && (
              <span className="ol-sub-line">
                <LuPhone size={12} /> {order.phone}
              </span>
            )}
            {order.city && (
              <span className="ol-sub-line">
                <LuMapPin size={12} /> {order.city}
              </span>
            )}
          </div>
        </div>
      ),
    },
    {
      key: "itemNames",
      header: "Items",
      headerClassName: "d-none d-lg-table-cell",
      cellClassName: "d-none d-lg-table-cell",
      render: (order) => (
        <div className="ol-items-cell">
          <span className="ol-item-title" title={order.itemNames?.join(", ")}>
            {order.itemNames?.length ? order.itemNames.join(", ") : "—"}
          </span>
          {order.moreItems > 0 && (
            <span className="ol-item-counter">+{order.moreItems} more</span>
          )}
        </div>
      ),
    },
    {
      key: "vendorTotal",
      header: "Total",
      render: (order) => (
        <div className="ol-amount-cell">
          <span className="ol-amount-total">{fmt(order.grandTotal)}</span>
          <span className="ol-amount-items">
            {order.totalItems} item{order.totalItems !== 1 ? "s" : ""}
          </span>
        </div>
      ),
    },
    {
      key: "paymentMethod",
      header: "Payment",
      headerClassName: "d-none d-md-table-cell",
      cellClassName: "d-none d-md-table-cell",
      render: (order) => {
        const isPaid = order.paymentReceived === 1;
        return (
          <div className="ol-pay-cell">
            <span className="ol-pay-badge">{order.paymentMethod}</span>
            <span
              className={`ol-pay-status ${isPaid ? "is-paid" : "is-unpaid"}`}
            >
              <span className="ol-pay-dot" />
              {isPaid ? "Paid" : "Pending"}
            </span>
          </div>
        );
      },
    },
    {
      key: "status",
      header: "Status",
      render: (order) => <StatusBadge status={order.status} />,
    },
    {
      key: "actions",
      header: "Actions",
      headerClassName: "text-end",
      cellClassName: "text-end",
      render: (order) => (
        <div className="ol-actions">
          <button
            type="button"
            className="ol-action-btn"
            title="View Order Details"
            onClick={() =>
              navigate(
                generatePath(ROUTES.vendorOrderDetails, {
                  vendorId,
                  orderId: order._id,
                }),
              )
            }
          >
            <FiEye color="#1b3a5c" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="ol-page">
      <button
        type="button"
        onClick={() => navigate(ROUTES.orders)}
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 6,
          background: "none",
          border: "none",
          color: "#1b3a5c",
          fontWeight: 600,
          cursor: "pointer",
          padding: 0,
          marginBottom: 12,
        }}
      >
        <FiArrowLeft size={16} /> Back to Orders
      </button>

      <DataTable
        statPills={[
          {
            label: `${pagination?.total ?? orders.length} Total Orders`,
            navy: true,
          },
        ]}
        columns={columns}
        data={orders}
        getId={(o) => o._id}
        searchValue={searchInput}
        onSearchChange={setSearchInput}
        searchPlaceholder="Search order ID, customer, city, product..."
        filters={[
          {
            value: statusFilter,
            onChange: (v) => {
              setStatusFilter(v as OrderStatus | "all");
              setPage(1);
            },
            options: [
              { value: "all", label: "All Status" },
              ...FILTER_STATUSES.map((s) => ({
                value: s,
                label: getCfg(s).label,
                badgeDot: getCfg(s).dot,
              })),
            ],
          },
        ]}
        isLoading={isLoading}
        isFetching={isFetching}
        isError={isError}
        errorMessage={`Couldn't load orders${
          error && "status" in error ? ` (${error.status})` : ""
        }.`}
        onRetry={refetch}
        emptyMessage={
          search
            ? `No orders match "${search}".`
            : "No orders found for this vendor."
        }
        pagination={pagination}
        onPageChange={setPage}
      />
    </div>
  );
};

export default VendorOrders;
