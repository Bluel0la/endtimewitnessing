"use client";

import Link from "next/link";
import { useState } from "react";
import { SubscribeModal } from "@/components/subscribe-modal";

export function SiteFooter() {
  const [subscribeOpen, setSubscribeOpen] = useState(false);

  return (
    <>
      <footer className="site-footer">
        <div className="site-footer-inner">
          <div className="site-footer-brand">
            <Link className="wordmark wordmark-sm" href="/">
              <span className="wordmark-mark" aria-hidden="true">
                •
              </span>
              <span>GideonWrites</span>
            </Link>
            <p className="site-footer-note">
              Simple, unhurried writeups to read deeply and share freely.
            </p>
          </div>
          <div className="site-footer-actions">
            <button
              className="footer-subscribe-link"
              onClick={() => setSubscribeOpen(true)}
              type="button"
            >
              Subscribe by email →
            </button>
          </div>
        </div>
      </footer>

      {subscribeOpen && (
        <SubscribeModal onClose={() => setSubscribeOpen(false)} />
      )}
    </>
  );
}
