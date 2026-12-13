"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { TractCard } from "@/components/tract-card";
import {
  type TagCount,
  type TractSummary,
  fetchPublicTags,
  fetchPublicTracts,
  normalizeTagInput,
} from "@/lib/tracts";

const PAGE_SIZE = 6;

export function TractCollection() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const initialParam = useMemo(() => {
    const tagParam = searchParams.get("tag");
    if (tagParam) {
      const normalized = normalizeTagInput(tagParam);
      return normalized ? `#${normalized}` : "";
    }
    return searchParams.get("q") || "";
  }, [searchParams]);

  const [query, setQuery] = useState(initialParam);
  const [tracts, setTracts] = useState<TractSummary[]>([]);
  const [tags, setTags] = useState<TagCount[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);

  // Sync if URL query/tag changes externally (e.g. navigating from an article tag)
  useEffect(() => {
    setQuery(initialParam);
    setPage(1);
  }, [initialParam]);

  useEffect(() => {
    let active = true;
    fetchPublicTags()
      .then((data) => {
        if (active) setTags(data);
      })
      .catch(() => {
        /* non-blocking */
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);

    const trimmed = query.trim();
    const isExactTagQuery = /^#[a-z0-9-]+$/i.test(trimmed);
    const params = isExactTagQuery
      ? { tag: normalizeTagInput(trimmed) }
      : trimmed
        ? { q: trimmed }
        : undefined;

    const timer = setTimeout(() => {
      fetchPublicTracts(params)
        .then((data) => {
          if (!active) return;
          setTracts(data);
          setPage(1);
        })
        .catch(() => {
          if (!active) return;
          setError("Could not load tracts right now. Make sure the backend server is running.");
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    }, 140);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [query]);

  const activeTag = useMemo(() => {
    const trimmed = query.trim();
    if (/^#[a-z0-9-]+$/i.test(trimmed)) {
      return normalizeTagInput(trimmed);
    }
    return null;
  }, [query]);

  function updateSearch(nextValue: string) {
    setQuery(nextValue);
    const trimmed = nextValue.trim();
    if (!trimmed) {
      router.replace("/", { scroll: false });
      return;
    }
    if (/^#[a-z0-9-]+$/i.test(trimmed)) {
      router.replace(`/?tag=${encodeURIComponent(normalizeTagInput(trimmed))}`, {
        scroll: false,
      });
      return;
    }
    router.replace(`/?q=${encodeURIComponent(trimmed)}`, { scroll: false });
  }

  function handleTagSelect(tag: string) {
    const normalized = normalizeTagInput(tag);
    if (!normalized) return;
    if (activeTag === normalized) {
      updateSearch("");
    } else {
      updateSearch(`#${normalized}`);
    }
  }

  const totalPages = Math.max(1, Math.ceil(tracts.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const visibleTracts = tracts.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE,
  );

  return (
    <section className="latest-section" aria-labelledby="latest-title">
      <div className="section-heading">
        <div>
          <h2 id="latest-title">
            {activeTag ? `Tracts tagged #${activeTag}` : "Latest tracts"}
          </h2>
          {query.trim() && !loading && (
            <p className="search-result-count">
              {tracts.length} {tracts.length === 1 ? "writeup" : "writeups"} found
            </p>
          )}
        </div>
        <p className="sort-label">Newest first&nbsp; ↗</p>
      </div>

      {tags.length > 0 && (
        <div className="search-toolbar">
          <div className="tag-filter-bar" aria-label="Filter by tag">
            <button
              className={`tag-filter-chip${!query.trim() ? " is-active" : ""}`}
              onClick={() => updateSearch("")}
              type="button"
            >
              All
            </button>
            {tags.map(({ tag, count }) => (
              <button
                className={`tag-filter-chip${activeTag === tag ? " is-active" : ""}`}
                key={tag}
                onClick={() => handleTagSelect(tag)}
                type="button"
              >
                #{tag}
                <span className="tag-filter-count">{count}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {error ? (
        <div className="tract-empty-state" role="alert">
          <p className="tract-empty-title">Unable to load tracts</p>
          <p className="tract-empty-copy">{error}</p>
        </div>
      ) : loading ? (
        <div className="tract-grid" aria-busy="true" aria-label="Loading tracts">
          {[1, 2, 3].map((item) => (
            <div className="tract-card tract-card-skeleton" key={item}>
              <div className="skeleton-block skeleton-image" />
              <div className="tract-card-details">
                <div className="skeleton-block skeleton-meta" />
                <div className="skeleton-block skeleton-title" />
                <div className="skeleton-block skeleton-line" />
              </div>
            </div>
          ))}
        </div>
      ) : visibleTracts.length === 0 ? (
        <div className="tract-empty-state">
          <p className="tract-empty-title">No matching tracts found</p>
          <p className="tract-empty-copy">
            Try a different word or clear your search filter to see all writeups.
          </p>
          {query && (
            <button
              className="empty-reset-button"
              onClick={() => updateSearch("")}
              type="button"
            >
              Show all tracts
            </button>
          )}
        </div>
      ) : (
        <>
          <div className="tract-grid">
            {visibleTracts.map((tract) => (
              <TractCard
                key={tract.slug}
                onTagClick={handleTagSelect}
                tract={tract}
              />
            ))}
          </div>

          {totalPages > 1 && (
            <nav className="pagination" aria-label="Tract pages">
              <button
                className="pagination-wide"
                disabled={safePage <= 1}
                onClick={() => setPage((current) => Math.max(1, current - 1))}
                type="button"
              >
                <span aria-hidden="true">←</span> Previous
              </button>
              {Array.from({ length: totalPages }, (_, index) => index + 1).map(
                (pageNumber) => (
                  <button
                    aria-current={pageNumber === safePage ? "page" : undefined}
                    className={`pagination-page${pageNumber === safePage ? " is-current" : ""}`}
                    key={pageNumber}
                    onClick={() => setPage(pageNumber)}
                    type="button"
                  >
                    {pageNumber}
                  </button>
                ),
              )}
              <button
                className="pagination-wide"
                disabled={safePage >= totalPages}
                onClick={() =>
                  setPage((current) => Math.min(totalPages, current + 1))
                }
                type="button"
              >
                Next <span aria-hidden="true">→</span>
              </button>
            </nav>
          )}
        </>
      )}
    </section>
  );
}
