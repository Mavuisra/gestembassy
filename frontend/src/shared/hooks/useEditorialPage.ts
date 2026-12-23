import { useEffect, useState } from "react";
import { apiGet } from "../api/client";

export type EditorialPageData = {
  slug: string;
  title: string;
  intro: string;
  payload: Record<string, unknown>;
  is_provisional: boolean;
};

export function loadEditorialPage(slug: string, locale: string) {
  return apiGet<EditorialPageData>(`/pages/${slug}/`, locale);
}

export function useEditorialPage(slug: string, locale: string) {
  const [page, setPage] = useState<EditorialPageData | null>(null);

  useEffect(() => {
    let cancelled = false;
    loadEditorialPage(slug, locale)
      .then((data) => {
        if (!cancelled) setPage(data);
      })
      .catch(() => {
        if (!cancelled) setPage(null);
      });
    return () => {
      cancelled = true;
    };
  }, [slug, locale]);

  return page;
}

export function payloadList<T>(payload: Record<string, unknown> | undefined, key: string, fallback: readonly T[]): T[] {
  const value = payload?.[key];
  return Array.isArray(value) && value.length > 0 ? (value as T[]) : [...fallback];
}

export function payloadLocaleBlock<T>(
  payload: Record<string, unknown> | undefined,
  key: string,
  locale: string,
  fallbackMap: Record<string, T>,
): T {
  const fallback = fallbackMap[locale] ?? fallbackMap.fr;
  const raw = payload?.[key];
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return fallback;
  const block = (raw as Record<string, T>)[locale] ?? (raw as Record<string, T>).fr;
  if (!block || typeof block !== "object") return fallback;
  return { ...fallback, ...block };
}

export function payloadLocaleItems(
  payload: Record<string, unknown> | undefined,
  key: string,
  locale: string,
  fallback: { title: string; items: readonly string[] },
): { title: string; items: string[] } {
  const safeFallback = { title: fallback.title, items: [...fallback.items] };
  const raw = payload?.[key];
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return safeFallback;
  const block = ((raw as Record<string, unknown>)[locale] ?? (raw as Record<string, unknown>).fr) as
    | { title?: string; items?: unknown }
    | undefined;
  if (!block || !Array.isArray(block.items) || block.items.length === 0) return safeFallback;
  return { title: typeof block.title === "string" ? block.title : fallback.title, items: block.items.map(String) };
}
