import React, { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import {
  MdArrowBack,
  MdCalendarToday,
  MdDateRange,
  MdLabel,
  MdSave,
  MdSchedule,
} from "react-icons/md";
import {
  useCreatePlanDurationMutation,
  useGetPlanDurationByIdQuery,
  useUpdatePlanDurationMutation,
} from "../../../features/plan/planApi";
import type { PlanDurationType } from "../../../features/plan/planTypes";
import { DataTableStatusToggle } from "../../../components/common/DataTable/DataTable";
import { FullScreenLoader } from "../../../components/common/FullScreenLoader";
import { useHeader } from "../../../layout/LayoutContext";
import "../../../styles/plan/AddPlanDuration.css";

interface PlanDurationFormState {
  label: string;
  type: PlanDurationType;
  years: string;
  months: string;
  days: string;
  isActive: boolean;
}

const INITIAL_FORM: PlanDurationFormState = {
  label: "",
  type: "month",
  years: "0",
  months: "1",
  days: "0",
  isActive: true,
};

export default function AddPlanDuration(): React.ReactElement {
  const { id: durationId } = useParams<{ id: string }>();
  const isEditMode = Boolean(durationId);
  const navigate = useNavigate();
  const { setHeaderConfig } = useHeader();

  const [formData, setFormData] = useState<PlanDurationFormState>(INITIAL_FORM);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const {
    data: durationResponse,
    isLoading: isFetchingDuration,
    isError: isDurationFetchError,
  } = useGetPlanDurationByIdQuery(durationId as string, {
    skip: !isEditMode,
  });

  const [createPlanDuration, { isLoading: isCreating }] =
    useCreatePlanDurationMutation();
  const [updatePlanDuration, { isLoading: isUpdating }] =
    useUpdatePlanDurationMutation();

  useEffect(() => {
    setHeaderConfig({
      title: isEditMode ? "Edit Plan Duration" : "Create Plan Duration",
      subtitle: isEditMode
        ? "Update duration label, type, and day/month/year values"
        : "Define a flexible day, month, or year duration for plans",
    });
  }, [setHeaderConfig, isEditMode]);

  useEffect(() => {
    if (isEditMode && durationResponse?.data) {
      const item = durationResponse.data;
      setFormData({
        label: item.label || "",
        type: item.type || "month",
        years: String(item.years ?? 0),
        months: String(item.months ?? 0),
        days: String(item.days ?? 0),
        isActive: Boolean(item.isActive),
      });
    }
  }, [isEditMode, durationResponse]);

  const previewTotals = useMemo(() => {
    const years = Math.max(0, Number(formData.years) || 0);
    const months = Math.max(0, Number(formData.months) || 0);
    const days = Math.max(0, Number(formData.days) || 0);

    const totalMonths = Number((years * 12 + months + days / 30).toFixed(2));
    const totalDays = years * 365 + months * 30 + days;

    return { years, months, days, totalMonths, totalDays };
  }, [formData.years, formData.months, formData.days]);

  const handleFieldChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (errors[name] || errors.duration) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        delete next.duration;
        return next;
      });
    }
  };

  const validateForm = (): boolean => {
    const nextErrors: Record<string, string> = {};

    if (!formData.label.trim()) {
      nextErrors.label = "Duration label is required.";
    }

    if (!["day", "month", "year"].includes(formData.type)) {
      nextErrors.type = "Please select a valid duration type.";
    }

    const yearsNum = Number(formData.years);
    const monthsNum = Number(formData.months);
    const daysNum = Number(formData.days);

    if (Number.isNaN(yearsNum) || yearsNum < 0) {
      nextErrors.years = "Years must be 0 or greater.";
    }
    if (Number.isNaN(monthsNum) || monthsNum < 0) {
      nextErrors.months = "Months must be 0 or greater.";
    }
    if (Number.isNaN(daysNum) || daysNum < 0) {
      nextErrors.days = "Days must be 0 or greater.";
    }

    const safeYears = Number.isNaN(yearsNum) ? 0 : yearsNum;
    const safeMonths = Number.isNaN(monthsNum) ? 0 : monthsNum;
    const safeDays = Number.isNaN(daysNum) ? 0 : daysNum;

    if (safeYears === 0 && safeMonths === 0 && safeDays === 0) {
      nextErrors.duration =
        "Enter at least one non-zero value across years, months, or days.";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) {
      toast.error("Please fix the highlighted fields.");
      return;
    }

    const payload = {
      label: formData.label.trim(),
      type: formData.type,
      years: Math.max(0, Number(formData.years) || 0),
      months: Math.max(0, Number(formData.months) || 0),
      days: Math.max(0, Number(formData.days) || 0),
      isActive: formData.isActive,
    };

    try {
      if (isEditMode && durationId) {
        await updatePlanDuration({ durationId, ...payload }).unwrap();
        toast.success("Plan duration updated!");
      } else {
        await createPlanDuration(payload).unwrap();
        toast.success("Plan duration created!");
      }
      navigate("/owner/plan-durations/list");
    } catch (err: any) {
      console.error("Failed to save plan duration:", err);
      toast.error(err?.data?.message || "Operation failed. Please try again.");
    }
  };

  if (isFetchingDuration) {
    return (
      <FullScreenLoader
        title="Loading Plan Duration"
        subtitle="Retrieving duration details..."
      />
    );
  }

  if (isEditMode && isDurationFetchError) {
    return (
      <div className="pdr-error-state">
        <p className="pdr-error-heading">
          Failed to load plan duration details.
        </p>
        <button
          type="button"
          className="pdr-back-btn"
          onClick={() => navigate("/owner/plan-durations/list")}
        >
          Back to Plan Durations
        </button>
      </div>
    );
  }

  const isSubmitting = isCreating || isUpdating;

  return (
    <div className="pdr-create-wrapper">
      <div className="pdr-top-bar">
        <div>
          <h1 className="pdr-top-title">
            {isEditMode ? "Edit Plan Duration" : "Create Plan Duration"}
          </h1>
          <p className="pdr-top-subtitle">
            {isEditMode
              ? "Update duration label, billing unit type, and breakdown values."
              : "Configure a flexible day, month, or year duration for packages."}
          </p>
        </div>
        <button
          type="button"
          className="pdr-back-btn"
          onClick={() => navigate("/owner/plan-durations/list")}
        >
          <MdArrowBack size={18} /> Back to Durations
        </button>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="pdr-grid-layout">
          {/* LEFT COLUMN */}
          <div className="pdr-main-col">
            {/* 1. Basic Duration Details */}
            <div className="pdr-card">
              <div className="pdr-card-head">
                <div className="pdr-card-icon">
                  <MdLabel />
                </div>
                <div>
                  <h3 className="pdr-card-title">Duration Details</h3>
                  <p className="pdr-card-desc">
                    Label shown to admins/vendors and primary duration type.
                  </p>
                </div>
              </div>

              <div className="pdr-form-row pdr-form-row--two">
                <div className="pdr-input-group pdr-input-group--last">
                  <label className="pdr-label">
                    Duration Label <span className="pdr-label-req">*</span>
                  </label>
                  <div className="pdr-input-wrap">
                    <span className="pdr-input-icon">
                      <MdLabel size={18} />
                    </span>
                    <input
                      type="text"
                      name="label"
                      className={`pdr-field ${
                        errors.label ? "pdr-field--error" : ""
                      }`}
                      placeholder="e.g. 1 Month, 7 Days Trial, 1 Year"
                      value={formData.label}
                      onChange={handleFieldChange}
                    />
                  </div>
                  {errors.label && (
                    <div className="pdr-error-msg">{errors.label}</div>
                  )}
                </div>

                <div className="pdr-input-group pdr-input-group--last">
                  <label className="pdr-label">
                    Duration Type <span className="pdr-label-req">*</span>
                  </label>
                  <select
                    name="type"
                    className={`pdr-select ${
                      errors.type ? "pdr-select--error" : ""
                    }`}
                    value={formData.type}
                    onChange={handleFieldChange}
                  >
                    <option value="day">Day</option>
                    <option value="month">Month</option>
                    <option value="year">Year</option>
                  </select>
                  {errors.type && (
                    <div className="pdr-error-msg">{errors.type}</div>
                  )}
                </div>
              </div>
            </div>

            {/* 2. Time Breakdown */}
            <div className="pdr-card">
              <div className="pdr-card-head">
                <div className="pdr-card-icon">
                  <MdDateRange />
                </div>
                <div>
                  <h3 className="pdr-card-title">Time Breakdown</h3>
                  <p className="pdr-card-desc">
                    Combine years, months, and days flexibly (e.g., 1 year + 6
                    months).
                  </p>
                </div>
              </div>

              <div className="pdr-form-row pdr-form-row--three">
                <div className="pdr-input-group pdr-input-group--last">
                  <label className="pdr-label">Years</label>
                  <div className="pdr-input-wrap">
                    <span className="pdr-input-icon">
                      <MdCalendarToday size={17} />
                    </span>
                    <input
                      type="number"
                      min={0}
                      step={1}
                      name="years"
                      className={`pdr-field ${
                        errors.years ? "pdr-field--error" : ""
                      }`}
                      value={formData.years}
                      onChange={handleFieldChange}
                    />
                  </div>
                  {errors.years && (
                    <div className="pdr-error-msg">{errors.years}</div>
                  )}
                </div>

                <div className="pdr-input-group pdr-input-group--last">
                  <label className="pdr-label">Months</label>
                  <div className="pdr-input-wrap">
                    <span className="pdr-input-icon">
                      <MdDateRange size={17} />
                    </span>
                    <input
                      type="number"
                      min={0}
                      step={1}
                      name="months"
                      className={`pdr-field ${
                        errors.months ? "pdr-field--error" : ""
                      }`}
                      value={formData.months}
                      onChange={handleFieldChange}
                    />
                  </div>
                  {errors.months && (
                    <div className="pdr-error-msg">{errors.months}</div>
                  )}
                </div>

                <div className="pdr-input-group pdr-input-group--last">
                  <label className="pdr-label">Days</label>
                  <div className="pdr-input-wrap">
                    <span className="pdr-input-icon">
                      <MdSchedule size={17} />
                    </span>
                    <input
                      type="number"
                      min={0}
                      step={1}
                      name="days"
                      className={`pdr-field ${
                        errors.days ? "pdr-field--error" : ""
                      }`}
                      value={formData.days}
                      onChange={handleFieldChange}
                    />
                  </div>
                  {errors.days && (
                    <div className="pdr-error-msg">{errors.days}</div>
                  )}
                </div>
              </div>

              {errors.duration && (
                <div className="pdr-error-msg">{errors.duration}</div>
              )}
              <p className="pdr-helper-text">
                Totals calculate automatically using 12 months/year, 30
                days/month, and 365 days/year.
              </p>
            </div>

            {/* 3. Availability Status */}
            <div className="pdr-card pdr-card--last">
              <div className="pdr-status-row">
                <div>
                  <p className="pdr-status-title">Active Status</p>
                  <p className="pdr-status-desc">
                    Inactive durations stay saved but are hidden from new plan
                    selection.
                  </p>
                </div>
                <DataTableStatusToggle
                  active={formData.isActive}
                  isUpdating={false}
                  onChange={() =>
                    setFormData((prev) => ({
                      ...prev,
                      isActive: !prev.isActive,
                    }))
                  }
                />
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: Live Summary & Submit */}
          <div className="pdr-preview-pane">
            <div className="pdr-preview-card">
              <div className="pdr-preview-header">
                <span className="pdr-preview-heading">Duration Summary</span>
                <span className="pdr-preview-tag">
                  {isEditMode ? "Edit Mode" : "New Duration"}
                </span>
              </div>

              <div className="pdr-preview-hero">
                <div className="pdr-preview-badge-ring">
                  <MdSchedule size={26} />
                </div>
                <h4 className="pdr-preview-name">
                  {formData.label.trim() || "Duration Label"}
                </h4>
                <p className="pdr-preview-sub">
                  Type:{" "}
                  <strong className="text-capitalize">{formData.type}</strong>
                </p>
              </div>

              <div className="pdr-preview-totals">
                <div className="pdr-total-box pdr-total-box--months">
                  <span className="pdr-total-num">
                    {previewTotals.totalMonths}
                  </span>
                  <span className="pdr-total-lbl">Total Months</span>
                </div>
                <div className="pdr-total-box pdr-total-box--days">
                  <span className="pdr-total-num">
                    {previewTotals.totalDays}
                  </span>
                  <span className="pdr-total-lbl">Total Days</span>
                </div>
              </div>

              <div className="pdr-preview-specs">
                <div className="pdr-spec-row">
                  <span className="pdr-spec-label">Years:</span>
                  <span className="pdr-spec-val">{previewTotals.years}</span>
                </div>
                <div className="pdr-spec-row">
                  <span className="pdr-spec-label">Months:</span>
                  <span className="pdr-spec-val">{previewTotals.months}</span>
                </div>
                <div className="pdr-spec-row">
                  <span className="pdr-spec-label">Days:</span>
                  <span className="pdr-spec-val">{previewTotals.days}</span>
                </div>
                <div className="pdr-spec-row pdr-spec-row--last">
                  <span className="pdr-spec-label">Status:</span>
                  <span className="pdr-spec-val">
                    {formData.isActive ? "Active" : "Inactive"}
                  </span>
                </div>
              </div>

              <div className="pdr-form-footer">
                <button
                  type="button"
                  className="pdr-back-btn"
                  onClick={() => navigate("/owner/plan-durations/list")}
                  disabled={isSubmitting}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="pdr-save-btn"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <>
                      <span className="pdr-spinner" /> Saving...
                    </>
                  ) : (
                    <>
                      <MdSave size={17} />
                      {isEditMode ? "Update Duration" : "Create Duration"}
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
