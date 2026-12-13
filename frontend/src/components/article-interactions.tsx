"use client";

import { useEffect, useRef, useState } from "react";

const qrMatrix = [
  "#######.#.#..########",
  "#.....#########.....#",
  "#.###.#.#..#.##.###.#",
  "#.###.###...###.###.#",
  "#.###.#.##...##.###.#",
  "#.....#.#.#..##.....#",
  "#####################",
  ".#.#..#.#..#.#..#.#..",
  "..##...##...##...##..",
  "...##...##...##...##.",
  "#..#.#..#.#..#.#..#.#",
  "#####################",
  ".#.#..#.#..#.#..#.#..",
  "..##...##...##...##..",
  "#######.##...##...##.",
  "#.....#.#.#..#.#..#.#",
  "#.###.###############",
  "#.###.#.#..#.#..#.#..",
  "#.###.###...##...##..",
  "#.....#.##...##...##.",
  "#######.#.#..#.#..#.#",
];

function qrSvg() {
  const modules = qrMatrix.flatMap((row, rowIndex) =>
    [...row].flatMap((module, columnIndex) =>
      module === "#"
        ? `<rect x="${columnIndex * 6}" y="${rowIndex * 6}" width="5" height="5"/>`
        : [],
    ),
  );

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 132 132"><rect width="132" height="132" fill="#fffdf9"/><g fill="#22231f">${modules.join("")}</g></svg>`;
}

function QRPreview({ large = false }: { large?: boolean }) {
  return (
    <svg
      aria-label="QR code preview"
      className={`qr-pattern${large ? " qr-pattern-large" : ""}`}
      role="img"
      viewBox="0 0 132 132"
    >
      <rect width="132" height="132" fill="#fffdf9" />
      {qrMatrix.flatMap((row, rowIndex) =>
        [...row].flatMap((module, columnIndex) =>
          module === "#"
            ? [
                <rect
                  fill="#22231f"
                  height="5"
                  key={`${rowIndex}-${columnIndex}`}
                  width="5"
                  x={columnIndex * 6}
                  y={rowIndex * 6}
                />,
              ]
            : [],
        ),
      )}
    </svg>
  );
}

function ShareDialog({ onClose }: { onClose: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [copied, setCopied] = useState(false);
  const [largeQR, setLargeQR] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  function downloadQR() {
    const blob = new Blob([qrSvg()], { type: "image/svg+xml" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "tracts-qr.svg";
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <dialog
      aria-labelledby="share-title"
      className={`share-dialog${largeQR ? " share-dialog-large" : ""}`}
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
            <p>Pass a thoughtful idea along.</p>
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
            <QRPreview large={largeQR} />
            <button
              className="qr-view-action"
              onClick={() => setLargeQR((current) => !current)}
              type="button"
            >
              {largeQR ? "Show smaller" : "View QR"}
            </button>
          </div>
          <div className="qr-download-tile">
            <span aria-hidden="true" className="download-symbol">↓</span>
            <button onClick={downloadQR} type="button">Download QR</button>
          </div>
        </div>

        <button className="copy-link-button" onClick={copyLink} type="button">
          {copied ? "Link copied" : "Copy tract link"}
        </button>
        <p className="share-note">A good idea is even better when it’s shared.</p>
      </div>
    </dialog>
  );
}

export function ArticleInteractions() {
  const [shareOpen, setShareOpen] = useState(false);
  const [saved, setSaved] = useState(false);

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
        <button
          aria-pressed={saved}
          className="article-action"
          onClick={() => setSaved((current) => !current)}
          type="button"
        >
          <span aria-hidden="true">{saved ? "✓" : "+"}</span>
          {saved ? "Saved" : "Save"}
        </button>
      </div>
      {shareOpen && <ShareDialog onClose={() => setShareOpen(false)} />}
    </>
  );
}
