/**
 * Tool: get_ad_budget
 *
 * For someone with no Google Ads account, VibeAds can run one. This reads where
 * that stands: whether it is offered, with the link to the page in VibeAds where
 * they can continue, and the balance and next payment once it runs. Executed by
 * the mcp-gateway. It moves no money; the terms, agreeing and paying are on that
 * page.
 *
 * Example prompt: "How much is left in my ad budget?"
 */

import { z } from "zod";
import { callGateway } from "../gateway.js";

export const getAdBudgetSchema = z.object({});

export type GetAdBudgetInput = z.infer<typeof getAdBudgetSchema>;

interface GetAdBudgetResult {
  offered: boolean;
  adBudget: Record<string, unknown> | null;
  pageUrl?: string;
  note: string;
}

const LABELS: Record<string, string> = {
  status: "Status",
  meaning: "Meaning",
  googleAdsAccount: "Google Ads account",
  monthlyBudget: "Monthly budget",
  dailyLimitAcrossCampaigns: "Daily limit across campaigns",
  balance: "Balance",
  spentLast30Days: "Spent in the last 30 days",
  feePercent: "Ad billing fee",
  paymentMethodOnFile: "Payment method on file",
  paymentInProgress: "Payment in progress",
};

export async function getAdBudget(input: GetAdBudgetInput): Promise<string> {
  const data = await callGateway<GetAdBudgetResult>("get_ad_budget", input);
  const lines: string[] = [];
  if (data.adBudget) {
    lines.push("**Ad budget**", "");
    for (const [key, label] of Object.entries(LABELS)) {
      const value = data.adBudget[key];
      if (value === null || value === undefined) continue;
      lines.push(`- ${label}: ${value === true ? "yes" : value === false ? "no" : String(value)}`);
    }
    const next = data.adBudget.nextPayment as { date?: string; estimate?: string } | null | undefined;
    if (next?.date) lines.push(`- Next payment: about ${next.estimate} on ${next.date}`);
    lines.push("");
  }
  lines.push(data.note);
  return lines.join("\n");
}
