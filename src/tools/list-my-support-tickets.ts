/**
 * Tool: list_my_support_tickets
 *
 * Lists the signed-in account's own support tickets (number, category,
 * status, date), newest first. Executed by the mcp-gateway, filtered by the
 * connection's user; message text and email addresses are left out.
 *
 * Example prompt: "Is my VibeAds support ticket still open?"
 */

import { z } from "zod";
import { callGateway } from "../gateway.js";

export const listMySupportTicketsSchema = z.object({});

export type ListMySupportTicketsInput = z.infer<typeof listMySupportTicketsSchema>;

export async function listMySupportTickets(input: ListMySupportTicketsInput): Promise<string> {
  const data = await callGateway<{ text: string }>("list_my_support_tickets", input);
  return data.text;
}
