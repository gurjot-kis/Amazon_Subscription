import { useEffect, useMemo, useState } from "react";
import {
  useFetchAdminPackagesQuery,
  useFetchMySubscriptionQuery,
  useCreateSubscriptionOrderMutation,
  useVerifySubscriptionPaymentMutation,
  useActivateFreeTrialMutation,
} from "../../../features/plan/planApi";
import type {
  AdminPackage,
  PackageContentItem,
} from "../../../features/plan/planTypes";
import { resolveAssetUrl } from "../../../utils/assetUrl";
import { loadRazorpay } from "../../../utils/loadRazorpay";
import ActivePlanModal from "../../../components/common/ActivePlanModal";
import "../../../styles/plan/SubscriptionPage.css";
import { useHeader } from "../../../layout/LayoutContext";

import { useAppDispatch } from "../../../store/hooks";
import { updateSubscription } from "../../../features/auth/authSlice";
import { updateAuthSessionSubscription } from "../../../utils/auth";
import SubscriptionPaymentHistory from "./SubscriptionPaymentHistory";
// ----------------------------------------------------------------------------
// Helpers
// ----------------------------------------------------------------------------

const inr = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

const formatPrice = (value: number) => inr.format(value);

const getDiscountPercent = (price: number, compareAtPrice: number | null) => {
  if (!compareAtPrice || compareAtPrice <= price) return 0;
  return Math.round(((compareAtPrice - price) / compareAtPrice) * 100);
};

const getPeriodText = (pkg: AdminPackage): string => {
  const { type, days, months, years } = pkg.duration;

  if (type === "day") return `for ${days} ${days === 1 ? "day" : "days"}`;
  if (type === "month") return months === 1 ? "/ month" : `/ ${months} months`;
  return years === 1 ? "/ year" : `/ ${years} years`;
};

const getMonthlyEquivalent = (pkg: AdminPackage): string | null => {
  const { totalMonths } = pkg.duration;
  if (pkg.price <= 0 || totalMonths < 2) return null;
  return `${formatPrice(pkg.price / totalMonths)} / month, billed once`;
};

const getErrorMessage = (err: unknown, fallback: string): string => {
  const e = err as { data?: { message?: string }; message?: string };
  return e?.data?.message || e?.message || fallback;
};

// ----------------------------------------------------------------------------
// Small components
// ----------------------------------------------------------------------------

const CheckIcon = () => (
  <svg
    viewBox="0 0 16 16"
    width="14"
    height="14"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M3 8.5l3.2 3.2L13 4.8" />
  </svg>
);

const SparkleCrownIcon = () => (
  <svg
    viewBox="0 0 16 16"
    width="13"
    height="13"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M2.5 11.5h11l1-6.5-3.5 2.5-3-4-3 4-3.5-2.5 1 6.5Z" />
    <path d="M2.5 13.5h11" />
  </svg>
);

const FeatureIcon = ({ item }: { item: PackageContentItem }) => {
  const [failed, setFailed] = useState(false);
  const src = resolveAssetUrl(item.iconUrl);

  if (!src || failed) {
    return (
      <span className="sub-feature__icon sub-feature__icon--fallback">
        <CheckIcon />
      </span>
    );
  }

  return (
    <span className="sub-feature__icon">
      <img src={src} alt="" loading="lazy" onError={() => setFailed(true)} />
    </span>
  );
};

const InfoIcon = () => (
  <svg
    viewBox="0 0 16 16"
    width="17"
    height="17"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.4"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <circle cx="8" cy="8" r="6.2" />

    <path
      d="M6.3 5.8c.2-1.1 1.1-1.8 2.2-1.4.8.3 1.2 1.1 1 1.9-.3.9-.9 1.3-1.5 1.7"
      strokeWidth="1.3"
    />

    <circle cx="8" cy="10.7" r="0.75" fill="currentColor" stroke="none" />
  </svg>
);
interface PlanCardProps {
  pkg: AdminPackage;
  selected: boolean;
  processing: boolean;
  disabled: boolean;
  isActive: boolean;
  hasActivePlan: boolean;
  onSelect: (pkg: AdminPackage) => void;
}

