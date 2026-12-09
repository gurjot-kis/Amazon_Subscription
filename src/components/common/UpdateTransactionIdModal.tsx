import React, { useEffect, useState } from "react";
import { toast } from "sonner";
import { LuHash, LuIndianRupee, LuReceipt, LuX } from "react-icons/lu";
import { useUpdateManualTransactionIdMutation } from "../../features/subscription/subscriptionApi";
import type { AdminSubscriptionItem } from "../../features/subscription/subscriptionTypes";
import "../../styles/plan/UpdateTransactionIdModal.css";

interface UpdateTransactionIdModalProps {
  isOpen: boolean;
  admin: AdminSubscriptionItem | null;
  onClose: () => void;
  onSuccess?: () => void;
}

const UpdateTransactionIdModal: React.FC<UpdateTransactionIdModalProps> = ({
  isOpen,
  admin,
  onClose,
  onSuccess,
}) => {
  const [transactionId, setTransactionId] = useState<string>("");

  const [updateManualTransactionId, { isLoading: isSubmitting }] =
    useUpdateManualTransactionIdMutation();

  const existingTxId =
    admin?.payment?.payment_ref?.trim() ||
    admin?.payment?.gateway?.payment_ref?.trim() ||
    "";

  useEffect(() => {
    if (isOpen && admin) {
      setTransactionId(existingTxId);
    }
  }, [isOpen, admin, existingTxId]);

  if (!isOpen || !admin) return null;

  const paymentId = admin.payment?._id || "";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const trimmedTxId = transactionId.trim();
    if (!trimmedTxId) {
      toast.error("Please enter a transaction ID");
      return;
    }

    if (!paymentId) {
      toast.error("No payment record found for this admin");
      return;
    }

    try {
      const res = await updateManualTransactionId({
        paymentId,
        transaction_id: trimmedTxId,
      }).unwrap();

      toast.success(res.message || "Transaction ID updated successfully", {
        description: `Updated reference for ${admin.admin_name}.`,
      });

      onSuccess?.();
      onClose();
    } catch (err: unknown) {
      const apiErr = err as { data?: { message?: string } };
      toast.error("Failed to update transaction ID", {
        description:
          apiErr?.data?.message ||
          "Could not update transaction ID. Please try again.",
      });
    }
  };

  return (
    <div
      className="owner-tx-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="owner-tx-modal-title"
      onClick={onClose}
    >
      <div
        className="owner-tx-modal-dialog"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="owner-tx-modal-header">
          <div>
            <h3 id="owner-tx-modal-title" className="owner-tx-modal-title">
              Update Transaction ID
            </h3>
            <p className="owner-tx-modal-subtitle">
              Add or update payment reference for{" "}
              <strong>{admin.admin_name}</strong>
            </p>
          </div>
          <button
            type="button"
            className="owner-tx-modal-close"
            onClick={onClose}
            aria-label="Close modal"
            disabled={isSubmitting}
          >
            <LuX size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="owner-tx-modal-body">
          {admin.payment && (
            <div className="owner-tx-modal-summary">
              <div className="owner-tx-modal-summary-row">
                <span className="owner-tx-modal-summary-label">
                  <LuReceipt size={14} />
                  <span>Plan &amp; Payment</span>
                </span>
                <span className="owner-tx-modal-summary-amount">
                  <LuIndianRupee size={14} />
                  <span>{admin.payment.amount.toLocaleString("en-IN")}</span>
                </span>
              </div>
              <div className="owner-tx-modal-summary-meta">
                <span>{admin.plan?.name || "Subscription"}</span>
                <span>·</span>
                <span className="owner-tx-modal-capitalize">
                  {admin.payment.provider}
                  {admin.payment.method ? ` (${admin.payment.method})` : ""}
                </span>
              </div>
              {admin.payment.order_id && (
                <div className="owner-tx-modal-order-ref">
                  Order: {admin.payment.order_id}
                </div>
              )}
            </div>
          )}

          <div className="owner-tx-modal-field">
            <label htmlFor="owner-tx-input" className="owner-tx-modal-label">
              <LuHash size={14} />
              <span>
                Transaction ID <span className="owner-tx-modal-req">*</span>
              </span>
            </label>
            <input
              id="owner-tx-input"
              type="text"
              className="owner-tx-modal-input"
              placeholder="e.g. UPI2026120912345678901234"
              value={transactionId}
              onChange={(e) => setTransactionId(e.target.value)}
              disabled={isSubmitting || !paymentId}
              autoFocus
            />
          </div>

          <div className="owner-tx-modal-footer">
            <button
              type="button"
              className="owner-tx-modal-cancel-btn"
              onClick={onClose}
              disabled={isSubmitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="owner-tx-modal-submit-btn"
              disabled={!transactionId.trim() || !paymentId || isSubmitting}
            >
              {isSubmitting ? "Updating..." : "Save Transaction ID"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default UpdateTransactionIdModal;
