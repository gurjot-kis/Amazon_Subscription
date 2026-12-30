import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import {
  useCreateThemeMutation,
  useGetThemeByIdQuery,
  useGetThemesQuery,
  useUpdateThemeMutation,
} from "../themeApi";
import type { ThemeFormData, ThemePanel } from "../themeTypes";
import { FullScreenLoader } from "../../../components/common/FullScreenLoader";
import { useHeader } from "../../../layout/LayoutContext";
import { ROUTES, VENDOR_ROUTES } from "../../../routes";
import { ALL_PATHS, COLOR_FIELDS, HEX, PRESETS, SECTIONS } from "./themeFields";
import ColorField from "./ColorField";
import ImageField from "./ImageField";
import MobilePreview from "./MobilePreview";
import "../../../styles/theme/ThemeForm.css";

const ASSET_URL = (import.meta.env.VITE_API_ASSET_URL as string) || "";
type ImageValue = File | "" | undefined;

interface Props {
  panel: ThemePanel;
  themeId?: string;
  stores?: { _id: string; store_name: string; store_logo?: string | null }[];
}

const read = (source: unknown, path: string): string => {
  const value = path.split(".").reduce<any>((acc, key) => acc?.[key], source);
  return value === undefined || value === null ? "" : String(value);
};

const write = (target: any, path: string, value: unknown) => {
  const keys = path.split(".");
  const last = keys.pop()!;
  keys.reduce((acc, key) => (acc[key] ??= {}), target)[last] = value;
};

const toUrl = (path?: string) =>
  !path ? "" : path.startsWith("http") ? path : `${ASSET_URL}${path}`;

