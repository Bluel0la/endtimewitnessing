"use client";

import { useEffect, useRef, useState } from "react";
import { API_BASE_URL } from "@/lib/api";

export function SubscribeModal({ onClose }: { onClose: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);

    const trimmed = email.trim();
    if (!trimmed) {
      setError("Please enter your email address.");
      return;
    }
    if (!consent) {
      setError("Please confirm your consent to receive tracts by email.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(`${API_BASE_URL}/subscribers`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: trimmed, consent: true }),
      });

      const data = await res.json().catch(() => null);
      if (!res.ok) {
        const detail =
          typeof data?.detail === "string"
            ? data.detail
            : Array.isArray(data?.detail)
              ? data.detail[0]?.msg
              : "Could not complete subscription. Please check your email and try again.";
        setError(detail || "Subscription failed.");
        return;
      }

      setSuccessMessage(
        data?.message ||
          "Thank you for subscribing. New writeups will be sent to your inbox.",
      );
    } catch {
      setError("Could not reach the server right now. Please try again in a moment.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <dialog
      aria-labelledby="subscribe-modal-title"
      className="editorial-dialog subscribe-dialog"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === dialogRef.current) onClose();
      }}
      ref={dialogRef}
    >
      <div className="editorial-modal-content">
        <div className="share-modal-heading">
          <div>
            <p className="modal-eyebrow">GideonWrites by email</p>
            <h2 id="subscribe-modal-title">Receive new tracts</h2>
            <p>Get new writeups delivered quietly to your inbox when published.</p>
          </div>
          <button
            aria-label="Close subscribe dialog"
            className="share-modal-close"
            onClick={onClose}
            type="button"
          >
            ×
          </button>
        </div>

        {successMessage ? (
          <div className="subscribe-success" role="status">
            <div className="subscribe-success-icon" aria-hidden="true">
              ✓
            </div>
            <p className="subscribe-success-title">You’re on the list</p>
            <p className="subscribe-success-copy">{successMessage}</p>
            <button
              className="subscribe-submit-button"
              onClick={onClose}
              type="button"
            >
              Back to reading
            </button>
          </div>
        ) : (
          <form className="subscribe-form" onSubmit={handleSubmit} noValidate>
            <label className="subscribe-field">
              <span className="subscribe-label">Email address</span>
              <input
                autoComplete="email"
                autoFocus
                className="subscribe-input"
                disabled={submitting}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@example.com"
                required
                type="email"
                value={email}
              />
            </label>

            <label className="subscribe-consent">
              <input
                checked={consent}
                disabled={submitting}
                onChange={(event) => setConsent(event.target.checked)}
                required
                type="checkbox"
              />
              <span>
                I consent to receive new GideonWrites writeups by email. No spam,
                and I can unsubscribe at any time.
              </span>
            </label>

            {error && (
              <p className="subscribe-error" role="alert">
                {error}
              </p>
            )}

            <button
              className="subscribe-submit-button"
              disabled={submitting}
              type="submit"
            >
              {submitting ? "Subscribing…" : "Subscribe"}
            </button>
          </form>
        )}
      </div>
    </dialog>
  );
}
