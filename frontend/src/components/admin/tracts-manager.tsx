"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { KeyGate, useAdminKey } from "@/components/admin/admin-key";
import { TractCanvas } from "@/components/admin/tract-canvas";
import { TractBody } from "@/components/tract-body";
import { API_BASE_URL, resolveMediaUrl } from "@/lib/api";
import {
  type SubscriberItem,
  type TractBlock,
  type TractDetail,
  computeReadingMinutesFromBlocks,
  countWords,
  formatReadTime,
  formatTractDate,
  formatViewCount,
  normalizeTagInput,
} from "@/lib/tracts";

type DraftEntry = {
  id?: number;
  title: string;
  slug: string;
  author: string;
  date: string;
  excerpt: string;
  tags: string[];
  blocks: TractBlock[];
  closing_note: string;
  cover_image: string | null;
  cover_image_alt: string;
  status: "draft" | "published";
  featured: boolean;
  views?: number;
};

type AdminSection = "tracts" | "subscribers";
type FilterTab = "all" | "published" | "draft";

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

function slugify(input: string): string {
  return input
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 96);
}

function autoExcerpt(blocks: TractBlock[]): string {
  const source =
    blocks.find((b) => b.type === "paragraph" && b.text.trim())?.text ??
    blocks.find((b) => b.text.trim())?.text ??
    "";
  const clean = source.replace(/\s+/g, " ").trim();
  if (clean.length <= 200) return clean;
  const cut = clean.slice(0, 200).replace(/\s+\S*$/, "");
  return `${cut}…`;
}

function blankEntry(): DraftEntry {
  return {
    title: "",
    slug: "",
    author: "Pastor Gideon",
    date: todayIso(),
    excerpt: "",
    tags: [],
    blocks: [{ type: "paragraph", text: "" }],
    closing_note: "",
    cover_image: null,
    cover_image_alt: "",
    status: "draft",
    featured: false,
  };
}

function toDraftEntry(item: TractDetail): DraftEntry {
  return {
    id: item.id,
    title: item.title,
    slug: item.slug,
    author: item.author,
    date: item.date,
    excerpt: item.excerpt,
    tags: [...(item.tags || [])],
    blocks:
      item.blocks && item.blocks.length > 0
        ? item.blocks.map((b) => ({ ...b }))
        : [{ type: "paragraph", text: "" }],
    closing_note: item.closing_note || "",
    cover_image: item.cover_image || null,
    cover_image_alt: item.cover_image_alt || "",
    status: item.status,
    featured: item.featured,
    views: item.views,
  };
}