const PlanCard = ({
  pkg,
  selected,
  processing,
  disabled,
  isActive,
  hasActivePlan,
  onSelect,
}: PlanCardProps) => {
  const isFree = pkg.price === 0;
  const discount = getDiscountPercent(pkg.price, pkg.compareAtPrice);
  const monthly = getMonthlyEquivalent(pkg);

  const classes = [
    "sub-card",
    pkg.isRecommended ? "sub-card--recommended" : "",
    selected ? "sub-card--selected" : "",
    isActive ? "sub-card--active" : "",
  ]
    .filter(Boolean)
    .join(" ");

  const buttonText = processing
    ? "Processing…"
    : isActive
      ? "Active Plan"
      : isFree
        ? "Start Free Trial"
        : hasActivePlan
          ? "Switch Plan"
          : "Choose Plan";

  return (
    <article className={classes} aria-label={pkg.name}>
      {pkg.isRecommended && (
        <div className="sub-card__ribbon">
          <span className="sub-badge sub-badge--recommended">
            <SparkleCrownIcon />
            <span>Recommended</span>
          </span>
        </div>
      )}

      <header className="sub-card__head">
        <div className="sub-card__title-row">
          <h2 className="sub-card__name">{pkg.name}</h2>
          {isActive ? (
            <span className="sub-badge sub-badge--active">
              <CheckIcon />
              <span>Current</span>
            </span>
          ) : (
            pkg.isRecommended && (
              <span className="sub-badge sub-badge--value">Best Value</span>
            )
          )}
        </div>
        <p className="sub-card__duration">{pkg.duration.label}</p>
      </header>

      <div className="sub-card__pricing">
        {isFree ? (
          <p className="sub-price">
            <span className="sub-price__amount">Free</span>
            <span className="sub-price__period">{getPeriodText(pkg)}</span>
          </p>
        ) : (
          <>
            <p className="sub-price">
              <span className="sub-price__amount">
                {formatPrice(pkg.price)}
              </span>
              <span className="sub-price__period">{getPeriodText(pkg)}</span>
            </p>
            {(pkg.compareAtPrice || monthly) && (
              <div className="sub-card__sub-price">
                {pkg.compareAtPrice && pkg.compareAtPrice > pkg.price && (
                  <div className="sub-price__compare-row">
                    <s className="sub-price__compare">
                      {formatPrice(pkg.compareAtPrice)}
                    </s>
                    {discount > 0 && (
                      <span className="sub-badge sub-badge--save">
                        Save {discount}%
                      </span>
                    )}
                  </div>
                )}
                {monthly && (
                  <span className="sub-price__monthly">{monthly}</span>
                )}
              </div>
            )}
          </>
        )}
      </div>

      <ul className="sub-features">
        {pkg.content.map((item, index) => {
          const tooltipId = `sub-tip-${pkg._id}-${index}`;

          return (
            <li className="sub-feature" key={`${pkg._id}-${index}`}>
              <FeatureIcon item={item} />
              <span className="sub-feature__text">
                <span className="sub-feature__label-wrap">
                  <span className="sub-feature__label">{item.label}</span>
                  {item.info && (
                    <span className="sub-tooltip">
                      <button
                        type="button"
                        className="sub-tooltip__trigger"
                        aria-describedby={tooltipId}
                        aria-label={`More info about ${item.label}`}
                      >
                        <InfoIcon />
                      </button>
                      <span
                        id={tooltipId}
                        role="tooltip"
                        className="sub-tooltip__bubble"
                      >
                        {item.info}
                      </span>
                    </span>
                  )}
                </span>
              </span>
            </li>
          );
        })}
      </ul>

      <button
        type="button"
        className="sub-card__cta"
        onClick={() => onSelect(pkg)}
        aria-pressed={isActive}
        disabled={disabled}
      >
        {buttonText}
      </button>
    </article>
  );
};

