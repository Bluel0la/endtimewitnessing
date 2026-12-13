"use client";

import Link from "next/link";
import { Suspense, useEffect, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { SubscribeModal } from "@/components/subscribe-modal";
import { normalizeTagInput } from "@/lib/tracts";

function HeaderSearchInput() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const urlValue = useMemo(() => {
    const tagParam = searchParams.get("tag");
    if (tagParam) {
      const normalized = normalizeTagInput(tagParam);
      return normalized ? `#${normalized}` : "";
    }
    return searchParams.get("q") || "";
  }, [searchParams]);

  const [value, setValue] = useState(urlValue);

  useEffect(() => {
    setValue(urlValue);
  }, [urlValue]);

  function buildTargetUrl(raw: string, includeHash = false): string {
    const trimmed = raw.trim();
    const hash = includeHash ? "#latest" : "";
    if (!trimmed) return "/";
    if (/^#[a-z0-9-]+$/i.test(trimmed)) {
      return `/?tag=${encodeURIComponent(normalizeTagInput(trimmed))}${hash}`;
    }
    return `/?q=${encodeURIComponent(trimmed)}${hash}`;
  }

  function handleChange(nextValue: string) {
    setValue(nextValue);
    if (pathname === "/") {
      router.replace(buildTargetUrl(nextValue, false), { scroll: false });
    }
  }

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    const target = buildTargetUrl(value, true);
    if (pathname === "/") {
      router.replace(target, { scroll: false });
      document.getElementById("latest")?.scrollIntoView({ behavior: "smooth" });
    } else {
      router.push(target);
    }
  }

  function handleClear() {
    setValue("");
    if (pathname === "/") {
      router.replace("/", { scroll: false });
    } else {
      router.push("/");
    }
  }

  return (
    <form
      className="header-search-form"
      onSubmit={handleSubmit}
      role="search"
    >
      <svg
        aria-hidden="true"
        className="search-icon"
        fill="none"
        height="15"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.75"
        viewBox="0 0 24 24"
        width="15"
      >
        <circle cx="11" cy="11" r="7" />
        <line x1="20" x2="16.65" y1="20" y2="16.65" />
      </svg>
      <input
        aria-label="Search tracts or #tags"
        className="header-search-input"
        onChange={(event) => handleChange(event.target.value)}
        placeholder="Search tracts or #tags…"
        type="text"
        value={value}
      />
      {value && (
        <button
          aria-label="Clear search"
          className="search-clear"
          onClick={handleClear}
          type="button"
        >
          Clear
        </button>
      )}
    </form>
  );
}

export function SiteHeader() {
  const [subscribeOpen, setSubscribeOpen] = useState(false);

  return (
    <>
      <header className="site-header">
        <Link className="wordmark" href="/" aria-label="GideonWrites home">
          <span className="wordmark-mark" aria-hidden="true">
            •
          </span>
          <span>GideonWrites</span>
        </Link>

        <Suspense
          fallback={
            <div className="header-search-form header-search-placeholder" />
          }
        >
          <HeaderSearchInput />
        </Suspense>

        <nav className="primary-navigation" aria-label="Main navigation">
          <Link className="navigation-link" href="/#latest">
            Tracts
          </Link>
          <button
            className="subscribe-button"
            onClick={() => setSubscribeOpen(true)}
            type="button"
          >
            Subscribe
          </button>
        </nav>
      </header>

      {subscribeOpen && (
        <SubscribeModal onClose={() => setSubscribeOpen(false)} />
      )}
    </>
  );
}
