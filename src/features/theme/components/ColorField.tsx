interface Props {
  label: string;
  value: string; // own value, "" = inherited
  inherited: string;
  disabled?: boolean;
  invalid: boolean;
  onChange: (value: string) => void;
}

export default function ColorField({
  label,
  value,
  inherited,
  disabled,
  invalid,
  onChange,
}: Props) {
  const shown = value && !invalid ? value : inherited;
  const isCustom = Boolean(value) && !disabled;

  return (
    <div
      className={`themeform-color ${invalid ? "is-invalid" : ""} ${isCustom ? "is-custom" : ""}`}
    >
      <label className="themeform-swatch" title={`Pick ${label}`}>
        <span
          className="themeform-swatch-fill"
          style={{ background: shown.slice(0, 7) }}
        />
        <input
          type="color"
          aria-label={`${label} picker`}
          value={shown.slice(0, 7)}
          disabled={disabled}
          onChange={(e) => onChange(e.target.value)}
        />
      </label>

      <div className="themeform-color-body">
        <div className="themeform-color-top">
          <span className="themeform-label">{label}</span>
          {isCustom ? (
            <button
              type="button"
              className="themeform-link"
              onClick={() => onChange("")}
            >
              Reset
            </button>
          ) : (
            <span className="themeform-tag">Inherited</span>
          )}
        </div>
        <input
          type="text"
          className={`themeform-hex ${invalid ? "is-invalid" : ""}`}
          value={value}
          placeholder={inherited}
          maxLength={9}
          disabled={disabled}
          onChange={(e) => onChange(e.target.value.trim().toLowerCase())}
        />
        {invalid && (
          <span className="themeform-error">Use a hex like #2563eb</span>
        )}
      </div>
    </div>
  );
}
