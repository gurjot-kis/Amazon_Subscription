import { useEffect, useMemo, useState } from "react";
import { useFetchAdminPackagesQuery } from "../../../features/plan/planApi";
import type {
  AdminPackage,
  PackageContentItem,
} from "../../../features/plan/planTypes";
import { resolveAssetUrl } from "../../../utils/assetUrl";
import "../../../styles/plan/SubscriptionPage.css";
import { useHeader } from "../../../layout/LayoutContext";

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

interface PlanCardProps {
  pkg: AdminPackage;
  selected: boolean;
  onSelect: (pkg: AdminPackage) => void;
}

const PlanCard = ({ pkg, selected, onSelect }: PlanCardProps) => {
  const isFree = pkg.price === 0;
  const discount = getDiscountPercent(pkg.price, pkg.compareAtPrice);
  const monthly = getMonthlyEquivalent(pkg);

  const classes = [
    "sub-card",
    pkg.isRecommended ? "sub-card--recommended" : "",
    selected ? "sub-card--selected" : "",
  ]
    .filter(Boolean)
    .join(" ");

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
          {pkg.isRecommended && (
            <span className="sub-badge sub-badge--value">Best Value</span>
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
        {pkg.content.map((item, index) => (
          <li className="sub-feature" key={`${pkg._id}-${index}`}>
            <FeatureIcon item={item} />
            <span className="sub-feature__text">
              {item.label}
              {item.info && (
                <small className="sub-feature__info">{item.info}</small>
              )}
            </span>
          </li>
        ))}
      </ul>

      <button
        type="button"
        className="sub-card__cta"
        onClick={() => onSelect(pkg)}
        aria-pressed={selected}
      >
        {selected
          ? "Selected Plan"
          : isFree
            ? "Start Free Trial"
            : "Choose Plan"}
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

const SubscriptionPage = () => {
  const { setHeaderConfig } = useHeader();

  useEffect(() => {
    setHeaderConfig({
      title: "Choose Your Plan",
      subtitle: "Select a subscription plan that best fits your business needs",
    });
  }, [setHeaderConfig]);

  const { data, isLoading, isError, refetch, isFetching } =
    useFetchAdminPackagesQuery();
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const packages = useMemo(
    () =>
      [...(data?.data ?? [])]
        .filter((pkg) => pkg.status === "active")
        .sort((a, b) => a.price - b.price),
    [data],
  );

  const handleSelect = (pkg: AdminPackage) => {
    setSelectedId(pkg._id);
    // TODO: create subscription order for `pkg._id` once the subscription API is added.
  };

  return (
    <section className="sub-page">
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
              onSelect={handleSelect}
            />
          ))}
        </div>
      )}
    </section>
  );
};

export default SubscriptionPage;
