import { useRef, useState } from "react";

const TYPES = ["image/png", "image/jpeg", "image/webp"];
const MAX_MB = 5;

interface Props {
  label: string;
  hint?: string;
  preview: string;
  value: File | "" | undefined; // undefined = no change
  hasSaved: boolean;
  disabled?: boolean;
  onChange: (value: File | "" | undefined) => void;
}

export default function ImageField({
  label,
  hint,
  preview,
  value,
  hasSaved,
  disabled,
  onChange,
}: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState("");
  const [dragging, setDragging] = useState(false);

  const pick = (file?: File) => {
    if (!file || disabled) return;
    if (!TYPES.includes(file.type))
      return setError("Only PNG, JPG or WEBP images.");
    if (file.size > MAX_MB * 1024 * 1024)
      return setError(`Maximum size is ${MAX_MB}MB.`);
    setError("");
    onChange(file);
  };

  return (
    <div className="themeform-image-field">
      <div className="themeform-image-head">
        <span className="themeform-label">{label}</span>
        {hint && <span className="themeform-hint">{hint}</span>}
      </div>

      <div
        className={`themeform-drop ${dragging ? "is-dragging" : ""} ${preview ? "has-preview" : ""} ${disabled ? "is-disabled" : ""}`}
        role="button"
        tabIndex={disabled ? -1 : 0}
        onClick={() => !disabled && inputRef.current?.click()}
        onKeyDown={(e) =>
          e.key === "Enter" && !disabled && inputRef.current?.click()
        }
        onDragOver={(e) => {
          e.preventDefault();
          if (!disabled) setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          pick(e.dataTransfer.files[0]);
        }}
      >
        {preview ? (
          <>
            <img src={preview} alt={label} />
            {!disabled && (
              <span className="themeform-drop-overlay">Replace image</span>
            )}
          </>
        ) : (
          <div className="themeform-drop-empty">
            <span className="themeform-drop-icon" aria-hidden="true">
              ↑
            </span>
            <strong>Drop image here</strong>
            <span>or click to browse</span>
          </div>
        )}
        <input
          ref={inputRef}
          type="file"
          hidden
          accept={TYPES.join(",")}
          onChange={(e) => {
            pick(e.target.files?.[0]);
            e.target.value = "";
          }}
        />
      </div>

      {error && <span className="themeform-error">{error}</span>}

      <div className="themeform-image-actions">
        {!disabled &&
          (value instanceof File || (hasSaved && value === undefined)) && (
            <button
              type="button"
              className="themeform-link"
              onClick={() => {
                setError("");
                onChange(value instanceof File ? undefined : "");
              }}
            >
              {value instanceof File ? "Discard new image" : "Remove image"}
            </button>
          )}
        {!disabled && hasSaved && value === "" && (
          <button
            type="button"
            className="themeform-link"
            onClick={() => onChange(undefined)}
          >
            Undo remove
          </button>
        )}
      </div>
    </div>
  );
}