export function TractsManager() {
  const { key, ready, setKey } = useAdminKey();
  const [section, setSection] = useState<AdminSection>("tracts");
  const [filter, setFilter] = useState<FilterTab>("all");
  const [tracts, setTracts] = useState<TractDetail[]>([]);
  const [subscribers, setSubscribers] = useState<SubscriberItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [banner, setBanner] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const [editing, setEditing] = useState<DraftEntry | null>(null);
  const [slugLocked, setSlugLocked] = useState(false);
  const [previewMode, setPreviewMode] = useState(false);
  const [tagDraft, setTagDraft] = useState("");
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);

  const loadData = useCallback(async (adminKey: string) => {
    setLoading(true);
    setAuthError(null);
    try {
      const [tractsRes, subsRes] = await Promise.all([
        fetch(`${API_BASE_URL}/tracts/admin`, {
          headers: { "X-API-Key": adminKey },
          cache: "no-store",
        }),
        fetch(`${API_BASE_URL}/subscribers/admin`, {
          headers: { "X-API-Key": adminKey },
          cache: "no-store",
        }),
      ]);

      if (tractsRes.status === 401 || tractsRes.status === 403) {
        setAuthError("Admin session expired or key is invalid.");
        setKey(null);
        return;
      }

      if (!tractsRes.ok) {
        throw new Error(`Could not load tracts (${tractsRes.status})`);
      }

      const tractsData: TractDetail[] = await tractsRes.json();
      setTracts(tractsData);

      if (subsRes.ok) {
        const subsData: SubscriberItem[] = await subsRes.json();
        setSubscribers(subsData);
      }
    } catch (err) {
      setBanner({
        type: "error",
        text: err instanceof Error ? err.message : "Failed to load admin data.",
      });
    } finally {
      setLoading(false);
    }
  }, [setKey]);

  useEffect(() => {
    if (ready && key) {
      loadData(key);
    }
  }, [ready, key, loadData]);

  const filteredTracts = useMemo(() => {
    if (filter === "all") return tracts;
    return tracts.filter((item) => item.status === filter);
  }, [tracts, filter]);

  if (!ready) {
    return (
      <main className="admin-gate-shell">
        <p className="tract-empty-copy">Loading admin…</p>
      </main>
    );
  }

  if (!key) {
    return <KeyGate error={authError} onSubmit={(nextKey) => setKey(nextKey)} />;
  }

  function startNew() {
    setBanner(null);
    setPreviewMode(false);
    setTagDraft("");
    setSlugLocked(false);
    setEditing(blankEntry());
  }

  function startEdit(item: TractDetail) {
    setBanner(null);
    setPreviewMode(false);
    setTagDraft("");
    setSlugLocked(true);
    setEditing(toDraftEntry(item));
  }

  function addTagFromDraft(raw: string) {
    if (!editing) return;
    const parts = raw
      .split(",")
      .map(normalizeTagInput)
      .filter(Boolean);
    if (parts.length === 0) return;
    const merged = Array.from(new Set([...editing.tags, ...parts])).slice(0, 12);
    setEditing({ ...editing, tags: merged });
    setTagDraft("");
  }

  function removeTag(tag: string) {
    if (!editing) return;
    setEditing({
      ...editing,
      tags: editing.tags.filter((item) => item !== tag),
    });
  }

  async function handleImageUpload(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file || !editing || !key) return;
    setUploadingImage(true);
    setBanner(null);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch(`${API_BASE_URL}/tracts/admin/upload-image`, {
        method: "POST",
        headers: { "X-API-Key": key },
        body: formData,
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(data?.detail || "Image upload failed.");
      }
      setEditing({
        ...editing,
        cover_image: data.url,
        cover_image_alt: editing.cover_image_alt || editing.title || "",
      });
    } catch (err) {
      setBanner({
        type: "error",
        text: err instanceof Error ? err.message : "Could not upload image.",
      });
    } finally {
      setUploadingImage(false);
      event.target.value = "";
    }
  }

  async function handleSave(targetStatus?: "draft" | "published") {
    if (!editing || !key || saving) return;
    setBanner(null);

    const cleanedBlocks = editing.blocks
      .map((b) => ({ type: b.type, text: b.text.trim() }))
      .filter((b) => b.text.length > 0);

    if (!editing.title.trim()) {
      setBanner({ type: "error", text: "Please enter a title." });
      return;
    }
    if (!editing.slug.trim()) {
      setBanner({ type: "error", text: "Please enter a URL slug." });
      return;
    }
    if (cleanedBlocks.length === 0) {
      setBanner({
        type: "error",
        text: "Please write at least one paragraph before saving.",
      });
      return;
    }

    const finalExcerpt = editing.excerpt.trim() || autoExcerpt(cleanedBlocks);
    const finalStatus = targetStatus ?? editing.status;

    const payload = {
      title: editing.title.trim(),
      slug: editing.slug.trim(),
      author: editing.author.trim() || "Pastor Gideon",
      date: editing.date || todayIso(),
      excerpt: finalExcerpt,
      tags: editing.tags,
      blocks: cleanedBlocks,
      closing_note: editing.closing_note.trim() || null,
      cover_image: editing.cover_image || null,
      cover_image_alt: editing.cover_image_alt.trim() || null,
      status: finalStatus,
      featured: editing.featured,
    };

    setSaving(true);
    try {
      const isUpdate = Boolean(editing.id);
      const url = isUpdate
        ? `${API_BASE_URL}/tracts/admin/${editing.id}`
        : `${API_BASE_URL}/tracts/admin`;
      const res = await fetch(url, {
        method: isUpdate ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
          "X-API-Key": key,
        },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        const msg =
          typeof data?.detail === "string"
            ? data.detail
            : Array.isArray(data?.detail)
              ? data.detail[0]?.msg
              : "Could not save tract.";
        throw new Error(msg || "Save failed.");
      }

      const saved: TractDetail = data;
      setTracts((prev) => {
        const exists = prev.some((item) => item.id === saved.id);
        return exists
          ? prev.map((item) => (item.id === saved.id ? saved : item))
          : [saved, ...prev];
      });
      setEditing(toDraftEntry(saved));
      setSlugLocked(true);
      setBanner({
        type: "success",
        text:
          finalStatus === "published"
            ? "Tract published and live on GideonWrites."
            : "Draft saved.",
      });
    } catch (err) {
      setBanner({
        type: "error",
        text: err instanceof Error ? err.message : "Could not save tract.",
      });
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(item: TractDetail) {
    if (!key) return;
    const confirmed = window.confirm(
      `Delete “${item.title}”? This cannot be undone.`,
    );
    if (!confirmed) return;

    try {
      const res = await fetch(`${API_BASE_URL}/tracts/admin/${item.id}`, {
        method: "DELETE",
        headers: { "X-API-Key": key },
      });
      if (!res.ok) throw new Error("Could not delete tract.");
      setTracts((prev) => prev.filter((row) => row.id !== item.id));
      if (editing?.id === item.id) setEditing(null);
      setBanner({ type: "success", text: `Deleted “${item.title}”.` });
    } catch (err) {
      setBanner({
        type: "error",
        text: err instanceof Error ? err.message : "Delete failed.",
      });
    }
  }

  return (
    <div className="admin-shell">
      <header className="admin-topbar">
        <div className="admin-topbar-left">
          <Link className="wordmark wordmark-sm" href="/">
            <span className="wordmark-mark" aria-hidden="true">
              •
            </span>
            <span>GideonWrites</span>
          </Link>
          <span className="admin-badge">Admin</span>
        </div>

        <nav className="admin-nav" aria-label="Admin sections">
          <button
            className={`admin-nav-tab${section === "tracts" ? " is-active" : ""}`}
            onClick={() => {
              setSection("tracts");
              setEditing(null);
            }}
            type="button"
          >
            Tracts ({tracts.length})
          </button>
          <button
            className={`admin-nav-tab${section === "subscribers" ? " is-active" : ""}`}
            onClick={() => {
              setSection("subscribers");
              setEditing(null);
            }}
            type="button"
          >
            Subscribers ({subscribers.length})
          </button>
        </nav>

        <div className="admin-topbar-right">
          <Link className="admin-ghost-btn" href="/">
            View site ↗
          </Link>
          <button
            className="admin-ghost-btn"
            onClick={() => setKey(null)}
            type="button"
          >
            Lock
          </button>
        </div>
      </header>

      <main className="admin-main">
        {banner && (
          <div
            className={`admin-banner admin-banner-${banner.type}`}
            role="status"
          >
            <span>{banner.text}</span>
            <button
              aria-label="Dismiss message"
              className="admin-banner-close"
              onClick={() => setBanner(null)}
              type="button"
            >
              ×
            </button>
          </div>
        )}

        {section === "subscribers" ? (
          <section className="admin-panel">
            <div className="admin-panel-header">
              <div>
                <h1 className="admin-panel-title">Email Subscribers</h1>
                <p className="admin-panel-subtitle">
                  Readers who consented to receive new GideonWrites tracts by email.
                </p>
              </div>
              <button
                className="admin-ghost-btn"
                onClick={() => loadData(key)}
                type="button"
              >
                Refresh
              </button>
            </div>

            {subscribers.length === 0 ? (
              <div className="tract-empty-state">
                <p className="tract-empty-title">No subscribers yet</p>
                <p className="tract-empty-copy">
                  When readers subscribe from the modal, they will appear here.
                </p>
              </div>
            ) : (
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Email</th>
                      <th>Consent</th>
                      <th>Subscribed</th>
                    </tr>
                  </thead>
                  <tbody>
                    {subscribers.map((sub) => (
                      <tr key={sub.id}>
                        <td>{sub.email}</td>
                        <td>
                          <span className="status-pill status-published">
                            Consented
                          </span>
                        </td>
                        <td>{new Date(sub.consent_at).toLocaleDateString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        ) : editing ? (
          <section className="admin-editor-shell">
            <div className="admin-editor-bar">
              <button
                className="reading-back-link"
                onClick={() => {
                  setEditing(null);
                  setBanner(null);
                }}
                type="button"
              >
                ← Back to all tracts
              </button>

              <div className="admin-editor-stats">
                <span>{countWords(editing.blocks)} words</span>
                <span aria-hidden="true">·</span>
                <span>
                  {formatReadTime(computeReadingMinutesFromBlocks(editing.blocks))}
                </span>
              </div>

              <div className="admin-editor-actions">
                <button
                  className="admin-ghost-btn"
                  onClick={() => setPreviewMode((current) => !current)}
                  type="button"
                >
                  {previewMode ? "Back to editor" : "Preview"}
                </button>
                <button
                  className="admin-secondary-btn"
                  disabled={saving}
                  onClick={() => handleSave("draft")}
                  type="button"
                >
                  {saving ? "Saving…" : "Save draft"}
                </button>
                <button
                  className="admin-primary-btn"
                  disabled={saving}
                  onClick={() => handleSave("published")}
                  type="button"
                >
                  {saving
                    ? "Publishing…"
                    : editing.status === "published"
                      ? "Update live"
                      : "Publish"}
                </button>
              </div>
            </div>

            {previewMode ? (
              <div className="admin-preview-card">
                <div className="article-meta-bar">
                  <span>
                    {formatReadTime(
                      computeReadingMinutesFromBlocks(editing.blocks),
                    )}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{formatViewCount(editing.views ?? 0)}</span>
                </div>
                <h1 className="article-title">
                  {editing.title || "Untitled tract"}
                </h1>
                {editing.excerpt && (
                  <p className="article-dek">{editing.excerpt}</p>
                )}
                {editing.tags.length > 0 && (
                  <div className="article-tags">
                    {editing.tags.map((tag) => (
                      <span className="tag-pill tag-pill-article" key={tag}>
                        #{tag}
                      </span>
                    ))}
                  </div>
                )}
                {editing.cover_image && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    alt={editing.cover_image_alt || editing.title}
                    className="article-feature-image"
                    src={resolveMediaUrl(editing.cover_image) || ""}
                  />
                )}
                <TractBody
                  blocks={editing.blocks}
                  closingNote={editing.closing_note}
                />
              </div>
            ) : (
              <div className="admin-editor-grid">
                <div className="admin-editor-main">
                  <label className="admin-field">
                    <span className="admin-label">Title</span>
                    <input
                      className="admin-input admin-input-title"
                      onChange={(event) => {
                        const title = event.target.value;
                        setEditing({
                          ...editing,
                          title,
                          slug: slugLocked ? editing.slug : slugify(title),
                        });
                      }}
                      placeholder="Give your writeup a clear title"
                      type="text"
                      value={editing.title}
                    />
                  </label>

                  <label className="admin-field">
                    <span className="admin-label-row">
                      <span className="admin-label">Short summary (excerpt)</span>
                      <button
                        className="admin-inline-link"
                        onClick={() =>
                          setEditing({
                            ...editing,
                            excerpt: autoExcerpt(editing.blocks),
                          })
                        }
                        type="button"
                      >
                        Auto-fill from body
                      </button>
                    </span>
                    <textarea
                      className="admin-textarea"
                      onChange={(event) =>
                        setEditing({ ...editing, excerpt: event.target.value })
                      }
                      placeholder="A one- or two-sentence invitation shown on the card and header…"
                      rows={2}
                      value={editing.excerpt}
                    />
                  </label>

                  <TractCanvas
                    blocks={editing.blocks}
                    onChange={(nextBlocks) =>
                      setEditing({ ...editing, blocks: nextBlocks })
                    }
                  />

                  <label className="admin-field">
                    <span className="admin-label">
                      Closing reflection (optional)
                    </span>
                    <input
                      className="admin-input"
                      onChange={(event) =>
                        setEditing({
                          ...editing,
                          closing_note: event.target.value,
                        })
                      }
                      placeholder="e.g. Take a quiet moment today. What is God speaking to you?"
                      type="text"
                      value={editing.closing_note}
                    />
                  </label>
                </div>

                <aside className="admin-editor-sidebar">
                  <div className="admin-sidebar-card">
                    <h2 className="admin-sidebar-heading">Details</h2>

                    <label className="admin-field">
                      <span className="admin-label">URL slug</span>
                      <input
                        className="admin-input"
                        disabled={slugLocked}
                        onChange={(event) =>
                          setEditing({
                            ...editing,
                            slug: slugify(event.target.value),
                          })
                        }
                        placeholder="auto-generated-from-title"
                        type="text"
                        value={editing.slug}
                      />
                    </label>

                    <label className="admin-field">
                      <span className="admin-label">Author</span>
                      <input
                        className="admin-input"
                        onChange={(event) =>
                          setEditing({ ...editing, author: event.target.value })
                        }
                        type="text"
                        value={editing.author}
                      />
                    </label>

                    <label className="admin-field">
                      <span className="admin-label">Date</span>
                      <input
                        className="admin-input"
                        onChange={(event) =>
                          setEditing({ ...editing, date: event.target.value })
                        }
                        type="date"
                        value={editing.date}
                      />
                    </label>

                    <label className="admin-checkbox-row">
                      <input
                        checked={editing.featured}
                        onChange={(event) =>
                          setEditing({
                            ...editing,
                            featured: event.target.checked,
                          })
                        }
                        type="checkbox"
                      />
                      <span>Feature at the top of the list</span>
                    </label>
                  </div>

                  <div className="admin-sidebar-card">
                    <h2 className="admin-sidebar-heading">#Tags</h2>
                    <div className="admin-tag-input-row">
                      <input
                        className="admin-input"
                        onChange={(event) => setTagDraft(event.target.value)}
                        onKeyDown={(event) => {
                          if (event.key === "Enter" || event.key === ",") {
                            event.preventDefault();
                            addTagFromDraft(tagDraft);
                          }
                        }}
                        placeholder="faith, prayer, grace"
                        type="text"
                        value={tagDraft}
                      />
                      <button
                        className="admin-secondary-btn"
                        onClick={() => addTagFromDraft(tagDraft)}
                        type="button"
                      >
                        Add
                      </button>
                    </div>
                    {editing.tags.length > 0 && (
                      <div className="admin-tag-list">
                        {editing.tags.map((tag) => (
                          <span className="tag-pill" key={tag}>
                            #{tag}
                            <button
                              aria-label={`Remove #${tag}`}
                              className="admin-tag-remove"
                              onClick={() => removeTag(tag)}
                              type="button"
                            >
                              ×
                            </button>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="admin-sidebar-card">
                    <h2 className="admin-sidebar-heading">
                      Cover image (optional)
                    </h2>
                    <p className="canvas-hint">
                      Leave empty for a clean typographic card.
                    </p>

                    {editing.cover_image ? (
                      <div className="admin-cover-preview">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          alt={editing.cover_image_alt || "Cover preview"}
                          src={resolveMediaUrl(editing.cover_image) || ""}
                        />
                        <button
                          className="admin-ghost-btn"
                          onClick={() =>
                            setEditing({
                              ...editing,
                              cover_image: null,
                              cover_image_alt: "",
                            })
                          }
                          type="button"
                        >
                          Remove image
                        </button>
                      </div>
                    ) : (
                      <label className="admin-upload-box">
                        <input
                          accept="image/jpeg,image/png,image/webp,image/avif"
                          disabled={uploadingImage}
                          onChange={handleImageUpload}
                          type="file"
                        />
                        <span>
                          {uploadingImage
                            ? "Uploading…"
                            : "Upload JPG, PNG, or WebP"}
                        </span>
                      </label>
                    )}

                    {editing.cover_image && (
                      <label className="admin-field">
                        <span className="admin-label">Image description</span>
                        <input
                          className="admin-input"
                          onChange={(event) =>
                            setEditing({
                              ...editing,
                              cover_image_alt: event.target.value,
                            })
                          }
                          placeholder="Short description for accessibility"
                          type="text"
                          value={editing.cover_image_alt}
                        />
                      </label>
                    )}
                  </div>
                </aside>
              </div>
            )}
          </section>
        ) : (
          <section className="admin-panel">
            <div className="admin-panel-header">
              <div>
                <h1 className="admin-panel-title">Tracts &amp; Writeups</h1>
                <p className="admin-panel-subtitle">
                  Write, edit, and publish tracts for GideonWrites.
                </p>
              </div>
              <button
                className="admin-primary-btn"
                onClick={startNew}
                type="button"
              >
                + New tract
              </button>
            </div>

            <div className="admin-filter-row">
              {(["all", "published", "draft"] as FilterTab[]).map((tab) => (
                <button
                  className={`tag-filter-chip${filter === tab ? " is-active" : ""}`}
                  key={tab}
                  onClick={() => setFilter(tab)}
                  type="button"
                >
                  {tab.charAt(0).toUpperCase() + tab.slice(1)}
                </button>
              ))}
            </div>

            {loading ? (
              <p className="tract-empty-copy">Loading tracts…</p>
            ) : filteredTracts.length === 0 ? (
              <div className="tract-empty-state">
                <p className="tract-empty-title">No tracts here yet</p>
                <p className="tract-empty-copy">
                  Start a new writeup to publish it on GideonWrites.
                </p>
                <button
                  className="empty-reset-button"
                  onClick={startNew}
                  type="button"
                >
                  + New tract
                </button>
              </div>
            ) : (
              <div className="admin-list">
                {filteredTracts.map((item) => (
                  <article className="admin-list-row" key={item.id}>
                    <div className="admin-list-info">
                      <div className="admin-list-top">
                        <span className={`status-pill status-${item.status}`}>
                          {item.status}
                        </span>
                        <span className="admin-list-meta">
                          {formatTractDate(item.date)} ·{" "}
                          {formatReadTime(item.reading_minutes)} ·{" "}
                          {formatViewCount(item.views)}
                        </span>
                      </div>
                      <h2 className="admin-list-title">{item.title}</h2>
                      <p className="admin-list-excerpt">{item.excerpt}</p>
                      {item.tags.length > 0 && (
                        <div className="admin-list-tags">
                          {item.tags.map((tag) => (
                            <span className="tag-pill" key={tag}>
                              #{tag}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="admin-list-actions">
                      <button
                        className="admin-secondary-btn"
                        onClick={() => startEdit(item)}
                        type="button"
                      >
                        Edit
                      </button>
                      {item.status === "published" && (
                        <Link
                          className="admin-ghost-btn"
                          href={`/tracts/${item.slug}`}
                        >
                          View ↗
                        </Link>
                      )}
                      <button
                        className="admin-ghost-btn admin-danger-text"
                        onClick={() => handleDelete(item)}
                        type="button"
                      >
                        Delete
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        )}
      </main>
    </div>
  );
}
