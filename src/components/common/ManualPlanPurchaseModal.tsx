import React, { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import {
  LuBanknote,
  LuCalendar,
  LuCalendarClock,
  LuCheck,
  LuCrown,
  LuFileText,
  LuIndianRupee,
  LuLandmark,
  LuSmartphone,
  LuX,
} from "react-icons/lu";
import { useFetchPackagesQuery } from "../../features/plan/planApi";
import type { PlanPackage } from "../../features/plan/planTypes";
import { useActivateManualSubscriptionMutation } from "../../features/subscription/subscriptionApi";
import type {
  AdminSubscriptionItem,
  ManualPaymentMethod,
} from "../../features/subscription/subscriptionTypes";
import "../../styles/plan/ManualPlanPurchaseModal.css";

interface ManualPlanPurchaseModalProps {
  isOpen: boolean;
  admin: AdminSubscriptionItem | null;
  onClose: () => void;
  onSuccess?: () => void;
}

interface PaymentMethodOption {
  value: ManualPaymentMethod;
  label: string;
  hint: string;
  icon: React.ReactNode;
}

const PAYMENT_METHODS: PaymentMethodOption[] = [
  {
    value: "cash",
    label: "Cash",
    hint: "In-person cash collected",
    icon: <LuBanknote size={18} />,
  },
  {
    value: "upi",
    label: "UPI",
    hint: "GPay, PhonePe, UPI ID",
    icon: <LuSmartphone size={18} />,
  },
  {
    value: "bank_transfer",
    label: "Bank Transfer",
    hint: "NEFT, RTGS, IMPS",
    icon: <LuLandmark size={18} />,
  },
  {
    value: "cheque",
    label: "Cheque",
    hint: "Cleared / issued cheque",
    icon: <LuFileText size={18} />,
  },
];

const getDurationLabel = (pkg: PlanPackage): string => {
  if (typeof pkg.duration === "object" && pkg.duration !== null) {
    return pkg.duration.label || `${pkg.duration.totalDays} days`;
  }
  return "Standard Duration";
};

const formatExpiryDate = (dateStr?: string | null): string => {
  if (!dateStr) return "—";
  const parsed = new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) return "—";
  return parsed.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const ManualPlanPurchaseModal: React.FC<ManualPlanPurchaseModalProps> = ({
  isOpen,
  admin,
  onClose,
  onSuccess,
}) => {
  const [selectedPackageId, setSelectedPackageId] = useState<string>("");
  const [transactionId, setTransactionId] = useState<string>("");
  const [paymentMethod, setPaymentMethod] =
    useState<ManualPaymentMethod>("cash");

  const {
    data: packagesResponse,
    isLoading: isLoadingPackages,
    isError: isPackagesError,
    refetch: refetchPackages,
  } = useFetchPackagesQuery(
    {
      packageType: "admin",
      status: "active",
      limit: 100,
    },
    {
      skip: !isOpen,
    },
  );

  const [activateManualSubscription, { isLoading: isSubmitting }] =
    useActivateManualSubscriptionMutation();

  const activePackages = useMemo(() => {
    const list = packagesResponse?.data?.packages ?? [];
    return list.filter((pkg) => pkg.status === "active");
  }, [packagesResponse]);

  // Reset form fields when modal opens for an admin
  useEffect(() => {
    if (isOpen) {
      setSelectedPackageId("");
      setTransactionId("");
      setPaymentMethod("cash");
    }
  }, [isOpen, admin?._id]);

  // Populate plan selection locally from admin's existing plan without any API call
  useEffect(() => {
    if (!isOpen || !admin?.plan || activePackages.length === 0) return;

    const matchedById = activePackages.find(
      (pkg) => pkg._id === admin.plan?._id,
    );
    const matchedByName =
      matchedById ??
      activePackages.find(
        (pkg) =>
          pkg.name.trim().toLowerCase() ===
          admin.plan?.name.trim().toLowerCase(),
      );

    if (matchedByName) {
      setSelectedPackageId(matchedByName._id);
    }
  }, [isOpen, admin?.plan, activePackages]);

  if (!isOpen || !admin) return null;

  const currentPlan = admin.plan;
  const hasCurrentPlan = Boolean(currentPlan);

  const handleSelectPlanCard = (packageId: string) => {
    setSelectedPackageId(packageId);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedPackageId) {
      toast.error("Please select a plan first");
      return;
    }

    const trimmedTxId = transactionId.trim();

    try {
      const res = await activateManualSubscription({
        admin_id: admin._id,
        package_id: selectedPackageId,
        ...(trimmedTxId ? { transaction_id: trimmedTxId } : {}),
        method: paymentMethod,
      }).unwrap();

      toast.success(res.message || "Manual subscription activated", {
        description: `Plan assigned to ${admin.admin_name}.`,
      });

      onSuccess?.();
      onClose();
    } catch (err: unknown) {
      const apiErr = err as { data?: { message?: string } };
      toast.error("Failed to activate subscription", {
        description:
          apiErr?.data?.message ||
          "Could not complete manual plan purchase. Please try again.",
      });
    }
  };

  return (
    <div
      className="owner-sub-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="owner-sub-modal-title"
      onClick={onClose}
    >
      <div
        className="owner-sub-modal-dialog"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="owner-sub-modal-header">
          <div>
            <h3 id="owner-sub-modal-title" className="owner-sub-modal-title">
              Manual Plan Purchase
            </h3>
            <p className="owner-sub-modal-subtitle">
              Assign or renew a subscription plan for{" "}
              <strong>{admin.admin_name}</strong>
            </p>
          </div>
          <button
            type="button"
            className="owner-sub-modal-close"
            onClick={onClose}
            aria-label="Close modal"
            disabled={isSubmitting}
          >
            <LuX size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="owner-sub-modal-body">
          {/* Current Plan UI (shown when admin already has a plan) */}
          {hasCurrentPlan && currentPlan && (
            <div className="owner-sub-modal-current-plan">
              <div className="owner-sub-modal-current-badge-row">
                <span className="owner-sub-modal-current-pill">
                  <LuCrown size={13} />
                  <span>Current Plan</span>
                </span>
                <span
                  className={`owner-sub-modal-current-status ${
                    admin.is_active ? "is-active" : "is-expired"
                  }`}
                >
                  {admin.is_active ? "Active" : "Expired"}
                </span>
              </div>

              <div className="owner-sub-modal-current-main">
                <div>
                  <div className="owner-sub-modal-current-name">
                    {currentPlan.name}
                  </div>
                  <div className="owner-sub-modal-current-meta">
                    <span className="owner-sub-modal-current-expiry">
                      <LuCalendarClock size={13} />
                      <span>
                        Expires:{" "}
                        {formatExpiryDate(admin.subscription_expires_at)}
                      </span>
                    </span>
                    {admin.payment?.provider && (
                      <span className="owner-sub-modal-current-via">
                        via {admin.payment.provider}
                        {admin.payment.method
                          ? ` · ${admin.payment.method}`
                          : ""}
                      </span>
                    )}
                  </div>
                </div>

                <div className="owner-sub-modal-current-price">
                  <LuIndianRupee size={15} />
                  <span>{currentPlan.price.toLocaleString("en-IN")}</span>
                </div>
              </div>
            </div>
          )}

          {/* 1. Active Plan Cards */}
          <div className="owner-sub-modal-section">
            <div className="owner-sub-modal-label-row">
              <label className="owner-sub-modal-label">
                1. Choose Active Plan{" "}
                <span className="owner-sub-modal-req">*</span>
              </label>
              <span className="owner-sub-modal-hint">
                {hasCurrentPlan
                  ? "Current plan pre-selected; click another card to switch"
                  : "Select a card to choose plan"}
              </span>
            </div>

            {isLoadingPackages ? (
              <div className="owner-sub-modal-state">
                Loading active plans...
              </div>
            ) : isPackagesError ? (
              <div className="owner-sub-modal-state owner-sub-modal-state--error">
                <span>Could not load active plans.</span>
                <button
                  type="button"
                  className="owner-sub-modal-retry-btn"
                  onClick={() => refetchPackages()}
                >
                  Retry
                </button>
              </div>
            ) : activePackages.length === 0 ? (
              <div className="owner-sub-modal-state">
                No active admin plans available right now.
              </div>
            ) : (
              <div className="owner-sub-modal-plans-grid">
                {activePackages.map((pkg) => {
                  const isSelected = selectedPackageId === pkg._id;
                  const isCurrentMatch =
                    hasCurrentPlan &&
                    (pkg._id === currentPlan?._id ||
                      pkg.name.trim().toLowerCase() ===
                        currentPlan?.name.trim().toLowerCase());
                  const durationText = getDurationLabel(pkg);

                  return (
                    <div
                      key={pkg._id}
                      className={`owner-sub-modal-plan-card ${
                        isSelected ? "is-selected" : ""
                      }`}
                    >
                      <div className="owner-sub-modal-plan-top">
                        <span className="owner-sub-modal-plan-name">
                          {pkg.name}
                        </span>
                        {isCurrentMatch ? (
                          <span className="owner-sub-modal-curr-tag">
                            Current
                          </span>
                        ) : pkg.isRecommended ? (
                          <span className="owner-sub-modal-rec-tag">
                            Popular
                          </span>
                        ) : null}
                      </div>

                      <div className="owner-sub-modal-plan-price">
                        <LuIndianRupee size={16} />
                        <span>{pkg.price.toLocaleString("en-IN")}</span>
                      </div>

                      <div className="owner-sub-modal-plan-duration">
                        <LuCalendar size={14} />
                        <span>{durationText}</span>
                      </div>

                      <button
                        type="button"
                        className={`owner-sub-modal-select-btn ${
                          isSelected ? "is-selected" : ""
                        }`}
                        onClick={() => handleSelectPlanCard(pkg._id)}
                      >
                        {isSelected ? (
                          <>
                            <LuCheck size={15} />
                            <span>Selected</span>
                          </>
                        ) : (
                          <span>Select Plan</span>
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* 2. Payment Method Styled Radio Buttons */}
          <div className="owner-sub-modal-section">
            <label className="owner-sub-modal-label">
              2. Payment Method <span className="owner-sub-modal-req">*</span>
            </label>
            <div className="owner-sub-modal-methods-grid">
              {PAYMENT_METHODS.map((option) => {
                const checked = paymentMethod === option.value;
                return (
                  <label
                    key={option.value}
                    className={`owner-sub-modal-method-card ${
                      checked ? "is-checked" : ""
                    }`}
                  >
                    <input
                      type="radio"
                      name="manualPaymentMethod"
                      value={option.value}
                      checked={checked}
                      onChange={() => setPaymentMethod(option.value)}
                      className="owner-sub-modal-radio-input"
                    />
                    <span className="owner-sub-modal-method-icon">
                      {option.icon}
                    </span>
                    <span className="owner-sub-modal-method-text">
                      <span className="owner-sub-modal-method-title">
                        {option.label}
                      </span>
                      <span className="owner-sub-modal-method-sub">
                        {option.hint}
                      </span>
                    </span>
                    <span className="owner-sub-modal-radio-indicator" />
                  </label>
                );
              })}
            </div>
          </div>

          {/* 3. Optional Transaction ID */}
          <div className="owner-sub-modal-section">
            <label htmlFor="owner-sub-tx-id" className="owner-sub-modal-label">
              3. Transaction ID{" "}
              <span className="owner-sub-modal-optional">(Optional)</span>
            </label>
            <input
              id="owner-sub-tx-id"
              type="text"
              className="owner-sub-modal-input"
              placeholder="e.g. UPI2026120912345678901234"
              value={transactionId}
              onChange={(e) => setTransactionId(e.target.value)}
              disabled={isSubmitting}
            />
          </div>

          <div className="owner-sub-modal-footer">
            <button
              type="button"
              className="owner-sub-modal-cancel-btn"
              onClick={onClose}
              disabled={isSubmitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="owner-sub-modal-submit-btn"
              disabled={!selectedPackageId || isSubmitting}
            >
              {isSubmitting ? "Activating..." : "Activate Subscription"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ManualPlanPurchaseModal;