const SkeletonCard = () => (
  <div className="sub-card sub-card--skeleton" aria-hidden="true">
    <div className="sub-skel sub-skel--title" />
    <div className="sub-skel sub-skel--price" />
    {Array.from({ length: 6 }).map((_, i) => (
      <div className="sub-skel sub-skel--line" key={i} />
    ))}
    <div className="sub-skel sub-skel--btn" />
  </div>
);

// ----------------------------------------------------------------------------
// Page
// ----------------------------------------------------------------------------

type Notice = { type: "success" | "error"; text: string };

const SubscriptionPage = () => {
  const { setHeaderConfig } = useHeader();
  const dispatch = useAppDispatch();

  useEffect(() => {
    setHeaderConfig({
      title: "Choose Your Plan",
      subtitle: "Select a subscription plan that best fits your business needs",
    });
  }, [setHeaderConfig]);

  const { data, isLoading, isError, refetch, isFetching } =
    useFetchAdminPackagesQuery();

  // Always hit the subscription status API when this page opens
  const { data: subData, isLoading: isSubLoading } =
    useFetchMySubscriptionQuery(undefined, {
      refetchOnMountOrArgChange: true,
    });

  const [createOrder] = useCreateSubscriptionOrderMutation();
  const [verifyPayment] = useVerifySubscriptionPaymentMutation();
  const [activateFreeTrial] = useActivateFreeTrialMutation();

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [notice, setNotice] = useState<Notice | null>(null);
  const [activeModalOpen, setActiveModalOpen] = useState(false);

  const subscription = subData?.data;
  const hasActivePlan = Boolean(
    subscription?.isSubscribed && subscription.activePackage,
  );
  const activePackageId = hasActivePlan
    ? (subscription?.activePackage?._id ?? null)
    : null;
  const activePackageName = subscription?.activePackage?.name ?? "this plan";

  const syncSubscription = (fields: {
    isSubscribed: boolean;
    subscriptionExpiresAt: string | null;
    activePackageId: string | null;
    activeSubscriptionPaymentId: string | null;
  }) => {
    dispatch(updateSubscription(fields));
    updateAuthSessionSubscription(fields);
  };

  useEffect(() => {
    if (!subscription) return;

    syncSubscription({
      isSubscribed: subscription.isSubscribed,
      subscriptionExpiresAt: subscription.subscriptionExpiresAt,
      activePackageId: subscription.activePackage?._id ?? null,
      activeSubscriptionPaymentId: subscription.latestPayment?._id ?? null,
    });
  }, [subscription]);

  const packages = useMemo(
    () =>
      [...(data?.data ?? [])]
        .filter((pkg) => pkg.status === "active")
        .sort((a, b) => a.price - b.price),
    [data],
  );

  const getId = (ref: { _id: string } | string | null | undefined) =>
    typeof ref === "object" && ref !== null ? ref._id : (ref ?? null);

  const handleSelect = async (pkg: AdminPackage) => {
    if (processingId) return;

    setNotice(null);

    // Already on this plan: just inform the user
    if (pkg._id === activePackageId) {
      setActiveModalOpen(true);
      return;
    }

    setSelectedId(pkg._id);

    // Razorpay cannot create ₹0 orders.
    if (pkg.price === 0) {
      setProcessingId(pkg._id);

      try {
        const result = await activateFreeTrial({
          package_id: pkg._id,
        }).unwrap();

        if (result.data.isSubscribed) {
          const { payment, subscriptionExpiresAt } = result.data;

          syncSubscription({
            isSubscribed: true,
            subscriptionExpiresAt,
            activePackageId: getId(payment.package_id) ?? pkg._id,
            activeSubscriptionPaymentId: payment._id,
          });

          setNotice({
            type: "success",
            text: "Free trial activated! Your subscription is now active.",
          });
        }
      } catch (err) {
        setNotice({
          type: "error",
          text: getErrorMessage(err, "Could not activate free trial."),
        });
      } finally {
        setProcessingId(null);
      }

      return;
    }

    setProcessingId(pkg._id);

    try {
      // 1. Load Razorpay checkout script
      const loaded = await loadRazorpay();
      if (!loaded || !window.Razorpay) {
        throw new Error(
          "Unable to load payment gateway. Check your connection.",
        );
      }

      // 2. Create the order on your backend
      const res = await createOrder({ package_id: pkg._id }).unwrap();
      const order = res.data;

      // Guards against ondismiss firing after a finished payment
      let finished = false;

      // 3. Open Razorpay checkout
      const rzp = new window.Razorpay({
        key: order.key_id,
        amount: order.amount_minor,
        currency: order.currency,
        order_id: order.razorpay_order_id,
        name: "Your Business Name", // TODO
        description: `${order.package_name} • ${order.duration_label}`,
        theme: { color: "#4f46e5" }, // TODO: your brand color
        // prefill: { name: "", email: "", contact: "" },

        handler: async (response) => {
          finished = true;
          try {
            const result = await verifyPayment(response).unwrap();

            if (result.data.isSubscribed) {
              const { payment } = result.data;

              syncSubscription({
                isSubscribed: true,
                subscriptionExpiresAt: payment.period_end,
                activePackageId: getId(payment.package_id) ?? pkg._id,
                activeSubscriptionPaymentId: payment._id,
              });

              setNotice({
                type: "success",
                text: "Payment successful! Your subscription is active.",
              });
            } else {
              setNotice({
                type: "error",
                text: "Payment received but could not be confirmed yet. Contact support if the amount was deducted.",
              });
            }
          } catch (err) {
            setNotice({
              type: "error",
              text: getErrorMessage(err, "Payment verification failed."),
            });
          } finally {
            setProcessingId(null);
          }
        },

        modal: {
          ondismiss: () => {
            if (finished) return;
            setProcessingId(null);
            setNotice({ type: "error", text: "Payment cancelled." });
          },
        },
      });

      rzp.on("payment.failed", (resp) => {
        finished = true;
        setProcessingId(null);
        setNotice({
          type: "error",
          text: resp.error.description || "Payment failed. Please try again.",
        });
      });

      rzp.open();
    } catch (err) {
      setProcessingId(null);
      setNotice({
        type: "error",
        text: getErrorMessage(err, "Could not start payment."),
      });
    }
  };

  return (
    <section className="sub-page">
      {notice && (
        <div
          className={`sub-notice sub-notice--${notice.type}`}
          role={notice.type === "error" ? "alert" : "status"}
        >
          {notice.text}
        </div>
      )}

      {isLoading ? (
        <div className="sub-grid" role="status" aria-label="Loading plans">
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </div>
      ) : isError ? (
        <div className="sub-state" role="alert">
          <h2 className="sub-state__title">Plans could not be loaded</h2>
          <p className="sub-state__text">
            Check your connection and try again.
          </p>
          <button
            type="button"
            className="sub-state__btn"
            onClick={() => refetch()}
            disabled={isFetching}
          >
            {isFetching ? "Retrying…" : "Retry"}
          </button>
        </div>
      ) : packages.length === 0 ? (
        <div className="sub-state">
          <h2 className="sub-state__title">No plans available</h2>
          <p className="sub-state__text">
            Plans will appear here once they are published.
          </p>
        </div>
      ) : (
        <div className="sub-grid">
          {packages.map((pkg) => (
            <PlanCard
              key={pkg._id}
              pkg={pkg}
              selected={selectedId === pkg._id}
              processing={processingId === pkg._id}
              // Wait for subscription status so nobody pays for their active plan
              disabled={processingId !== null || isSubLoading}
              isActive={pkg._id === activePackageId}
              hasActivePlan={hasActivePlan}
              onSelect={handleSelect}
            />
          ))}
        </div>
      )}

      <SubscriptionPaymentHistory
        activePaymentId={
          subscription?.isSubscribed
            ? (subscription.latestPayment?._id ?? null)
            : null
        }
      />

      <ActivePlanModal
        open={activeModalOpen}
        planName={activePackageName}
        expiresAt={subscription?.subscriptionExpiresAt}
        onClose={() => setActiveModalOpen(false)}
      />
    </section>
  );
};

export default SubscriptionPage;
