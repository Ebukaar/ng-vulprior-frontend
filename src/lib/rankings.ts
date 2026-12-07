/** Where the NestJS API listens. Override with NEXT_PUBLIC_API_URL (see README). */
export const API_URL = (
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3010"
).replace(/\/+$/, "");

/** The day the dashboard ranks for until the analyst picks another one. */
export const DEFAULT_AS_OF = "2026-11-05";

/** One vendor/product pair of the technology profile. */
export interface ProfileItem {
  vendor: string;
  product: string;
}

/** One element of the `GET /rankings` response. */
export interface RankedCve {
  cve_id: string;
  description: string;
  /** Weighted score, 0..1. */
  score: number;
  /** CVSS base score / 10. */
  cvss: number;
  kev: boolean;
  /** EPSS probability, 0..1. */
  epss: number;
  relevance: boolean;
  explanation: string;
}

/** The NG-VulPrior weights (Section 3.5.1); the API applies the same ones. */
export const WEIGHTS = { cvss: 0.15, kev: 0.3, epss: 0.3, relevance: 0.25 };

/** CPE names are lower case with `_` for spaces, so "Windows 10" becomes "windows_10". */
export function normaliseName(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, "_");
}

/** Why a vendor/product pair cannot be added, or null if it is fine. */
export function validateItem(
  vendor: string,
  product: string,
  existing: ProfileItem[],
): string | null {
  if (!vendor || !product) {
    return "Enter both a vendor and a product.";
  }
  if (/[:,]/.test(vendor + product)) {
    return "Vendor and product cannot contain ':' or ','.";
  }
  if (existing.some((i) => i.vendor === vendor && i.product === product)) {
    return `${vendor} ${product} is already in the profile.`;
  }
  return null;
}

/** The URL of `GET /rankings` for a profile and a day. */
export function rankingsUrl(asOf: string, items: ProfileItem[]): string {
  const params = new URLSearchParams({ asOf });
  if (items.length > 0) {
    params.set(
      "profile",
      items.map((i) => `${i.vendor}:${i.product}`).join(","),
    );
  }
  return `${API_URL}/rankings?${params.toString()}`;
}

/** Calls the API. Throws an Error with a message that can be shown to the analyst. */
export async function fetchRankings(
  asOf: string,
  items: ProfileItem[],
  signal?: AbortSignal,
): Promise<RankedCve[]> {
  let response: Response;
  try {
    response = await fetch(rankingsUrl(asOf, items), { signal });
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") {
      throw error;
    }
    throw new Error(
      `Cannot reach the API at ${API_URL}. Is the NestJS server running?`,
    );
  }
  if (!response.ok) {
    let detail = `HTTP ${response.status}`;
    try {
      const body = await response.json();
      const message = Array.isArray(body.message)
        ? body.message.join(" ")
        : body.message;
      if (message) detail = message;
    } catch {
      // keep the status line
    }
    throw new Error(detail);
  }
  return (await response.json()) as RankedCve[];
}
