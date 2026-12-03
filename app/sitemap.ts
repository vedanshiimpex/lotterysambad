import type { MetadataRoute } from "next";
;
import { SITE_URL } from "@/lib/seo";
import { getPublishedResultDates } from "@/lib/results";
import { toDDMMYYYY } from "@/lib/dates";

const STATIC_PATHS = [
  "",
  "/lottery-sambad-result-today",
  "/lottery-sambad-1-pm-result",
  "/lottery-sambad-6-pm-result",
  "/lottery-sambad-8-pm-result",
  "/old-lottery-sambad-result",
  "/lottery-sambad-chart",
  "/lottery-information",
  "/how-to-check-lottery-sambad-results",
  "/how-lottery-prize-claims-work",
  "/lottery-sambad-result-pdf",
  "/dear-lottery-result-today",
  "/nagaland-state-lottery-results",
  "/sikkim-state-lottery-results",
  "/previous-lottery-sambad-results",
  "/about",
  "/contact",
  "/privacy-policy",
  "/terms-and-conditions",
  "/disclaimer",
  "/editorial-policy",
  "/result-verification-policy",
  "/sources-and-corrections",
  "/responsible-lottery-information",
  "/lottery-sambad-results/2026",
  "/articles/how-to-check-lottery-sambad-results",
  "/articles/how-lottery-prize-claims-work",
  "/articles/understanding-dear-lottery-draws",
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const published = await getPublishedResultDates(200);
  const dateUrls = published.map((iso) => ({
    url: `${SITE_URL}/lottery-sambad-result-${toDDMMYYYY(iso)}`,
    lastModified: new Date(),
    changeFrequency: "daily" as const,
    priority: 0.8,
  }));

  return [
    ...STATIC_PATHS.map((p) => ({
      url: `${SITE_URL}${p}`,
      lastModified: new Date(),
      changeFrequency: (p === "" || p.includes("result") ? "daily" : "weekly") as "daily" | "weekly",
      priority: p === "" ? 1 : 0.8,
    })),
    ...dateUrls,
  ];
}
