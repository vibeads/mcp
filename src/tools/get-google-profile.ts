/**
 * Tool: get_google_profile (0.2.30)
 *
 * The business's Google Business Profile as VibeAds checks it: the 0-100 score
 * and the problems found (each with where it is fixed), the profile's details
 * as Google shows them, and what the profile brought in over the last 28 days
 * (calls, website visits, direction requests, views) with last month's top
 * searches, read live from Google. Executed by the mcp-gateway, which reads
 * through VibeAds' business-profile function. It changes nothing on the
 * profile: the owner makes changes on the Google profile page in VibeAds.
 *
 * Example prompts: "Is my Google Business Profile set up right?",
 * "How many calls did my Google profile get this month?"
 */

import { z } from "zod";
import { callGateway } from "../gateway.js";

export const getGoogleProfileSchema = z.object({});

export type GetGoogleProfileInput = z.infer<typeof getGoogleProfileSchema>;

interface Pair {
  last28Days: number;
  previous28Days: number | null;
}

interface GetGoogleProfileResult {
  available: boolean | null;
  connected?: boolean;
  profiles?: string[];
  profile?: {
    name: string | null;
    place: string | null;
    category: string | null;
    verified: boolean | null;
    mapsUrl: string | null;
    reviewLink: string | null;
  };
  check?: {
    score: number | null;
    checkedAt: string | null;
    problems: Array<{ severity: string | null; title: string | null; detail: string | null; fixedIn: string }>;
  };
  details?: {
    name: string | null;
    phone: string | null;
    additionalPhones: string[];
    website: string | null;
    address: string | null;
    serviceArea: string[];
    mainCategory: string | null;
    additionalCategories: string[];
    description: string | null;
    hours: string[] | null;
    holidayHours: string[];
    services: string[];
  } | null;
  numbers?: {
    period: { start: string; end: string } | null;
    calls: Pair | null;
    websiteVisits: Pair | null;
    directionRequests: Pair | null;
    views: Pair | null;
  } | null;
  topSearches?: { month: string | null; searches: Array<{ search: string; count: number | string }> } | null;
  pageUrl: string | null;
  note: string;
}

function pairText(label: string, p: Pair | null | undefined): string | null {
  if (!p) return null;
  return `- ${label}: ${p.last28Days}${p.previous28Days === null ? "" : ` (the 28 days before: ${p.previous28Days})`}`;
}

export async function getGoogleProfile(input: GetGoogleProfileInput): Promise<string> {
  const data = await callGateway<GetGoogleProfileResult>("get_google_profile", input);
  const lines: string[] = [];
  if (data.profile) {
    const p = data.profile;
    lines.push(`**${p.name ?? "Google Business Profile"}**${p.place ? `, ${p.place}` : ""}${p.category ? ` (${p.category})` : ""}`);
    if (p.verified === false) lines.push("Not verified by Google.");
    if (p.mapsUrl) lines.push(`On Google Maps: ${p.mapsUrl}`);
    if (p.reviewLink) lines.push(`Review link: ${p.reviewLink}`);
    lines.push("");
  }
  if (data.check) {
    const c = data.check;
    lines.push(`**Check-up**${c.score === null ? "" : `: ${c.score}/100`}${c.checkedAt ? ` (checked ${c.checkedAt})` : ""}`);
    for (const problem of c.problems) {
      lines.push(`- [${problem.severity ?? "note"}] ${problem.title ?? ""}${problem.detail ? `: ${problem.detail}` : ""} Fixed: ${problem.fixedIn}.`);
    }
    lines.push("");
  }
  if (data.numbers) {
    const n = data.numbers;
    lines.push(`**What the profile brought in**${n.period ? ` (${n.period.start} to ${n.period.end})` : ""}`);
    for (const row of [
      pairText("Calls", n.calls),
      pairText("Website visits", n.websiteVisits),
      pairText("Direction requests", n.directionRequests),
      pairText("Views", n.views),
    ]) {
      if (row) lines.push(row);
    }
    lines.push("");
  }
  if (data.topSearches && data.topSearches.searches.length) {
    lines.push(`**Top searches${data.topSearches.month ? ` in ${data.topSearches.month}` : ""}**`);
    for (const s of data.topSearches.searches) lines.push(`- ${s.search}: ${s.count}`);
    lines.push("");
  }
  if (data.details) {
    const d = data.details;
    lines.push("**On the profile**");
    const field = (label: string, value: string | null | undefined) => {
      if (value) lines.push(`- ${label}: ${value}`);
    };
    field("Phone", d.phone);
    if (d.additionalPhones.length) field("Other phones", d.additionalPhones.join(", "));
    field("Website", d.website);
    field("Address", d.address);
    if (d.serviceArea.length) field("Service area", d.serviceArea.join(", "));
    field("Main category", d.mainCategory);
    if (d.additionalCategories.length) field("Other categories", d.additionalCategories.join(", "));
    if (d.services.length) field("Services", d.services.join(", "));
    field("Description", d.description);
    if (d.hours) lines.push(`- Hours: ${d.hours.join("; ")}`);
    if (d.holidayHours.length) lines.push(`- Holiday hours: ${d.holidayHours.join("; ")}`);
    lines.push("");
  }
  if (data.profiles && data.profiles.length) {
    lines.push("**Profiles the connected Google login manages**", ...data.profiles.map((p) => `- ${p}`), "");
  }
  lines.push(data.note);
  return lines.join("\n");
}
