import React, { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import {
  MdArrowBack,
  MdCloudUpload,
  MdDeleteOutline,
  MdEmail,
  MdImage,
  MdLocationOn,
  MdLock,
  MdPerson,
  MdPhone,
  MdSave,
  MdShield,
  MdVisibility,
  MdVisibilityOff,
} from "react-icons/md";

import countryCodesRaw from "../../../assets/countryCodes.json";
import {
  useCreateAdminMutation,
  useGetAdminByIdQuery,
  useUpdateAdminMutation,
} from "../../../features/admin/adminApi";
import { useHeader } from "../../../layout/LayoutContext";
import { resolveMediaUrl } from "../../../config/api";
import { FullScreenLoader } from "../../../components/common/FullScreenLoader";
import "../../../styles/Admin.css";

interface CountryCodeItem {
  flag: string;
  country: string;
  code?: string;
  dial_code: string;
}

interface AdminFormState {
  fullName: string;
  email: string;
  password: string;
  countryCode: string;
  phone: string;
  address: string;
}

const countryCodes = countryCodesRaw as CountryCodeItem[];
const DEFAULT_COUNTRY_CODE = "+91";

const INITIAL_FORM: AdminFormState = {
  fullName: "",
  email: "",
  password: "",
  countryCode: DEFAULT_COUNTRY_CODE,
  phone: "",
  address: "",
};

function normalizeDialCode(rawCode?: string): string {
  const trimmed = (rawCode ?? "").trim();
  if (!trimmed) return DEFAULT_COUNTRY_CODE;
  return trimmed.startsWith("+") ? trimmed : `+${trimmed}`;
}

export default function CreateAdmin(): React.ReactElement {
  const { id: adminId } = useParams<{ id: string }>();
  const isEditMode = Boolean(adminId);
  const navigate = useNavigate();
  const { setHeaderConfig } = useHeader();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [formData, setFormData] = useState<AdminFormState>(INITIAL_FORM);
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isDragOver, setIsDragOver] = useState<boolean>(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Searchable country code dropdown state
  const [ccOpen, setCcOpen] = useState<boolean>(false);
  const [ccSearch, setCcSearch] = useState<string>("");
  const ccContainerRef = useRef<HTMLDivElement>(null);
  const ccSearchInputRef = useRef<HTMLInputElement>(null);

  const {
    data: adminResponse,
    isLoading: isFetchingAdmin,
    isError: isAdminFetchError,
  } = useGetAdminByIdQuery(adminId as string, {
    skip: !isEditMode,
  });

  const [createAdmin, { isLoading: isCreating }] = useCreateAdminMutation();
  const [updateAdmin, { isLoading: isUpdating }] = useUpdateAdminMutation();

  useEffect(() => {
    setHeaderConfig({
      title: isEditMode ? "Edit Admin" : "Create Admin",
      subtitle: isEditMode
        ? "Update admin account details, contact info, and profile image"
        : "Add a new administrator account for your platform",
    });
  }, [setHeaderConfig, isEditMode]);

  // Populate form when editing (Get by ID)
  useEffect(() => {
    if (isEditMode && adminResponse?.data) {
      const admin = adminResponse.data;
      setFormData({
        fullName: admin.fullName || "",
        email: admin.email || "",
        password: "",
        countryCode: normalizeDialCode(admin.countryCode),
        phone: admin.phone || "",
        address: admin.address || "",
      });

      if (admin.profilePicture) {
        setImagePreview(resolveMediaUrl(admin.profilePicture));
      } else {
        setImagePreview(null);
      }
      setAvatarFile(null);
    }
  }, [isEditMode, adminResponse]);

  // Close country code dropdown on outside click or Escape
  useEffect(() => {
    if (!ccOpen) return;

    const handleClickOutside = (e: MouseEvent) => {
      if (
        ccContainerRef.current &&
        !ccContainerRef.current.contains(e.target as Node)
      ) {
        setCcOpen(false);
        setCcSearch("");
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setCcOpen(false);
        setCcSearch("");
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [ccOpen]);

  useEffect(() => {
    if (ccOpen) {
      ccSearchInputRef.current?.focus();
    }
  }, [ccOpen]);

  const selectedCountry = useMemo(() => {
    return (
      countryCodes.find((c) => c.dial_code === formData.countryCode) ??
      countryCodes.find((c) => c.dial_code === DEFAULT_COUNTRY_CODE) ??
      countryCodes[0]
    );
  }, [formData.countryCode]);

  const filteredCountries = useMemo(() => {
    const q = ccSearch.trim().toLowerCase();
    if (!q) return countryCodes;
    const qDigits = q.replace(/^\+/, "");
    return countryCodes.filter((item) => {
      const nameMatch = item.country.toLowerCase().includes(q);
      const codeMatch = item.code?.toLowerCase().includes(q);
      const dialMatch =
        item.dial_code.toLowerCase().includes(q) ||
        (qDigits.length > 0 &&
          item.dial_code.replace(/^\+/, "").includes(qDigits));
      return Boolean(nameMatch || codeMatch || dialMatch);
    });
  }, [ccSearch]);

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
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

  const processImageFile = (file: File) => {
    if (!file.type.startsWith("image/")) {
      toast.error("Please upload an image file (PNG, JPG, WEBP).");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image file size exceeds 5MB limit.");
      return;
    }

    setAvatarFile(file);
    setImagePreview(URL.createObjectURL(file));

    if (errors.profilePicture) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next.profilePicture;
        return next;
      });
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    if (e.dataTransfer.files?.[0]) {
      processImageFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) {
      processImageFile(e.target.files[0]);
    }
  };

  const handleRemoveImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    setAvatarFile(null);
    setImagePreview(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const validateForm = () => {
    const nextErrors: Record<string, string> = {};
    if (!formData.fullName.trim()) {
      nextErrors.fullName = "Full name is required.";
    }
    if (!formData.email.trim()) {
      nextErrors.email = "Email address is required.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      nextErrors.email = "Please enter a valid email address.";
    }
    if (!isEditMode && !formData.password.trim()) {
      nextErrors.password = "Password is required.";
    } else if (
      formData.password.trim() &&
      formData.password.trim().length < 6
    ) {
      nextErrors.password = "Password must be at least 6 characters.";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) {
      toast.error("Please complete all required fields.");
      return;
    }

    const payload = new FormData();
    payload.append("fullName", formData.fullName.trim());
    payload.append("email", formData.email.trim());

    if (formData.address.trim()) {
      payload.append("address", formData.address.trim());
    }
    if (formData.phone.trim()) {
      payload.append("countryCode", normalizeDialCode(formData.countryCode));
      payload.append("phone", formData.phone.trim());
    }
    if (formData.password.trim()) {
      payload.append("password", formData.password.trim());
    }
    if (avatarFile) {
      payload.append("profile_picture", avatarFile);
    }

    try {
      if (isEditMode && adminId) {
        await updateAdmin({ id: adminId, payload }).unwrap();
        toast.success("Admin updated successfully!");
      } else {
        await createAdmin(payload).unwrap();
        toast.success("Admin created successfully!");
      }
      navigate("/owner/admin/list");
    } catch (err: any) {
      console.error("Failed to save admin:", err);
      toast.error(err?.data?.message || "Operation failed. Please try again.");
    }
  };

  const getInitials = (name?: string): string => {
    if (!name || !name.trim()) return "AD";
    const words = name.trim().split(/\s+/);
    if (words.length === 1) return words[0].charAt(0).toUpperCase();
    return `${words[0].charAt(0)}${words[words.length - 1].charAt(0)}`.toUpperCase();
  };

  if (isFetchingAdmin) {
    return (
      <FullScreenLoader
        title="Loading Admin"
        subtitle="Retrieving admin account details..."
      />
    );
  }

  if (isEditMode && isAdminFetchError) {
    return (
      <div className="adm-error-state">
        <p className="adm-error-heading">Failed to load admin details.</p>
        <button
          type="button"
          className="adm-back-btn"
          onClick={() => navigate("/owner/admin/list")}
        >
          Back to Admins
        </button>
      </div>
    );
  }

  const isSubmitting = isCreating || isUpdating;

  return (
    <div className="adm-create-wrapper">
      {/* Top Bar */}
      <div className="adm-top-bar">
        <div>
          <h1 className="adm-top-title">
            {isEditMode ? "Edit Admin Account" : "Create New Admin"}
          </h1>
          <p className="adm-top-subtitle">
            {isEditMode
              ? "Modify administrator credentials, contact number, and profile photo."
              : "Set up credentials, contact details, and profile picture for a new admin."}
          </p>
        </div>
        <button
          type="button"
          className="adm-back-btn"
          onClick={() => navigate("/owner/admin/list")}
        >
          <MdArrowBack size={18} /> Back to Admins
        </button>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="adm-grid-layout">
          {/* LEFT COLUMN */}
          <div className="adm-main-col">
            {/* 1. Profile Picture Drag & Drop */}
            <div className="adm-card">
              <div className="adm-card-head">
                <div className="adm-card-icon">
                  <MdImage />
                </div>
                <div>
                  <h3 className="adm-card-title">Profile Picture</h3>
                  <p className="adm-card-desc">
                    Upload an avatar image for the administrator profile.
                  </p>
                </div>
              </div>

              {imagePreview ? (
                <div className="adm-uploaded-view">
                  <img src={imagePreview} alt="Admin Avatar Preview" />
                  <div className="adm-uploaded-actions">
                    <button
                      type="button"
                      className="adm-icon-action-btn"
                      onClick={() => fileInputRef.current?.click()}
                      title="Change Photo"
                    >
                      <MdCloudUpload size={18} />
                    </button>
                    <button
                      type="button"
                      className="adm-icon-action-btn adm-icon-action-btn--danger"
                      onClick={handleRemoveImage}
                      title="Remove Photo"
                    >
                      <MdDeleteOutline size={18} />
                    </button>
                  </div>
                </div>
              ) : (
                <div
                  className={`adm-upload-box ${
                    isDragOver ? "adm-upload-box--active" : ""
                  } ${errors.profilePicture ? "adm-upload-box--error" : ""}`}
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                >
                  <div className="adm-upload-ring">
                    <MdCloudUpload size={28} />
                  </div>
                  <p className="adm-upload-title">
                    Drag & drop photo here, or <span>Browse files</span>
                  </p>
                  <p className="adm-upload-subtitle">
                    Square image recommended · PNG, JPG, or WEBP up to 5MB
                  </p>
                  <span className="adm-upload-badge">Drag & Drop Ready</span>
                </div>
              )}

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                style={{ display: "none" }}
                onChange={handleFileSelect}
              />
              {errors.profilePicture && (
                <div className="adm-error-msg">{errors.profilePicture}</div>
              )}
            </div>

            {/* 2. Account & Credentials */}
            <div className="adm-card">
              <div className="adm-card-head">
                <div className="adm-card-icon">
                  <MdShield />
                </div>
                <div>
                  <h3 className="adm-card-title">Account & Security</h3>
                  <p className="adm-card-desc">
                    Basic identity details and sign-in credentials.
                  </p>
                </div>
              </div>

              <div className="adm-form-row adm-form-row--two">
                <div className="adm-input-group">
                  <label className="adm-label">
                    Full Name <span className="adm-label-req">*</span>
                  </label>
                  <div className="adm-input-wrap">
                    <span className="adm-input-icon">
                      <MdPerson size={18} />
                    </span>
                    <input
                      type="text"
                      name="fullName"
                      className={`adm-field ${
                        errors.fullName ? "adm-field--error" : ""
                      }`}
                      placeholder="e.g. Gurjot Singh"
                      value={formData.fullName}
                      onChange={handleInputChange}
                    />
                  </div>
                  {errors.fullName && (
                    <div className="adm-error-msg">{errors.fullName}</div>
                  )}
                </div>

                <div className="adm-input-group">
                  <label className="adm-label">
                    Email Address <span className="adm-label-req">*</span>
                  </label>
                  <div className="adm-input-wrap">
                    <span className="adm-input-icon">
                      <MdEmail size={18} />
                    </span>
                    <input
                      type="email"
                      name="email"
                      className={`adm-field ${
                        errors.email ? "adm-field--error" : ""
                      }`}
                      placeholder="e.g. admin@domain.com"
                      value={formData.email}
                      onChange={handleInputChange}
                    />
                  </div>
                  {errors.email && (
                    <div className="adm-error-msg">{errors.email}</div>
                  )}
                </div>
              </div>

              <div className="adm-input-group adm-input-group--last">
                <label className="adm-label">
                  Password{" "}
                  {!isEditMode && <span className="adm-label-req">*</span>}
                </label>
                <div className="adm-input-wrap">
                  <span className="adm-input-icon">
                    <MdLock size={18} />
                  </span>
                  <input
                    type={showPassword ? "text" : "password"}
                    name="password"
                    className={`adm-field adm-field--password ${
                      errors.password ? "adm-field--error" : ""
                    }`}
                    placeholder={
                      isEditMode
                        ? "Leave blank to keep existing password"
                        : "Enter password (min 6 characters)"
                    }
                    value={formData.password}
                    onChange={handleInputChange}
                  />
                  <button
                    type="button"
                    className="adm-password-toggle"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                    title={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? (
                      <MdVisibilityOff size={18} />
                    ) : (
                      <MdVisibility size={18} />
                    )}
                  </button>
                </div>
                {errors.password && (
                  <div className="adm-error-msg">{errors.password}</div>
                )}
              </div>
            </div>

            {/* 3. Contact & Address */}
            <div className="adm-card adm-card--last">
              <div className="adm-card-head">
                <div className="adm-card-icon">
                  <MdPhone />
                </div>
                <div>
                  <h3 className="adm-card-title">Contact & Location</h3>
                  <p className="adm-card-desc">
                    Optional phone number and address details.
                  </p>
                </div>
              </div>

              <div className="adm-input-group">
                <label className="adm-label">Phone Number (Optional)</label>
                <div className="adm-phone-row">
                  <div className="adm-cc-wrapper" ref={ccContainerRef}>
                    <button
                      type="button"
                      className="adm-cc-trigger"
                      aria-label="Select country code"
                      aria-expanded={ccOpen}
                      onClick={() => setCcOpen((prev) => !prev)}
                    >
                      {selectedCountry?.flag && (
                        <img
                          src={selectedCountry.flag}
                          alt={selectedCountry.country}
                          className="adm-cc-flag"
                        />
                      )}
                      <span>{formData.countryCode}</span>
                      <span aria-hidden="true">▾</span>
                    </button>

                    {ccOpen && (
                      <div className="adm-cc-dropdown" role="listbox">
                        <div className="adm-cc-search-box">
                          <input
                            ref={ccSearchInputRef}
                            type="text"
                            className="adm-cc-search-input"
                            placeholder="Search country or +code..."
                            value={ccSearch}
                            onChange={(e) => setCcSearch(e.target.value)}
                          />
                        </div>
                        <ul className="adm-cc-list">
                          {filteredCountries.length > 0 ? (
                            filteredCountries.map((item, idx) => {
                              const isSelected =
                                item.dial_code === formData.countryCode &&
                                item.country === selectedCountry?.country;
                              return (
                                <li
                                  key={`${item.code ?? "cc"}-${item.country}-${idx}`}
                                >
                                  <button
                                    type="button"
                                    className={`adm-cc-item ${
                                      isSelected ? "is-selected" : ""
                                    }`}
                                    onClick={() => {
                                      setFormData((prev) => ({
                                        ...prev,
                                        countryCode: item.dial_code,
                                      }));
                                      setCcOpen(false);
                                      setCcSearch("");
                                    }}
                                  >
                                    <img
                                      src={item.flag}
                                      alt={item.country}
                                      className="adm-cc-flag"
                                    />
                                    <span className="adm-cc-name">
                                      {item.country}
                                    </span>
                                    <span className="adm-cc-dial">
                                      {item.dial_code}
                                    </span>
                                  </button>
                                </li>
                              );
                            })
                          ) : (
                            <li className="adm-cc-empty">
                              No matching country found
                            </li>
                          )}
                        </ul>
                      </div>
                    )}
                  </div>

                  <div className="adm-input-wrap adm-phone-input-wrap">
                    <span className="adm-input-icon">
                      <MdPhone size={18} />
                    </span>
                    <input
                      type="text"
                      name="phone"
                      className="adm-field"
                      placeholder="e.g. 8456835210"
                      maxLength={20}
                      value={formData.phone}
                      onChange={handleInputChange}
                    />
                  </div>
                </div>
              </div>

              <div className="adm-input-group adm-input-group--last">
                <label className="adm-label">Address (Optional)</label>
                <div className="adm-input-wrap adm-input-wrap--textarea">
                  <span className="adm-input-icon adm-input-icon--textarea">
                    <MdLocationOn size={18} />
                  </span>
                  <textarea
                    name="address"
                    className="adm-field adm-textarea"
                    placeholder="Enter full address..."
                    value={formData.address}
                    onChange={handleInputChange}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: Live Summary & Submit */}
          <div className="adm-preview-pane">
            <div className="adm-preview-card">
              <div className="adm-preview-header">
                <span className="adm-preview-heading">Admin Summary</span>
                <span className="adm-preview-tag">
                  {isEditMode ? "Edit Mode" : "New Admin"}
                </span>
              </div>

              <div className="adm-preview-hero">
                <div className="adm-preview-avatar-ring">
                  {imagePreview ? (
                    <img
                      src={imagePreview}
                      alt={formData.fullName || "Admin"}
                      className="adm-preview-avatar-img"
                    />
                  ) : (
                    <div className="adm-preview-avatar-fallback">
                      {getInitials(formData.fullName)}
                    </div>
                  )}
                </div>
                <h4 className="adm-preview-name">
                  {formData.fullName.trim() || "Admin Full Name"}
                </h4>
                <p className="adm-preview-email">
                  {formData.email.trim() || "admin@domain.com"}
                </p>
              </div>

              <div className="adm-preview-specs">
                <div className="adm-spec-row">
                  <span className="adm-spec-label">Phone:</span>
                  <span className="adm-spec-val">
                    {formData.phone.trim()
                      ? `${formData.countryCode} ${formData.phone.trim()}`
                      : "—"}
                  </span>
                </div>
                <div className="adm-spec-row">
                  <span className="adm-spec-label">Password:</span>
                  <span className="adm-spec-val">
                    {formData.password.trim()
                      ? "•••••••• (Set)"
                      : isEditMode
                        ? "Unchanged"
                        : "Required"}
                  </span>
                </div>
                <div className="adm-spec-row adm-spec-row--last">
                  <span className="adm-spec-label">Address:</span>
                  <span
                    className="adm-spec-val"
                    title={formData.address.trim() || undefined}
                  >
                    {formData.address.trim() || "—"}
                  </span>
                </div>
              </div>

              <div className="adm-form-footer">
                <button
                  type="button"
                  className="adm-back-btn"
                  onClick={() => navigate("/owner/admin/list")}
                  disabled={isSubmitting}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="adm-save-btn"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <>
                      <span className="adm-spinner" /> Saving...
                    </>
                  ) : (
                    <>
                      <MdSave size={17} />
                      {isEditMode ? "Update Admin" : "Create Admin"}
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
