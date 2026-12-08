import { useEffect, useRef } from "react";
import "../../styles/plan/ActivePlanModal.css";

interface ActivePlanModalProps {
  open: boolean;
  planName: string;
  expiresAt?: string | null;
  onClose: () => void;
}

const formatDate = (iso?: string | null): string | null => {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  return d.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const ActivePlanModal = ({
  open,
  planName,
  expiresAt,
  onClose,
}: ActivePlanModalProps) => {
  const btnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;

    btnRef.current?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, onClose]);

  if (!open) return null;

  const expiry = formatDate(expiresAt);

  return (
    <div className="apm-overlay" onClick={onClose} role="presentation">
      <div
        className="apm-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="apm-title"
        aria-describedby="apm-text"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="apm-icon" aria-hidden="true">
          <svg
            viewBox="0 0 16 16"
            width="26"
            height="26"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M3 8.5l3.2 3.2L13 4.8" />
          </svg>
        </div>

        <h2 className="apm-title" id="apm-title">
          This is already your active plan
        </h2>

        <p className="apm-text" id="apm-text">
          You are currently subscribed to <strong>{planName}</strong>.
          {expiry && (
            <>
              {" "}
              It is valid until <strong>{expiry}</strong>.
            </>
          )}
        </p>

        <button
          type="button"
          className="apm-btn"
          onClick={onClose}
          ref={btnRef}
        >
          Got it
        </button>
      </div>
    </div>
  );
};

export default ActivePlanModal;
