import React, { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import {
  MdAdd,
  MdArrowBack,
  MdCheckCircle,
  MdCloudUpload,
  MdCurrencyRupee,
  MdDeleteOutline,
  MdDragIndicator,
  MdInfoOutline,
  MdLabel,
  MdLink,
  MdListAlt,
  MdSave,
  MdStar,
} from "react-icons/md";
import {
  useCreatePackageMutation,
  useFetchPlanDurationsQuery,
  useGetPackageByIdQuery,
  useUpdatePackageMutation,
} from "../../../features/plan/planApi";
import type {
  PackageStatus,
  PlanDuration,
} from "../../../features/plan/planTypes";
import { DataTableStatusToggle } from "../../../components/common/DataTable/DataTable";
import { FullScreenLoader } from "../../../components/common/FullScreenLoader";
import { useHeader } from "../../../layout/LayoutContext";
import { resolveMediaUrl } from "../../../config/api";
import "../../../styles/plan/AddPlan.css";

interface ContentDraftItem {
  id: string;
  label: string;
  iconUrl: string;
  info: string;
  iconFile: File | null;
  previewUrl: string | null;
}

interface PlanFormState {
  name: string;
  plan: string;
  price: string;
  compareAtPrice: string;
  duration: string;
  isRecommended: boolean;
  status: PackageStatus;
  content: ContentDraftItem[];
}

const createEmptyBullet = (): ContentDraftItem => ({
  id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
  label: "",
  iconUrl: "",
  info: "",
  iconFile: null,
  previewUrl: null,
});

const INITIAL_FORM: PlanFormState = {
  name: "",
  plan: "",
  price: "",
  compareAtPrice: "",
  duration: "",
  isRecommended: false,
  status: "active",
  content: [createEmptyBullet()],
};

const formatINR = (val: string | number): string => {
  const num = Number(val);
  if (Number.isNaN(num) || val === "") return "₹0";
  return `₹${num.toLocaleString("en-IN")}`;
};

export default function AddPlan(): React.ReactElement {
  const { id: packageId } = useParams<{ id: string }>();
  const isEditMode = Boolean(packageId);
  const navigate = useNavigate();
  const { setHeaderConfig } = useHeader();

  const iconInputRefs = useRef<Record<string, HTMLInputElement | null>>({});
  const [formData, setFormData] = useState<PlanFormState>(INITIAL_FORM);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Drag-and-drop state for reordering feature bullets
  const [draggedBulletIndex, setDraggedBulletIndex] = useState<number | null>(
    null,
  );
  const [dragOverBulletIndex, setDragOverBulletIndex] = useState<number | null>(
    null,
  );

  // Drag-and-drop state for dropping an icon file onto a specific bullet's dropzone
  const [iconDropActiveIndex, setIconDropActiveIndex] = useState<number | null>(
    null,
  );

  const { data: durationsResponse, isLoading: isLoadingDurations } =
    useFetchPlanDurationsQuery({
      page: 1,
      limit: 100,
      isActive: true,
    });

  const {
    data: packageResponse,
    isLoading: isFetchingPackage,
    isError: isPackageFetchError,
  } = useGetPackageByIdQuery(packageId as string, {
    skip: !isEditMode,
  });

  const [createPackage, { isLoading: isCreating }] = useCreatePackageMutation();
  const [updatePackage, { isLoading: isUpdating }] = useUpdatePackageMutation();

  const durations: PlanDuration[] = useMemo(
    () => durationsResponse?.data?.durations ?? [],
    [durationsResponse],
  );

  useEffect(() => {
    setHeaderConfig({
      title: isEditMode ? "Edit Plan" : "Create Plan",
      subtitle: isEditMode
        ? "Update package pricing, duration, and feature items"
        : "Create a subscription package with drag-and-drop features",
    });
  }, [setHeaderConfig, isEditMode]);

  useEffect(() => {
    if (!isEditMode && durations.length > 0 && !formData.duration) {
      setFormData((prev) => ({
        ...prev,
        duration: prev.duration || durations[0]._id,
      }));
    }
  }, [isEditMode, durations, formData.duration]);

  useEffect(() => {
    if (isEditMode && packageResponse?.data) {
      const pkg = packageResponse.data;
      const durationId =
        typeof pkg.duration === "object" && pkg.duration !== null
          ? pkg.duration._id
          : pkg.duration || "";

      const mappedContent: ContentDraftItem[] =
        Array.isArray(pkg.content) && pkg.content.length > 0
          ? pkg.content.map((item, idx) => ({
              id: `${pkg._id}-item-${idx}`,
              label: item.label || "",
              iconUrl: item.iconUrl || "",
              info: item.info || "",
              iconFile: null,
              previewUrl: item.iconUrl ? resolveMediaUrl(item.iconUrl) : null,
            }))
          : [createEmptyBullet()];

      setFormData({
        name: pkg.name || "",
        plan: pkg.plan || "",
        price: pkg.price !== undefined ? String(pkg.price) : "",
        compareAtPrice:
          pkg.compareAtPrice !== null && pkg.compareAtPrice !== undefined
            ? String(pkg.compareAtPrice)
            : "",
        duration: durationId,
        isRecommended: Boolean(pkg.isRecommended),
        status: pkg.status || "active",
        content: mappedContent,
      });
    }
  }, [isEditMode, packageResponse]);

  const selectedDuration = useMemo(
    () => durations.find((d) => d._id === formData.duration) || null,
    [durations, formData.duration],
  );

  const handleFieldChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (errors[name]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
  };

  const handleAddBullet = () => {
    setFormData((prev) => ({
      ...prev,
      content: [...prev.content, createEmptyBullet()],
    }));
  };

  const handleRemoveBullet = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      content: prev.content.filter((_, idx) => idx !== index),
    }));
  };

  const handleBulletFieldChange = (
    index: number,
    field: "label" | "iconUrl" | "info",
    value: string,
  ) => {
    setFormData((prev) => {
      const nextContent = [...prev.content];
      const current = nextContent[index];
      if (!current) return prev;

      nextContent[index] = {
        ...current,
        [field]: value,
        ...(field === "iconUrl" && !current.iconFile
          ? { previewUrl: value.trim() ? resolveMediaUrl(value.trim()) : null }
          : {}),
      };
      return { ...prev, content: nextContent };
    });

    const errKey = `content_${index}_${field}`;
    if (errors[errKey]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[errKey];
        return next;
      });
    }
  };

  const processBulletIconFile = (index: number, file: File) => {
    if (!file.type.startsWith("image/")) {
      toast.error("Please select a valid image file (PNG, JPG, WEBP, GIF).");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Icon file size must be 5MB or smaller.");
      return;
    }

    const objectUrl = URL.createObjectURL(file);

    setFormData((prev) => {
      const nextContent = [...prev.content];
      if (!nextContent[index]) return prev;
      nextContent[index] = {
        ...nextContent[index],
        iconFile: file,
        previewUrl: objectUrl,
      };
      return { ...prev, content: nextContent };
    });
  };

  const handleClearBulletIcon = (e: React.MouseEvent, index: number) => {
    e.stopPropagation();
    setFormData((prev) => {
      const nextContent = [...prev.content];
      if (!nextContent[index]) return prev;
      nextContent[index] = {
        ...nextContent[index],
        iconFile: null,
        iconUrl: "",
        previewUrl: null,
      };
      return { ...prev, content: nextContent };
    });
    const inputEl = iconInputRefs.current[String(index)];
    if (inputEl) inputEl.value = "";
  };

  // Drag-and-drop reordering handlers for feature cards
  const handleBulletDragStart = (index: number) => {
    setDraggedBulletIndex(index);
  };

  const handleBulletDragOver = (
    e: React.DragEvent<HTMLDivElement>,
    index: number,
  ) => {
    if (draggedBulletIndex === null) return;
    e.preventDefault();
    if (dragOverBulletIndex !== index) {
      setDragOverBulletIndex(index);
    }
  };

  const handleBulletDrop = (
    e: React.DragEvent<HTMLDivElement>,
    dropIndex: number,
  ) => {
    if (draggedBulletIndex === null) return;
    e.preventDefault();

    if (draggedBulletIndex !== dropIndex) {
      setFormData((prev) => {
        const updated = [...prev.content];
        const [moved] = updated.splice(draggedBulletIndex, 1);
        updated.splice(dropIndex, 0, moved);
        return { ...prev, content: updated };
      });
    }

    setDraggedBulletIndex(null);
    setDragOverBulletIndex(null);
  };

  const handleBulletDragEnd = () => {
    setDraggedBulletIndex(null);
    setDragOverBulletIndex(null);
  };

  // Drag-and-drop file handlers for each bullet's icon box
  const handleIconDropzoneDragOver = (
    e: React.DragEvent<HTMLDivElement>,
    index: number,
  ) => {
    e.preventDefault();
    e.stopPropagation();
    setIconDropActiveIndex(index);
  };

  const handleIconDropzoneDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIconDropActiveIndex(null);
  };

  const handleIconDropzoneDrop = (
    e: React.DragEvent<HTMLDivElement>,
    index: number,
  ) => {
    e.preventDefault();
    e.stopPropagation();
    setIconDropActiveIndex(null);
    if (e.dataTransfer.files?.[0]) {
      processBulletIconFile(index, e.dataTransfer.files[0]);
    }
  };

  const validateForm = (): boolean => {
    const nextErrors: Record<string, string> = {};

    if (!formData.name.trim()) {
      nextErrors.name = "Plan display name is required.";
    }
    if (!formData.plan.trim()) {
      nextErrors.plan = "Internal plan key is required.";
    }
    if (!formData.duration) {
      nextErrors.duration = "Please select a plan duration.";
    }

    const priceNum = Number(formData.price);
    if (formData.price === "" || Number.isNaN(priceNum) || priceNum < 0) {
      nextErrors.price = "Enter a valid non-negative price.";
    }

    if (formData.compareAtPrice.trim() !== "") {
      const compareNum = Number(formData.compareAtPrice);
      if (Number.isNaN(compareNum) || compareNum < 0) {
        nextErrors.compareAtPrice =
          "Discount cut price must be a non-negative number.";
      } else if (!Number.isNaN(priceNum) && compareNum < priceNum) {
        nextErrors.compareAtPrice =
          "Discount cut price should be greater than or equal to price.";
      }
    }

    formData.content.forEach((item, idx) => {
      const hasAnyInput =
        item.label.trim() ||
        item.info.trim() ||
        item.iconUrl.trim() ||
        Boolean(item.iconFile);
      if (hasAnyInput && !item.label.trim()) {
        nextErrors[`content_${idx}_label`] = "Feature label is required.";
      }
    });

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) {
      toast.error("Please fix the highlighted fields.");
      return;
    }

    const validContent = formData.content
      .filter((item) => item.label.trim().length > 0)
      .map((item) => ({
        label: item.label.trim(),
        iconUrl: item.iconUrl.trim(),
        info: item.info.trim(),
        iconFile: item.iconFile,
      }));

    const priceNum = Number(formData.price);
    const compareNum =
      formData.compareAtPrice.trim() !== ""
        ? Number(formData.compareAtPrice)
        : null;

    try {
      if (isEditMode && packageId) {
        await updatePackage({
          packageId,
          name: formData.name.trim(),
          plan: formData.plan.trim().toLowerCase().replace(/\s+/g, "_"),
          price: priceNum,
          compareAtPrice: compareNum,
          duration: formData.duration,
          packageType: "admin",
          isRecommended: formData.isRecommended,
          content: validContent,
          status: formData.status,
        }).unwrap();
        toast.success("Plan updated successfully!");
      } else {
        await createPackage({
          name: formData.name.trim(),
          plan: formData.plan.trim().toLowerCase().replace(/\s+/g, "_"),
          price: priceNum,
          compareAtPrice: compareNum,
          duration: formData.duration,
          packageType: "admin",
          isRecommended: formData.isRecommended,
          content: validContent,
          status: formData.status,
        }).unwrap();
        toast.success("Plan created successfully!");
      }
      navigate("/owner/plans");
    } catch (err: any) {
      console.error("Failed to save plan:", err);
      toast.error(err?.data?.message || "Operation failed. Please try again.");
    }
  };

  if (isFetchingPackage || isLoadingDurations) {
    return (
      <FullScreenLoader
        title={isEditMode ? "Loading Plan" : "Loading Plan Setup"}
        subtitle="Fetching package and duration options..."
      />
    );
  }

  if (isEditMode && isPackageFetchError) {
    return (
      <div className="add-plan-error-state">
        <p className="add-plan-error-heading">Failed to load plan details.</p>
        <button
          type="button"
          className="add-plan-back-btn"
          onClick={() => navigate("/owner/plans")}
        >
          Back to Plans
        </button>
      </div>
    );
  }

  const isSubmitting = isCreating || isUpdating;
  const normalizedPlanPreview =
    formData.plan.trim().toLowerCase().replace(/\s+/g, "_") ||
    "plan_identifier";

  const currentPrice = Number(formData.price) || 0;
  const comparePrice =
    formData.compareAtPrice.trim() !== ""
      ? Number(formData.compareAtPrice)
      : null;
  const hasDiscount =
    comparePrice !== null &&
    !Number.isNaN(comparePrice) &&
    comparePrice > currentPrice &&
    comparePrice > 0;
  const savingsAmount =
    hasDiscount && comparePrice !== null ? comparePrice - currentPrice : 0;

  return (
    <div className="add-plan-wrapper">
      <div className="add-plan-top-bar">
        <div>
          <h1 className="add-plan-top-title">
            {isEditMode ? "Edit Subscription Plan" : "Create Subscription Plan"}
          </h1>
          <p className="add-plan-top-subtitle">
            {isEditMode
              ? "Update package card pricing, duration, and bullet features."
              : "Configure plan details, pricing, duration, and drag-and-drop feature bullets."}
          </p>
        </div>
        <button
          type="button"
          className="add-plan-back-btn"
          onClick={() => navigate("/owner/plans")}
        >
          <MdArrowBack size={18} /> Back to Plans
        </button>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="add-plan-grid-layout">
          {/* LEFT COLUMN */}
          <div className="add-plan-main-col">
            {/* 1. Package Identity & Duration */}
            <div className="add-plan-card">
              <div className="add-plan-card-head">
                <div className="add-plan-card-head-left">
                  <div className="add-plan-card-icon">
                    <MdLabel />
                  </div>
                  <div>
                    <h3 className="add-plan-card-title">Package Identity</h3>
                    <p className="add-plan-card-desc">
                      Frontend card title, internal plan code, and billing
                      duration.
                    </p>
                  </div>
                </div>
              </div>

              <div className="add-plan-form-row add-plan-form-row--two">
                <div className="add-plan-input-group">
                  <label className="add-plan-label">
                    Package Name (Card Title){" "}
                    <span className="add-plan-label-req">*</span>
                  </label>
                  <div className="add-plan-input-wrap">
                    <span className="add-plan-input-icon">
                      <MdLabel size={18} />
                    </span>
                    <input
                      type="text"
                      name="name"
                      className={`add-plan-field ${
                        errors.name ? "add-plan-field--error" : ""
                      }`}
                      placeholder="e.g. Growth Pro"
                      value={formData.name}
                      onChange={handleFieldChange}
                    />
                  </div>
                  {errors.name && (
                    <div className="add-plan-error-msg">{errors.name}</div>
                  )}
                </div>

                <div className="add-plan-input-group">
                  <label className="add-plan-label">
                    Internal Plan Key{" "}
                    <span className="add-plan-label-req">*</span>
                  </label>
                  <div className="add-plan-input-wrap">
                    <span className="add-plan-input-icon">
                      <MdLink size={18} />
                    </span>
                    <input
                      type="text"
                      name="plan"
                      className={`add-plan-field ${
                        errors.plan ? "add-plan-field--error" : ""
                      }`}
                      placeholder="e.g. admin_growth_monthly"
                      value={formData.plan}
                      onChange={handleFieldChange}
                    />
                  </div>
                  {errors.plan && (
                    <div className="add-plan-error-msg">{errors.plan}</div>
                  )}
                </div>
              </div>

              <div className="add-plan-input-group add-plan-input-group--last">
                <label className="add-plan-label">
                  Plan Duration <span className="add-plan-label-req">*</span>
                </label>
                <select
                  name="duration"
                  className={`add-plan-select ${
                    errors.duration ? "add-plan-select--error" : ""
                  }`}
                  value={formData.duration}
                  onChange={handleFieldChange}
                >
                  <option value="">Select duration...</option>
                  {durations.map((dur) => (
                    <option key={dur._id} value={dur._id}>
                      {dur.label} ({dur.totalDays} days)
                    </option>
                  ))}
                </select>
                {errors.duration && (
                  <div className="add-plan-error-msg">{errors.duration}</div>
                )}
              </div>
            </div>

            {/* 2. Pricing */}
            <div className="add-plan-card">
              <div className="add-plan-card-head">
                <div className="add-plan-card-head-left">
                  <div className="add-plan-card-icon">
                    <MdCurrencyRupee />
                  </div>
                  <div>
                    <h3 className="add-plan-card-title">Pricing</h3>
                    <p className="add-plan-card-desc">
                      Set active selling price and optional strikethrough
                      discount price.
                    </p>
                  </div>
                </div>
              </div>

              <div className="add-plan-form-row add-plan-form-row--two">
                <div className="add-plan-input-group add-plan-input-group--last">
                  <label className="add-plan-label">
                    Price (INR) <span className="add-plan-label-req">*</span>
                  </label>
                  <div className="add-plan-input-wrap">
                    <span className="add-plan-input-icon">
                      <MdCurrencyRupee size={18} />
                    </span>
                    <input
                      type="number"
                      min={0}
                      step="any"
                      name="price"
                      className={`add-plan-field ${
                        errors.price ? "add-plan-field--error" : ""
                      }`}
                      placeholder="e.g. 999"
                      value={formData.price}
                      onChange={handleFieldChange}
                    />
                  </div>
                  {errors.price && (
                    <div className="add-plan-error-msg">{errors.price}</div>
                  )}
                </div>

                <div className="add-plan-input-group add-plan-input-group--last">
                  <label className="add-plan-label">
                    Compare At / Discount Cut Price
                  </label>
                  <div className="add-plan-input-wrap">
                    <span className="add-plan-input-icon">
                      <MdCurrencyRupee size={18} />
                    </span>
                    <input
                      type="number"
                      min={0}
                      step="any"
                      name="compareAtPrice"
                      className={`add-plan-field ${
                        errors.compareAtPrice ? "add-plan-field--error" : ""
                      }`}
                      placeholder="e.g. 1499"
                      value={formData.compareAtPrice}
                      onChange={handleFieldChange}
                    />
                  </div>
                  {errors.compareAtPrice && (
                    <div className="add-plan-error-msg">
                      {errors.compareAtPrice}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* 3. Feature Content (Drag-and-Drop Order + Drag-and-Drop Icon) */}
            <div className="add-plan-card">
              <div className="add-plan-card-head">
                <div className="add-plan-card-head-left">
                  <div className="add-plan-card-icon">
                    <MdListAlt />
                  </div>
                  <div>
                    <h3 className="add-plan-card-title">
                      Plan Features & Bullet Points
                    </h3>
                    <p className="add-plan-card-desc">
                      Drag cards to reorder bullets, and drag-and-drop an icon
                      image or enter an icon URL.
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  className="add-plan-add-bullet-btn"
                  onClick={handleAddBullet}
                >
                  <MdAdd size={17} /> Add Feature
                </button>
              </div>

              <div className="add-plan-bullets-stack">
                {formData.content.map((item, index) => {
                  const isRowDragOver = dragOverBulletIndex === index;
                  const isIconDropActive = iconDropActiveIndex === index;
                  const labelError = errors[`content_${index}_label`];

                  return (
                    <div
                      key={item.id}
                      draggable
                      onDragStart={() => handleBulletDragStart(index)}
                      onDragOver={(e) => handleBulletDragOver(e, index)}
                      onDrop={(e) => handleBulletDrop(e, index)}
                      onDragEnd={handleBulletDragEnd}
                      className={`add-plan-bullet-card ${
                        isRowDragOver ? "add-plan-bullet-card--drag-over" : ""
                      }`}
                    >
                      <div className="add-plan-bullet-header">
                        <span className="add-plan-bullet-badge">
                          <MdDragIndicator size={16} />
                          Feature #{index + 1}
                        </span>

                        {formData.content.length > 1 && (
                          <div className="add-plan-bullet-controls">
                            <button
                              type="button"
                              className="add-plan-mini-btn add-plan-mini-btn--danger"
                              title="Remove feature"
                              onClick={() => handleRemoveBullet(index)}
                            >
                              <MdDeleteOutline size={16} />
                            </button>
                          </div>
                        )}
                      </div>

                      <div className="add-plan-form-row add-plan-form-row--two">
                        <div className="add-plan-input-group">
                          <label className="add-plan-label">
                            Point Label{" "}
                            <span className="add-plan-label-req">*</span>
                          </label>
                          <div className="add-plan-input-wrap">
                            <span className="add-plan-input-icon">
                              <MdCheckCircle size={17} />
                            </span>
                            <input
                              type="text"
                              className={`add-plan-field ${
                                labelError ? "add-plan-field--error" : ""
                              }`}
                              placeholder="e.g. Unlimited product listings"
                              value={item.label}
                              onChange={(e) =>
                                handleBulletFieldChange(
                                  index,
                                  "label",
                                  e.target.value,
                                )
                              }
                            />
                          </div>
                          {labelError && (
                            <div className="add-plan-error-msg">
                              {labelError}
                            </div>
                          )}
                        </div>

                        <div className="add-plan-input-group">
                          <label className="add-plan-label">
                            Info / Tooltip Note
                          </label>
                          <div className="add-plan-input-wrap">
                            <span className="add-plan-input-icon">
                              <MdInfoOutline size={17} />
                            </span>
                            <input
                              type="text"
                              className="add-plan-field"
                              placeholder="e.g. Includes bulk CSV import"
                              value={item.info}
                              onChange={(e) =>
                                handleBulletFieldChange(
                                  index,
                                  "info",
                                  e.target.value,
                                )
                              }
                            />
                          </div>
                        </div>
                      </div>

                      {/* Drag & Drop Icon File + Direct Icon URL */}
                      <div className="add-plan-form-row add-plan-form-row--two">
                        <div className="add-plan-input-group add-plan-input-group--last">
                          <label className="add-plan-label">
                            Bullet Icon (Drag & Drop or Browse)
                          </label>
                          <div
                            className={`add-plan-icon-dropzone ${
                              isIconDropActive
                                ? "add-plan-icon-dropzone--active"
                                : ""
                            }`}
                            onDragOver={(e) =>
                              handleIconDropzoneDragOver(e, index)
                            }
                            onDragLeave={handleIconDropzoneDragLeave}
                            onDrop={(e) => handleIconDropzoneDrop(e, index)}
                            onClick={() =>
                              iconInputRefs.current[String(index)]?.click()
                            }
                          >
                            <div className="add-plan-dropzone-left">
                              <div className="add-plan-dropzone-thumb">
                                {item.previewUrl ? (
                                  <img
                                    src={item.previewUrl}
                                    alt={item.label || `Icon ${index + 1}`}
                                  />
                                ) : (
                                  <MdCloudUpload size={20} />
                                )}
                              </div>
                              <div style={{ minWidth: 0 }}>
                                <p className="add-plan-dropzone-title">
                                  Drag icon here or <span>Browse</span>
                                </p>
                                <p className="add-plan-dropzone-sub">
                                  {item.iconFile
                                    ? item.iconFile.name
                                    : item.iconUrl
                                      ? item.iconUrl
                                      : "PNG, JPG, WEBP, GIF up to 5MB"}
                                </p>
                              </div>
                            </div>

                            {(item.iconFile || item.iconUrl) && (
                              <button
                                type="button"
                                className="add-plan-clear-icon-btn"
                                title="Clear icon"
                                onClick={(e) => handleClearBulletIcon(e, index)}
                              >
                                <MdDeleteOutline size={16} />
                              </button>
                            )}
                          </div>

                          <input
                            ref={(el) => {
                              iconInputRefs.current[String(index)] = el;
                            }}
                            type="file"
                            accept="image/*"
                            style={{ display: "none" }}
                            onChange={(e) => {
                              if (e.target.files?.[0]) {
                                processBulletIconFile(index, e.target.files[0]);
                              }
                            }}
                          />
                        </div>

                        <div className="add-plan-input-group add-plan-input-group--last">
                          <label className="add-plan-label">
                            Or Direct Icon URL
                          </label>
                          <div className="add-plan-input-wrap">
                            <span className="add-plan-input-icon">
                              <MdLink size={17} />
                            </span>
                            <input
                              type="text"
                              className="add-plan-field"
                              placeholder="https://example.com/icon.png"
                              value={item.iconUrl}
                              onChange={(e) =>
                                handleBulletFieldChange(
                                  index,
                                  "iconUrl",
                                  e.target.value,
                                )
                              }
                            />
                          </div>
                          <p className="add-plan-helper-text">
                            Uploaded files override the URL automatically on
                            save.
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 4. Recommendation & Status */}
            <div className="add-plan-card add-plan-card--last">
              <div className="add-plan-toggle-list">
                <div className="add-plan-toggle-row">
                  <div>
                    <p className="add-plan-toggle-title">
                      Recommended Plan Badge
                    </p>
                    <p className="add-plan-toggle-desc">
                      Highlight this package as recommended on frontend pricing
                      cards.
                    </p>
                  </div>
                  <DataTableStatusToggle
                    active={formData.isRecommended}
                    isUpdating={false}
                    onChange={() =>
                      setFormData((prev) => ({
                        ...prev,
                        isRecommended: !prev.isRecommended,
                      }))
                    }
                  />
                </div>

                <div className="add-plan-toggle-row">
                  <div>
                    <p className="add-plan-toggle-title">Active Status</p>
                    <p className="add-plan-toggle-desc">
                      Only active packages are available for selection and
                      checkout.
                    </p>
                  </div>
                  <DataTableStatusToggle
                    active={formData.status === "active"}
                    isUpdating={false}
                    onChange={() =>
                      setFormData((prev) => ({
                        ...prev,
                        status:
                          prev.status === "active" ? "inactive" : "active",
                      }))
                    }
                  />
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: Live Realistic Plan Card Preview */}
          <div className="add-plan-preview-pane">
            <div className="add-plan-preview-card">
              <div className="add-plan-preview-header">
                <span className="add-plan-preview-heading">Live Plan Card</span>
                <span className="add-plan-preview-tag">
                  {isEditMode ? "Edit Mode" : "New Plan"}
                </span>
              </div>

              <div
                className={`add-plan-plan-card ${
                  formData.isRecommended
                    ? "add-plan-plan-card--recommended"
                    : ""
                }`}
              >
                <div className="add-plan-card-top-row">
                  {formData.isRecommended ? (
                    <span className="add-plan-rec-pill">
                      <MdStar size={12} /> Recommended
                    </span>
                  ) : (
                    <span />
                  )}

                  {hasDiscount && (
                    <span className="add-plan-save-badge">
                      Save {formatINR(savingsAmount)}
                    </span>
                  )}
                </div>

                <h4 className="add-plan-preview-name">
                  {formData.name.trim() || "Package Name"}
                </h4>
                <p className="add-plan-preview-slug">{normalizedPlanPreview}</p>

                <div className="add-plan-price-block">
                  <div className="add-plan-price-line">
                    <span className="add-plan-price-main">
                      {formatINR(formData.price)}
                    </span>
                    {hasDiscount && comparePrice !== null && (
                      <span className="add-plan-price-cut">
                        {formatINR(comparePrice)}
                      </span>
                    )}
                  </div>
                  <span className="add-plan-price-dur">
                    {selectedDuration
                      ? `Billed for ${selectedDuration.label} (${selectedDuration.totalDays} days)`
                      : "Select a duration"}
                  </span>
                </div>

                <div className="add-plan-card-divider" />

                <div className="add-plan-preview-features">
                  {formData.content.some((c) => c.label.trim()) ? (
                    formData.content
                      .filter((c) => c.label.trim())
                      .map((c) => (
                        <div key={c.id} className="add-plan-feature-row">
                          <span
                            className={`add-plan-feature-icon ${
                              c.previewUrl ? "add-plan-feature-icon--image" : ""
                            }`}
                          >
                            {c.previewUrl ? (
                              <img src={c.previewUrl} alt={c.label} />
                            ) : (
                              <MdCheckCircle size={14} />
                            )}
                          </span>
                          <div className="add-plan-feature-text">
                            <span className="add-plan-feature-label">
                              {c.label}
                            </span>
                            {c.info.trim() && (
                              <span className="add-plan-feature-info">
                                {c.info}
                              </span>
                            )}
                          </div>
                        </div>
                      ))
                  ) : (
                    <p className="add-plan-preview-empty">
                      Add feature bullet points to preview them here.
                    </p>
                  )}
                </div>
              </div>

              <div className="add-plan-form-footer">
                <button
                  type="button"
                  className="add-plan-back-btn"
                  onClick={() => navigate("/owner/plans")}
                  disabled={isSubmitting}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="add-plan-save-btn"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <>
                      <span className="add-plan-spinner" /> Saving...
                    </>
                  ) : (
                    <>
                      <MdSave size={17} />
                      {isEditMode ? "Update Plan" : "Create Plan"}
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
