"use client";

import { useEffect, useRef, useState } from "react";
import QRCode from "qrcode";

function ShareDialog({
  title,
  slug,
  onClose,
}: {
  title: string;
  slug: string;
  onClose: () => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [copied, setCopied] = useState(false);
  const [largeQR, setLargeQR] = useState(false);
  const [qrSvgMarkup, setQrSvgMarkup] = useState<string>("");

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  useEffect(() => {
    const url = typeof window !== "undefined" ? window.location.href : "";
    if (!url) return;
    QRCode.toString(url, {
      type: "svg",
      margin: 1,
      color: {
        dark: "#22231f",
        light: "#fffdf9",
      },
    })
      .then((svg) => setQrSvgMarkup(svg))
      .catch(() => setQrSvgMarkup(""));
  }, []);

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  }

  function downloadQR() {
    if (!qrSvgMarkup) return;
    const blob = new Blob([qrSvgMarkup], { type: "image/svg+xml" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${slug || "gideonwrites"}-qr.svg`;
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <dialog
      aria-labelledby="share-title"
      className={`editorial-dialog share-dialog${largeQR ? " share-dialog-large" : ""}`}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === dialogRef.current) onClose();
      }}
      ref={dialogRef}
    >
      <div className="share-modal-content">
        <div className="share-modal-heading">
          <div>
            <h2 id="share-title">Share this tract</h2>
            <p>Pass “{title}” along to someone who needs it.</p>
          </div>
          <button
            aria-label="Close share dialog"
            className="share-modal-close"
            onClick={onClose}
            type="button"
          >
            ×
          </button>
        </div>

        <div className="share-modal-options">
          <div className={`qr-preview${largeQR ? " qr-preview-large" : ""}`}>
            <div
              aria-label="Scannable QR code for this tract"
              className={`qr-pattern${largeQR ? " qr-pattern-large" : ""}`}
              dangerouslySetInnerHTML={{ __html: qrSvgMarkup }}
              role="img"
            />
            <button
              className="qr-view-action"
              onClick={() => setLargeQR((current) => !current)}
              type="button"
            >
              {largeQR ? "Show smaller" : "Enlarge QR"}
            </button>
          </div>
          <div className="qr-download-tile">
            <span aria-hidden="true" className="download-symbol">
              ↓
            </span>
            <button
              disabled={!qrSvgMarkup}
              onClick={downloadQR}
              type="button"
            >
              Download QR
            </button>
          </div>
        </div>

        <button className="copy-link-button" onClick={copyLink} type="button">
          {copied ? "Link copied ✓" : "Copy tract link"}
        </button>
        <p className="share-note">
          Scan the QR code or copy the link to share in church, groups, or messages.
        </p>
      </div>
    </dialog>
  );
}

export function ArticleInteractions({
  title,
  slug,
}: {
  title: string;
  slug: string;
}) {
  const [shareOpen, setShareOpen] = useState(false);

  return (
    <>
      <div className="article-actions">
        <button
          className="article-action"
          onClick={() => setShareOpen(true)}
          type="button"
        >
          <span aria-hidden="true">↗</span> Share
        </button>
      </div>
      {shareOpen && (
        <ShareDialog
          onClose={() => setShareOpen(false)}
          slug={slug}
          title={title}
        />
      )}
    </>
  );
}
