/**
 * Tool: ask_vibeads
 *
 * Answers a question about VibeAds itself (plans, connecting Google Ads,
 * using VibeAds from other assistants, features, support) from VibeAds'
 * public pages, with links. Executed by the mcp-gateway, which uses the same
 * public answerer as https://getvibeads.com/api/ask; it reads no account data.
 *
 * Example prompt: "How do I connect VibeAds to Cursor?"
 */

import { z } from "zod";
import { callGateway } from "../gateway.js";

export const askVibeadsSchema = z.object({
  question: z
    .string()
    .min(1)
    .max(500)
    .describe("A question about the VibeAds product, up to 500 characters."),
});

export type AskVibeadsInput = z.infer<typeof askVibeadsSchema>;

export async function askVibeads(input: AskVibeadsInput): Promise<string> {
  const data = await callGateway<{ text: string }>("ask_vibeads", input);
  return data.text;
}
