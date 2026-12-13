import { API_BASE_URL } from "@/lib/api";

export type BlockType = "paragraph" | "heading" | "quote" | "list-item";

export type TractBlock = {
  type: BlockType;
  text: string;
};

export type TractSummary = {
  id: number;
  slug: string;
  title: string;
  author: string;
  date: string;
  excerpt: string;
  tags: string[];
  closing_note: string | null;
  cover_image: string | null;
  cover_image_alt: string | null;
  status: "draft" | "published";
  featured: boolean;
  views: number;
  reading_minutes: number;
  created_at?: string | null;
  updated_at?: string | null;
};

export type TractDetail = TractSummary & {
  blocks: TractBlock[];
  suggested?: TractSummary[];
};

export type TagCount = {
  tag: string;
  count: number;
};

export type SubscriberItem = {
  id: number;
  email: string;
  consent_given: boolean;
  consent_at: string;
  active: boolean;
  created_at: string;
};

export function formatTractDate(isoDate: string): string {
  if (!isoDate) return "";
  const parsed = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(parsed);
}

export function formatReadTime(minutes: number): string {
  const safe = Math.max(1, Math.round(minutes || 1));
  return `${safe} min read`;
}

export function formatViewCount(views: number): string {
  const safe = Math.max(0, Math.floor(views || 0));
  if (safe === 1) return "1 view";
  return `${safe.toLocaleString("en-US")} views`;
}

export function computeReadingMinutesFromBlocks(blocks: TractBlock[]): number {
  const words = blocks.reduce((total, block) => {
    const trimmed = block.text.trim();
    return total + (trimmed ? trimmed.split(/\s+/).length : 0);
  }, 0);
  return Math.max(1, Math.ceil(words / 200));
}

export function countWords(blocks: TractBlock[]): number {
  return blocks.reduce((total, block) => {
    const trimmed = block.text.trim();
    return total + (trimmed ? trimmed.split(/\s+/).length : 0);
  }, 0);
}

export function normalizeTagInput(raw: string): string {
  return raw
    .trim()
    .replace(/^#+/, "")
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
}

export async function fetchPublicTracts(params?: {
  q?: string;
  tag?: string;
}): Promise<TractSummary[]> {
  const search = new URLSearchParams();
  if (params?.q?.trim()) search.set("q", params.q.trim());
  if (params?.tag?.trim()) search.set("tag", params.tag.trim());
  const qs = search.toString();
  const res = await fetch(`${API_BASE_URL}/tracts${qs ? `?${qs}` : ""}`, {
    cache: "no-store",
  });
  if (!res.ok) {
    throw new Error(`Could not load tracts (${res.status})`);
  }
  return res.json();
}

export async function fetchPublicTags(): Promise<TagCount[]> {
  const res = await fetch(`${API_BASE_URL}/tracts/tags`, {
    cache: "no-store",
  });
  if (!res.ok) {
    throw new Error(`Could not load tags (${res.status})`);
  }
  return res.json();
}

export async function fetchTractBySlug(slug: string): Promise<TractDetail | null> {
  const res = await fetch(`${API_BASE_URL}/tracts/${encodeURIComponent(slug)}`, {
    cache: "no-store",
  });
  if (res.status === 404) return null;
  if (!res.ok) {
    throw new Error(`Could not load tract (${res.status})`);
  }
  return res.json();
}

export async function recordTractView(slug: string): Promise<number | null> {
  try {
    const res = await fetch(
      `${API_BASE_URL}/tracts/${encodeURIComponent(slug)}/view`,
      {
        method: "POST",
        cache: "no-store",
      },
    );
    if (!res.ok) return null;
    const data = await res.json();
    return typeof data.views === "number" ? data.views : null;
  } catch {
    return null;
  }
}
