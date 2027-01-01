import { unstable_cache } from "next/cache";

import { prisma } from "@/lib/prisma";
import type { Provider } from "./types";

/**
 * Admin-set per-manga display-title overrides. Lets us replace MU/MD's
 * canonical title with a more recognizable one (e.g., MU returns
 * "Omniscient Reader" but the audience knows it as "Omniscient Reader's
 * Viewpoint"). Read-side only: the override is applied at the highest-
 * value surfaces — manga detail page and reading-list serialization.
 *
 * The whole table is read once and cached for ten minutes. It is a handful
 * of admin-set rows, so one shared read is cheaper than a lookup per page
 * view, and a failed read falls back to the provider's own title.
 */

// ponytail: full-table read. Go back to per-series lookups if this ever
// grows past a few thousand rows.
const getAllOverrides = unstable_cache(
  async (): Promise<Record<string, string>> => {
    const rows = await prisma.mangaTitleOverride.findMany({
      select: { provider: true, mangaId: true, title: true },
    });
    return Object.fromEntries(
      rows.map((row) => [`${row.provider}:${row.mangaId}`, row.title]),
    );
  },
  ["manga-title-overrides"],
  { revalidate: 600 },
);

function key(provider: Provider, mangaId: string): string {
  return `${provider}:${mangaId}`;
}

export async function getTitleOverride(
  provider: Provider,
  mangaId: string,
): Promise<string | null> {
  const all = await getAllOverrides().catch(() => ({}) as Record<string, string>);
  return all[key(provider, mangaId)] ?? null;
}

/** Batch lookup. Returns a Map keyed by `${provider}:${mangaId}` -> title. */
export async function getTitleOverrides(
  refs: { provider: Provider; mangaId: string }[],
): Promise<Map<string, string>> {
  const result = new Map<string, string>();
  if (!refs.length) return result;

  const all = await getAllOverrides().catch(() => ({}) as Record<string, string>);
  for (const ref of refs) {
    const k = key(ref.provider, ref.mangaId);
    const title = all[k];
    if (title !== undefined) result.set(k, title);
  }
  return result;
}