function useImagePreview(value: ImageValue, saved: string, inherited: string) {
  const [fileUrl, setFileUrl] = useState("");
  useEffect(() => {
    if (!(value instanceof File)) return setFileUrl("");
    const url = URL.createObjectURL(value);
    setFileUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [value]);

  if (value instanceof File) return fileUrl;
  return toUrl(value === "" ? inherited : saved || inherited);
}

export default function ThemeForm({ panel, themeId, stores = [] }: Props) {
  const isEdit = Boolean(themeId);
  const navigate = useNavigate();
  const { setHeaderConfig } = useHeader();
  const listPath = panel === "admin" ? ROUTES.themes : VENDOR_ROUTES.themes;

  const [values, setValues] = useState<Record<string, string>>({});
  const [initial, setInitial] = useState<Record<string, string>>({});
  const [storeId, setStoreId] = useState("");
  const [logo, setLogo] = useState<ImageValue>(undefined);
  const [banner, setBanner] = useState<ImageValue>(undefined);
  const [tab, setTab] = useState("images");
  const loadedId = useRef<string | null>(null);

  const list = useGetThemesQuery({ panel, page: 1, limit: 1 });
  const defaultItem = list.data?.data?.find((t) => t.is_default);

  const edit = useGetThemeByIdQuery(
    { panel, themeId: themeId! },
    { skip: !isEdit, refetchOnMountOrArgChange: true },
  );
  const theme = edit.currentData?.data.theme;
  const isDefaultTheme = isEdit ? theme?.store_id === null : !storeId;
  const readOnly = panel === "vendor" && isEdit && theme?.store_id === null;

  const parent = useGetThemeByIdQuery(
    { panel, themeId: defaultItem?._id ?? "" },
    { skip: !defaultItem },
  );
  const inheritedTheme = isDefaultTheme
    ? undefined
    : parent.data?.data.resolved;

  const [createTheme, { isLoading: isCreating }] = useCreateThemeMutation();
  const [updateTheme, { isLoading: isUpdating }] = useUpdateThemeMutation();
  const isSaving = isCreating || isUpdating;

  useEffect(() => {
    setHeaderConfig({ title: isEdit ? "Edit Theme" : "Create Theme" });
  }, [isEdit, setHeaderConfig]);

  useEffect(() => {
    if (!theme || edit.isFetching || loadedId.current === theme._id) return;
    loadedId.current = theme._id;
    const saved = Object.fromEntries(ALL_PATHS.map((p) => [p, read(theme, p)]));
    setValues(saved);
    setInitial(saved);
    setLogo(undefined);
    setBanner(undefined);
  }, [theme, edit.isFetching]);

  const fallback = useMemo<Record<string, string>>(
    () => ({
      ...Object.fromEntries(COLOR_FIELDS.map(([p, , d]) => [p, d])),
      "layout.border_radius": "8",
      status_bar_style: "dark",
    }),
    [],
  );
  const inherited = (path: string) =>
    read(inheritedTheme, path) || fallback[path];
  const isInvalid = (path: string) => !!values[path] && !HEX.test(values[path]);
  const effective = (path: string) =>
    values[path] &&
    !(path.includes(".") && path !== "layout.border_radius" && isInvalid(path))
      ? values[path]
      : inherited(path);

  const setValue = (path: string, value: string) =>
    setValues((prev) => ({ ...prev, [path]: value }));

  const applyPreset = (main: string, pressed: string) =>
    setValues((prev) => ({
      ...prev,
      "colors.primary": main,
      "colors.input_focus": main,
      "text_colors.link": main,
      "tab_bar.active": main,
      "buttons.primary.background": main,
      "buttons.primary.text": "#ffffff",
      "buttons.primary.pressed_background": pressed,
    }));

  const logoPreview = useImagePreview(
    logo,
    theme?.branding?.logo ?? "",
    inheritedTheme?.branding.logo ?? "",
  );
  const bannerPreview = useImagePreview(
    banner,
    theme?.branding?.login_banner ?? "",
    inheritedTheme?.branding.login_banner ?? "",
  );

  const hasErrors = COLOR_FIELDS.some(([p]) => isInvalid(p));
  const changed = ALL_PATHS.filter(
    (p) => (values[p] ?? "") !== (initial[p] ?? ""),
  );
  const isDirty =
    changed.length > 0 || logo !== undefined || banner !== undefined;

  const needsStore =
    !isEdit && !storeId && (panel === "vendor" || !!defaultItem);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (readOnly || hasErrors || needsStore) return;

    const payload: any = {};
    changed.forEach((p) => write(payload, p, values[p] ?? ""));
    if (logo !== undefined) payload.logo = logo;
    if (banner !== undefined) payload.login_banner = banner;

    try {
      if (isEdit) {
        await updateTheme({
          panel,
          themeId: themeId!,
          data: payload as ThemeFormData,
        }).unwrap();
      } else {
        await createTheme({
          panel,
          data: { ...payload, ...(storeId && { store_id: storeId }) },
        }).unwrap();
      }
      toast.success(isEdit ? "Theme updated" : "Theme created");
      navigate(listPath);
    } catch (err: any) {
      toast.error(`Failed to ${isEdit ? "update" : "create"} theme`, {
        description:
          err?.data?.message || "Something went wrong. Please try again.",
      });
    }
  };

  if (
    list.isLoading ||
    parent.isLoading ||
    (isEdit && !edit.isError && (!theme || loadedId.current !== themeId))
  ) {
    return (
      <FullScreenLoader
        title="Loading Theme"
        subtitle="Retrieving theme details..."
      />
    );
  }

  if (edit.isError || list.isError || parent.isError) {
    return (
      <div className="themeform-state">
        <p>Couldn't load the theme.</p>
        <button
          type="button"
          className="themeform-primary"
          onClick={() => {
            list.refetch();
            if (isEdit) edit.refetch();
            if (defaultItem) parent.refetch();
          }}
        >
          Try again
        </button>
      </div>
    );
  }

  const section = SECTIONS.find((s) => s.id === tab);
  const vars = Object.fromEntries(
    ALL_PATHS.map((p) => [
      `--${p.replace(/\./g, "-")}`,
      p === "layout.border_radius" ? `${effective(p)}px` : effective(p),
    ]),
  );

  const selectedStoreName =
    stores.find((s) => s._id === storeId)?.store_name ||
    (isDefaultTheme ? "Global Default" : "Store Theme");

  return (
    <form className="themeform" onSubmit={handleSubmit} noValidate>
      <div className="themeform-main">
        <div className="themeform-topbar">
          <div className="themeform-scope">
            <span className="themeform-dot" />
            <span>{selectedStoreName}</span>
            <span className="themeform-panel-pill">{panel}</span>
          </div>
          {isDirty && !readOnly && (
            <span className="themeform-dirty">Unsaved changes</span>
          )}
        </div>

        {!isEdit && (
          <div className="themeform-card">
            <div className="themeform-store-head">
              <span className="themeform-label">Who is this theme for?</span>
              {needsStore && (
                <span className="themeform-help">
                  Choose a store card to continue.
                </span>
              )}
            </div>

            <div
              className="themeform-store-grid"
              role="radiogroup"
              aria-label="Target store"
            >
              {panel === "admin" && (
                <button
                  type="button"
                  role="radio"
                  aria-checked={storeId === ""}
                  disabled={!!defaultItem}
                  className={`themeform-store-card ${storeId === "" && !defaultItem ? "is-selected" : ""} ${defaultItem ? "is-disabled" : ""}`}
                  onClick={() => !defaultItem && setStoreId("")}
                >
                  <div className="themeform-store-thumb themeform-store-thumb--default">
                    <span>★</span>
                  </div>
                  <div className="themeform-store-meta">
                    <strong>Default theme</strong>
                    <span>
                      {defaultItem ? "Already created" : "All stores fallback"}
                    </span>
                  </div>
                </button>
              )}

              {stores.map((s) => {
                const selected = storeId === s._id;
                const logoSrc = toUrl(s.store_logo ?? undefined);
                return (
                  <button
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    key={s._id}
                    className={`themeform-store-card ${selected ? "is-selected" : ""}`}
                    onClick={() => setStoreId(s._id)}
                  >
                    <div className="themeform-store-thumb">
                      {logoSrc ? (
                        <img src={logoSrc} alt={s.store_name} />
                      ) : (
                        <span>{s.store_name.slice(0, 2).toUpperCase()}</span>
                      )}
                    </div>
                    <div className="themeform-store-meta">
                      <strong>{s.store_name}</strong>
                      <span>Store theme</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {readOnly && (
          <div className="themeform-note">
            This is the admin's default theme. You can inspect it in read-only
            mode.
          </div>
        )}

        <div className="themeform-tabs" role="tablist">
          {[
            { id: "images", title: "Images" },
            ...SECTIONS,
            { id: "style", title: "Style" },
          ].map((s) => {
            const invalidCount =
              "fields" in s
                ? (s as (typeof SECTIONS)[number]).fields.filter(([p]) =>
                    isInvalid(p),
                  ).length
                : 0;
            return (
              <button
                type="button"
                role="tab"
                aria-selected={tab === s.id}
                key={s.id}
                className={tab === s.id ? "is-active" : ""}
                onClick={() => setTab(s.id)}
              >
                <span>{s.title}</span>
                {invalidCount > 0 && (
                  <span className="themeform-badge-warn">{invalidCount}</span>
                )}
              </button>
            );
          })}
        </div>

        <fieldset className="themeform-card" disabled={isSaving}>
          <div
            className="themeform-grid themeform-grid--images"
            hidden={tab !== "images"}
          >
            <ImageField
              label="Store logo"
              hint="PNG, JPG, WEBP · Max 5MB"
              preview={logoPreview}
              value={logo}
              hasSaved={!!theme?.branding?.logo}
              disabled={readOnly}
              onChange={setLogo}
            />
            <ImageField
              label="Login banner"
              hint="Landscape recommended · Max 5MB"
              preview={bannerPreview}
              value={banner}
              hasSaved={!!theme?.branding?.login_banner}
              disabled={readOnly}
              onChange={setBanner}
            />
          </div>

          {section && (
            <>
              <div className="themeform-section-head">
                <p className="themeform-help">{section.help}</p>
                {tab === "brand" && !readOnly && (
                  <div className="themeform-presets">
                    <span className="themeform-presets-label">Presets</span>
                    {PRESETS.map((p) => (
                      <button
                        type="button"
                        key={p.name}
                        className="themeform-preset-btn"
                        onClick={() => applyPreset(p.main, p.pressed)}
                      >
                        <i style={{ background: p.main }} />
                        <span>{p.name}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <div className="themeform-grid">
                {section.fields.map(([path, label]) => (
                  <ColorField
                    key={path}
                    label={label}
                    value={values[path] ?? ""}
                    inherited={inherited(path)}
                    invalid={isInvalid(path)}
                    disabled={readOnly}
                    onChange={(v) => setValue(path, v)}
                  />
                ))}
              </div>
            </>
          )}

          {tab === "style" && (
            <div className="themeform-grid themeform-grid--style">
              <div className="themeform-style-box">
                <div className="themeform-style-head">
                  <span className="themeform-label">Corner roundness</span>
                  <span className="themeform-mono">
                    {effective("layout.border_radius")}px
                  </span>
                </div>
                <input
                  type="range"
                  className="themeform-range"
                  min={0}
                  max={32}
                  disabled={readOnly}
                  value={effective("layout.border_radius")}
                  onChange={(e) =>
                    setValue("layout.border_radius", e.target.value)
                  }
                />
                {values["layout.border_radius"] && !readOnly && (
                  <button
                    type="button"
                    className="themeform-link"
                    onClick={() => setValue("layout.border_radius", "")}
                  >
                    Reset to inherited
                  </button>
                )}
              </div>

              <div className="themeform-style-box">
                <label
                  className="themeform-label"
                  htmlFor="themeform-statusbar"
                >
                  Phone status bar icons
                </label>
                <select
                  id="themeform-statusbar"
                  className="themeform-select"
                  disabled={readOnly}
                  value={values.status_bar_style ?? ""}
                  onChange={(e) => setValue("status_bar_style", e.target.value)}
                >
                  <option value="">
                    Inherited ({inherited("status_bar_style")})
                  </option>
                  <option value="dark">Dark icons (light header)</option>
                  <option value="light">Light icons (dark header)</option>
                </select>
              </div>
            </div>
          )}
        </fieldset>

        <div className="themeform-actions">
          <button
            type="button"
            className="themeform-ghost"
            disabled={isSaving}
            onClick={() => navigate(listPath)}
          >
            {readOnly ? "Back" : "Cancel"}
          </button>
          {!readOnly && (
            <button
              type="submit"
              className="themeform-primary"
              disabled={
                isSaving || hasErrors || needsStore || (isEdit && !isDirty)
              }
            >
              {isSaving && <span className="themeform-spinner" />}
              {isSaving ? "Saving…" : isEdit ? "Update theme" : "Create theme"}
            </button>
          )}
        </div>
      </div>

      <aside className="themeform-aside">
        <div className="themeform-aside-head">
          <span className="themeform-live-pill">
            <span className="themeform-live-dot" />
            Live Preview
          </span>
        </div>
        <MobilePreview
          vars={vars}
          logo={logoPreview}
          banner={bannerPreview}
          statusBar={effective("status_bar_style")}
        />
      </aside>
    </form>
  );
}
