import { unstable_cache } from "next/cache";

import { prisma } from "@/lib/prisma";

export const REVIEW_STATS_TAG = "review-stats";

export interface ReviewStats {
  /** Mean rating on the stored 1 to 10 scale, null when nobody has rated. */
  average: number | null;
  count: number;
}

// ponytail: every reviewed series in one cached read, so a page view costs
// no query of its own. Fine up to tens of thousands of reviewed series (a
// cache entry tops out at 2 MB); past that, move to a per-series stats table.
const getAllReviewStats = unstable_cache(
  async (): Promise<Record<string, ReviewStats>> => {
    const rows = await prisma.review.groupBy({
      by: ["provider", "mangaId"],
      _avg: { rating: true },
      _count: { _all: true },
    });
    return Object.fromEntries(
      rows.map((row) => [
        `${row.provider}:${row.mangaId}`,
        { average: row._avg.rating, count: row._count._all },
      ]),
    );
  },
  ["review-stats"],
  { revalidate: 300, tags: [REVIEW_STATS_TAG] },
);

export async function getReviewStats(
  provider: string,
  mangaId: string,
): Promise<ReviewStats> {
  const all = await getAllReviewStats();
  return all[`${provider}:${mangaId}`] ?? { average: null, count: 0 };
}
