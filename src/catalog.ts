/**
 * The tool catalog: every tool's name, description, input schema and handler.
 *
 * This is also the source of truth for the hosted remote server
 * (supabase/functions/mcp-remote/index.ts). Its tools/list is generated from
 * listedTools() by scripts/sync-remote-catalog.mjs, so after changing a tool
 * here, rebuild and run that script; `--check` fails when the two differ.
 */

import type { ZodTypeAny } from "zod";
import { zodToJsonSchema } from "./utils/zod-to-json-schema.js";

import {
  listCampaigns,
  listCampaignsSchema,
} from "./tools/list-campaigns.js";
import {
  getCampaignDetails,
  getCampaignDetailsSchema,
} from "./tools/get-campaign-details.js";
import {
  getPerformanceReport,
  getPerformanceReportSchema,
} from "./tools/get-performance-report.js";
import {
  researchKeywords,
  researchKeywordsSchema,
} from "./tools/research-keywords.js";
import {
  auditGoogleAdsAccount,
  auditGoogleAdsAccountSchema,
} from "./tools/audit-google-ads-account.js";
import {
  getAccountHealthScore,
  getAccountHealthScoreSchema,
} from "./tools/get-account-health-score.js";
import {
  getSearchTermAnalysis,
  getSearchTermAnalysisSchema,
} from "./tools/get-search-term-analysis.js";
import {
  getDiagnostics,
  getDiagnosticsSchema,
} from "./tools/get-diagnostics.js";
import {
  generateStrategy,
  generateStrategySchema,
} from "./tools/generate-strategy.js";
import {
  getStrategyStatus,
  getStrategyStatusSchema,
} from "./tools/get-strategy-status.js";
import {
  applyStrategy,
  applyStrategySchema,
} from "./tools/apply-strategy.js";
import {
  listRecommendations,
  listRecommendationsSchema,
} from "./tools/list-recommendations.js";
import {
  previewAdGroup,
  previewAdGroupSchema,
} from "./tools/preview-ad-group.js";
import {
  addAdGroup,
  addAdGroupSchema,
} from "./tools/add-ad-group.js";
import {
  requestPublish,
  requestPublishSchema,
} from "./tools/request-publish.js";
import {
  checkApproval,
  checkApprovalSchema,
} from "./tools/check-approval.js";
import {
  findCampaignsToImport,
  findCampaignsToImportSchema,
} from "./tools/find-campaigns-to-import.js";
import {
  importCampaigns,
  importCampaignsSchema,
} from "./tools/import-campaigns.js";
import {
  pauseCampaign,
  pauseCampaignSchema,
} from "./tools/pause-campaign.js";
import { listKeywords, listKeywordsSchema } from "./tools/list-keywords.js";
import { addNegativeKeywords, addNegativeKeywordsSchema } from "./tools/add-negative-keywords.js";
import { addKeywords, addKeywordsSchema } from "./tools/add-keywords.js";
import { setKeywordStatus, setKeywordStatusSchema } from "./tools/set-keyword-status.js";
import { setMaxCpc, setMaxCpcSchema } from "./tools/set-max-cpc.js";
import { setDailyBudget, setDailyBudgetSchema } from "./tools/set-daily-budget.js";
import { resumeCampaign, resumeCampaignSchema } from "./tools/resume-campaign.js";
import {
  listGoogleAdsAccounts,
  listGoogleAdsAccountsSchema,
} from "./tools/list-google-ads-accounts.js";
import {
  listGoogleRecommendations,
  listGoogleRecommendationsSchema,
} from "./tools/list-google-recommendations.js";
import { askVibeads, askVibeadsSchema } from "./tools/ask-vibeads.js";
import { listMySupportTickets, listMySupportTicketsSchema } from "./tools/list-my-support-tickets.js";
import { getAdBudget, getAdBudgetSchema } from "./tools/get-ad-budget.js";
import { getGoogleProfile, getGoogleProfileSchema } from "./tools/get-google-profile.js";
import {
  dismissGoogleRecommendation,
  dismissGoogleRecommendationSchema,
} from "./tools/dismiss-google-recommendation.js";

/**
 * What the server tells an agent before it picks a tool (the MCP
 * `instructions`). Agents such as Muse choose a connector's tools from this
 * and the tool descriptions, so it says who VibeAds is for and when to use it.
 * The hosted server (mcp-remote/tools.ts INSTRUCTIONS) is generated from this
 * by scripts/sync-remote-catalog.mjs. It speaks to key and OAuth connections
 * alike, so it never assumes an API key.
 */
export const SERVER_INSTRUCTIONS =
  "VibeAds runs Google Ads (Google Search ads) for local home-service businesses: plumbers, HVAC, " +
  "electricians, roofers, cleaners, landscapers, pest control and similar trades. It answers how a business's " +
  "Google Ads are doing, what is wasting its ad budget and what to fix, and it drafts and publishes new Google " +
  "Ads campaigns. It works for businesses in the United States, Canada (outside Quebec), Australia, New Zealand " +
  "and the United Kingdom, and builds each campaign for the business's country: its words, click prices, " +
  "currency, postcodes and the licence numbers the law puts in its ads. Budgets and bids in these tools are in US " +
  "dollars, and VibeAds converts them for an account in Australian, New Zealand or Canadian dollars or pounds, " +
  "replying with both amounts. ask_vibeads says what differs by country. " +
  "list_campaigns lists the user's campaigns in VibeAds, their Google Ads campaigns included, " +
  "with or without a Google Ads connection. get_performance_report reads a campaign's or a whole Google Ads " +
  "account's figures live from Google Ads for a period the user chooses, split by day, device, hour, ad group, " +
  "keyword or location, and research_keywords looks up keyword ideas with Google's search volumes and bids. " +
  "list_keywords reads a campaign's ad groups, keywords and negative keywords live from Google Ads. " +
  "audit_google_ads_account audits a connected Google Ads account live from Google Ads, campaigns not in VibeAds " +
  "included: a health score, the issues with what fixes each, and the search terms spending without conversions. " +
  "get_google_profile reads the business's Google Business Profile as VibeAds checks it: its score, the problems " +
  "found and what the profile brought in (calls, website visits, direction requests and views); the owner makes " +
  "changes to the profile on the Google profile page in VibeAds. " +
  "Reading works on every plan; keyword research, drafting, importing, recommendations, editing campaigns, " +
  "pausing and publishing are part of the Pro plan, as each of those tools says, and list_campaigns " +
  "names the plan the user's account is on. The Pro plan runs one Google Ads account, and a Custom plan runs more. " +
  "On campaigns VibeAds publishes, a conversion is a quote request (a call or a form asking for a quote) or a " +
  "completed job, and a new campaign starts on Maximize Clicks, where Google sets each click's bid up to the " +
  "campaign's max CPC. VibeAds manages the " +
  "campaigns it published or imported; find_campaigns_to_import and import_campaigns bring in campaigns already " +
  "running in the user's Google Ads account. A new campaign is drafted with generate_strategy, followed with " +
  "get_strategy_status, built as a draft with apply_strategy and published with request_publish. Publishing " +
  "spends the advertiser's own money. For a connection the user made by signing in to VibeAds, within the daily " +
  "budget the user allows AI assistants, request_publish publishes once the user confirms the campaign's daily " +
  "budget; otherwise it returns an approval link, which the user approves in VibeAds and this connection cannot. " +
  "With more than one Google Ads account, the user chooses the account a campaign goes to; " +
  "list_google_ads_accounts lists the connected accounts, client accounts under a manager account included. " +
  "add_negative_keywords, add_keywords, set_keyword_status, set_max_cpc and set_daily_budget change a published " +
  "campaign directly, within limits VibeAds sets: a daily budget raised by more than 20%, or a max CPC raised past " +
  "double or $50, is approved through a link in VibeAds. Each change is listed on the campaign's Optimize tab in " +
  "VibeAds, where it can be undone. pause_campaign pauses a live campaign, and resume_campaign starts a paused one " +
  "again under the same rules as publishing. list_recommendations lists the optimizer's recommendations, each " +
  "with the tool and the exact arguments that carry it out (one of those edit tools, or preview_ad_group and " +
  "add_ad_group for a new ad group); a recommendation no tool can make is approved on the campaign's Optimize tab " +
  "in VibeAds. list_google_recommendations lists Google's own recommendations for an account the same way, and " +
  "dismiss_google_recommendation removes one from Google's list. ask_vibeads answers questions about VibeAds " +
  "itself from its public pages, with links: plans and prices, connecting Google Ads, using VibeAds from other " +
  "assistants and MCP clients, features, and how to reach support; list_my_support_tickets lists the user's " +
  "support tickets and their status. Where VibeAds runs a Google Ads account for the user, campaigns publish to " +
  "that account without a connection, and get_ad_budget reads where it stands. Each connection can make 60 tool " +
  "calls per hour.";

/**
 * MCP tool annotations (2025-03-26 and later): hints an agent uses to decide
 * which calls need the user's say-so. Read tools only read VibeAds' own copy
 * of the account. add_ad_group changes live Google Ads campaigns, so it is
 * open-world. approve_recommendation and apply_google_recommendation are gone
 * (0.2.26): OpenAI's plugin scan refused a tool that applies whatever a stored
 * recommendation says, "operations that are not individually exposed", so a
 * recommendation is carried out with the edit tool for its kind of change,
 * given the recommendation's ids. generate_strategy is open-world too:
 * it reads the public websites of the competitors the user names, a system
 * nobody here controls (OpenAI's tool scan flagged it as closed, Oct 1 2026).
 * preview_ad_group writes a preview inside VibeAds and nothing else.
 * pause_campaign is destructive and open-world: it stops a live campaign
 * in Google Ads (reversible, but it stops the ads). The direct edits
 * (add_negative_keywords, add_keywords, set_keyword_status, set_max_cpc,
 * set_daily_budget, resume_campaign, Oct 2026) are destructive and open-world
 * for the same reason: each changes a live Google Ads campaign, and pausing a
 * keyword or adding a negative stops ads showing. list_keywords reads the
 * user's own Google Ads account through fixed queries and is read-only. import_campaigns and
 * find_campaigns_to_import read the user's own Google Ads account and change
 * nothing there, so they are closed-world; import_campaigns writes inside
 * VibeAds only. get_performance_report is read-only and closed-world too: it
 * reads the user's own Google Ads account through fixed queries and changes
 * nothing anywhere. research_keywords is read-only but open-world: given a
 * url, Google's Keyword Planner reads that page, a site anyone may run
 * (OpenAI's plugin review held it for a person to check while it said
 * closed-world, Oct 9 2026). It changes nothing anywhere and uses VibeAds
 * credits, not ad money.
 * audit_google_ads_account is read-only and closed-world as well: it runs
 * VibeAds' account audit on the user's own Google Ads account through fixed
 * queries and changes nothing there (it keeps the audit in VibeAds for 24
 * hours, as the dashboard's audit does).
 * list_google_ads_accounts reads VibeAds' own records, and
 * list_google_recommendations reads the user's own Google Ads account, so
 * both are read-only and closed-world like find_campaigns_to_import.
 * get_google_profile reads the business's own Google Business Profile
 * through VibeAds and changes nothing on it (a stale check is run again,
 * which writes VibeAds' copy), so it is read-only and closed-world too.
 * ask_vibeads reads VibeAds' public docs (a fixed index built from the
 * site) and list_my_support_tickets reads the user's own tickets; both are
 * read-only and closed-world. get_ad_budget reads VibeAds' own records of the
 * user's ad budget: read-only and closed-world, and it moves no money.
 * dismiss_google_recommendation is destructive and open-world too: it writes
 * to Google Ads, and a dismissed recommendation cannot be brought back.
 * request_publish is destructive and open-world: since Oct 3 2026 it
 * publishes a Search campaign to Google Ads itself, for a connection the
 * user made by signing in, when they allow assistants to publish up to a
 * daily budget and confirm the campaign's budget, which spends their money
 * (an API key always gets the link); otherwise it cancels the campaign's
 * earlier pending approval link and makes a new one. OpenAI's plugin
 * guidelines allow destructiveHint false only for additive writes (no
 * cancellation, revoked access or irreversible transaction), and their tool
 * scan flagged request_publish when it said false (Oct 1 2026).
 *
 * readOnlyHint, destructiveHint and openWorldHint are required on every tool,
 * read tools included: ChatGPT's plugin review refuses a tool that leaves any
 * of the three out, although the MCP spec reads destructiveHint only on tools
 * that write.
 */
export interface ToolHints {
  readOnlyHint: boolean;
  destructiveHint: boolean;
  /** Only meaningful when readOnlyHint is false. */
  idempotentHint?: boolean;
  openWorldHint: boolean;
}

const READ_ONLY: ToolHints = { readOnlyHint: true, destructiveHint: false, openWorldHint: false };
/** Creates something inside VibeAds (a preview or a draft); touches nothing live and cancels nothing. */
const CREATES_DRAFT: ToolHints = {
  readOnlyHint: false,
  destructiveHint: false,
  idempotentHint: false,
  openWorldHint: false,
};

/**
 * Every tool — read and write — calls the server-side mcp-gateway Edge
 * Function. The only credential is VIBEADS_API_KEY (sent per-request by
 * the gateway client) — no Supabase keys ever live on the user's machine.
 */
export interface ToolDef {
  name: string;
  /** Human-readable name an app shows instead of the tool name. */
  title: string;
  description: string;
  hints: ToolHints;
  schema: ZodTypeAny;
  handler: (input: any) => Promise<string>;
}

export const TOOLS: readonly ToolDef[] = [
  // -------------------------------------------------------------------------
  // Read tools (read-only, any plan)
  // -------------------------------------------------------------------------
  {
    name: "list_campaigns",
    title: "List campaigns",
    hints: READ_ONLY,
    description:
      "Lists the user's campaigns in VibeAds, newest first (default 25, max 100): the Google Ads campaigns VibeAds published or imported, and drafts. This is the list for a request to see the user's campaigns in VibeAds, \"my Google Ads campaigns in VibeAds\" included, and it works with or without a Google Ads connection. Each campaign has its name, full campaign ID, status, whether it is published to Google Ads, category and business city, daily budget, and created date, and the list names the plan the user's VibeAds account is on (whether it is on the Pro plan). It has no performance metrics (get_campaign_details has the last 7 days, get_performance_report any period). Every tool that takes a campaign ID accepts the ID it returns. It reads VibeAds, not Google Ads: campaigns that exist only in the user's Google Ads account, not published from or imported into VibeAds, are not in this list. find_campaigns_to_import reads those, and answers what campaigns a Google Ads account already has.",
    schema: listCampaignsSchema,
    handler: listCampaigns,
  },
  {
    name: "get_campaign_details",
    title: "Get campaign details",
    hints: READ_ONLY,
    description:
      "Get a detailed view of a single VibeAds campaign: budget, bidding strategy, ad groups, targeted locations, landing pages, last 7 days of performance metrics (impressions, clicks, CTR, CPC, spend, conversions, CPA), and any active diagnostics.",
    schema: getCampaignDetailsSchema,
    handler: getCampaignDetails,
  },
  {
    name: "get_performance_report",
    title: "Get a performance report",
    // Reads the user's own Google Ads account through fixed queries; changes nothing.
    hints: READ_ONLY,
    description:
      "Reads one campaign's figures, or a whole Google Ads account's, for a period the user chooses, live from Google Ads: impressions, clicks, spend, conversions, conversion value, click-through rate, average cost per click, cost per conversion and conversion rate. The period is a preset (the last 7, 30 or 90 days, this month or last month) or a start and end date, up to 90 days; two reports compare two periods, such as September with August. breakdown splits the figures by day, device, hour of the day, ad group, keyword or location. The campaign is one in VibeAds (campaignId) or any campaign in a connected Google Ads account (googleCampaignId); with neither, the report covers the whole account. Money is in the account's currency, not micros, and the days are the account's own. On campaigns VibeAds published, conversions are quote requests (calls and forms asking for a quote) and completed jobs. With more than one Google Ads account, a report on an account or on a googleCampaignId first answers choose_google_ads_account with the accounts, and customerId names the one the user picks. Without a Google Ads connection, the answer has a link for the user to connect it. Reading changes nothing. Available on every plan.",
    schema: getPerformanceReportSchema,
    handler: getPerformanceReport,
  },
  {
    name: "audit_google_ads_account",
    title: "Audit a Google Ads account",
    // Reads the user's own Google Ads account through fixed queries; changes nothing there.
    hints: READ_ONLY,
    description:
      "Audits one of the user's connected Google Ads accounts, read live from Google Ads: up to 25 Search campaigns over the last 30 days, whether or not they are in VibeAds, against the 25 checks of VibeAds' free account audit (conversions, wasted spend, budget, click-through rate, cost per conversion, Quality Score and its parts, ad extensions, search terms, devices, search partners and more; the cost per click and landing page speed checks run on campaigns in VibeAds, which hold the figures they need). It returns a 0-100 health score and letter grade for the account and for each campaign, the issues grouped by check with what fixes each in Google Ads, each campaign's costliest search terms with clicks and no conversions, and inVibeAds, whether VibeAds already manages each campaign. It answers where an account's budget is going to waste, right after the user connects Google Ads and before anything is imported. Campaigns with no impressions in the last 30 days are left out. VibeAds keeps one audit per account for 24 hours, and a repeat in that time returns it; a fresh audit of an account with many campaigns can take a minute. With more than one Google Ads account, the first answer is choose_google_ads_account with the accounts, and customerId names the one the user picks. Without a Google Ads connection, the answer has a link for the user to connect it. Auditing changes nothing in Google Ads. Available on every plan.",
    schema: auditGoogleAdsAccountSchema,
    handler: auditGoogleAdsAccount,
  },
  {
    name: "get_account_health_score",
    title: "Get account health score",
    hints: READ_ONLY,
    description:
      "Compute a 0-100 account health score across 6 dimensions (Tracking, Keywords, Budget, Creative, Targeting, Performance) by rolling up the latest diagnostics from all campaigns. Returns a letter grade A-F and per-dimension breakdown. Optionally scope to a single campaign.",
    schema: getAccountHealthScoreSchema,
    handler: getAccountHealthScore,
  },
  {
    name: "get_search_term_analysis",
    title: "Analyze search terms",
    hints: READ_ONLY,
    description:
      "Analyze each campaign's most recently synced search terms to find wasted spend (terms costing at least min_cost with zero conversions, up to 15, highest cost first) and winners (at least 5 clicks and 1 conversion, up to 10, highest conversion rate first). The synced list holds the up-to-100 highest-cost search terms over the 7 days before the campaign's latest Google Ads sync, so every figure describes those 7 days; lookback_days only sets how old that sync may be. Search terms are the queries people typed, not the account's keywords. Can be scoped to one campaign (full UUID or a unique prefix).",
    schema: getSearchTermAnalysisSchema,
    handler: getSearchTermAnalysis,
  },
  {
    // Named list_google_ads_campaigns until 0.2.16: ChatGPT took that name for
    // "show me my Google Ads campaigns", which list_campaigns answers.
    name: "find_campaigns_to_import",
    title: "Find campaigns to import",
    // Reads the user's own Google Ads account; changes nothing anywhere.
    hints: READ_ONLY,
    description:
      "Reads every campaign in one of the user's connected Google Ads accounts directly from Google Ads (up to 50, removed ones left out) and marks each with inVibeAds, whether VibeAds already manages it. It answers what campaigns a Google Ads account already has, including the ones VibeAds has not seen. It is for bringing existing campaigns into VibeAds: the user picks the ones to bring in, and import_campaigns copies them. Each campaign has its name, googleCampaignId, status, type, daily budget, and the last 30 days of impressions, clicks, spend and conversions. VibeAds' optimizer, reports and recommendations cover the campaigns in VibeAds, which makes this useful right after the user connects Google Ads. With more than one Google Ads account, the first answer is choose_google_ads_account with the accounts, and a call with customerId reads the one the user picks. Without a Google Ads connection, the answer has a link for the user to connect it. Reading changes nothing. Available on every plan.",
    schema: findCampaignsToImportSchema,
    handler: findCampaignsToImport,
  },
  {
    name: "list_google_ads_accounts",
    title: "List connected Google Ads accounts",
    // Reads VibeAds' own records of the connection; changes nothing anywhere.
    hints: READ_ONLY,
    description:
      "Lists every Google Ads account connected to the user's VibeAds account, switched on or not: name, ID, whether it is the default, and inUse, whether VibeAds manages it. A client account reached through a manager account (MCC) carries managerAccount, the manager it sits under, and managerAccounts lists each manager with its number of connected clients. It is useful for agencies, to tell clients apart before reading, importing or publishing, and when a choose_google_ads_account answer names accounts. The Pro plan runs one Google Ads account at a time and a Custom plan runs more; the accounts in use are set in VibeAds Settings, and request_publish switches on the account a campaign goes to while the plan has room for it. Reading changes nothing. Available on every plan.",
    schema: listGoogleAdsAccountsSchema,
    handler: listGoogleAdsAccounts,
  },
  {
    name: "list_google_recommendations",
    title: "List Google's recommendations",
    // Reads the user's own Google Ads account; changes nothing anywhere.
    hints: READ_ONLY,
    description:
      "Reads Google's own recommendations for one of the user's Google Ads accounts, as on the account's Recommendations page in Google Ads (up to 25, open ones), optionally for one campaign. Each has its resourceName, type, a title in plain words, the campaigns it is for (and whether each is in VibeAds), what it would change (for a budget, the daily budget now and after; for a keyword, its text and match type; for ad text, the lines Google would add), and Google's weekly estimate where Google gives one. applyIn says where the change is made. chat: applyWith is the tool and the exact arguments that make the same change (set_daily_budget for a budget, add_keywords for an exact or phrase keyword, on campaigns in VibeAds), each with its own limits. google_ads: reason says why, and the user applies it on the account's Recommendations page in Google Ads (bidding strategy changes, new networks, broad match before 30 conversions, Google's suggested ad text, campaigns not in VibeAds). dismiss_google_recommendation removes one from Google's list. VibeAds' optimizer's own recommendations are in list_recommendations. With more than one Google Ads account, the first answer is choose_google_ads_account. Reading changes nothing. Available on every plan.",
    schema: listGoogleRecommendationsSchema,
    handler: listGoogleRecommendations,
  },
  {
    name: "get_diagnostics",
    title: "Get diagnostics",
    hints: READ_ONLY,
    description:
      "Return up to limit issues (default 20, max 50) from the optimizer's most recent run on each campaign, highest severity first: rule, campaign, problem, affected metric with current value vs benchmark, recommended fix and estimated impact. The optimizer runs every 12 hours on published campaigns with synced Google Ads data, so new or unpublished campaigns have none. It returns no recommendation IDs; list_recommendations lists the pending changes, each with the tool that carries it out. Can filter by severity and scope to one campaign.",
    schema: getDiagnosticsSchema,
    handler: getDiagnostics,
  },
  {
    name: "ask_vibeads",
    title: "Ask about VibeAds",
    hints: READ_ONLY,
    description:
      "Answers a question about VibeAds itself from its public pages: plans, prices and the 14-day Pro trial, connecting Google Ads and manager (MCC) accounts, using VibeAds from ChatGPT, Claude, Claude Code, Cursor, Codex, Gemini CLI, VS Code and other MCP clients, product features and the changelog, and how to reach support or open a ticket. Replies quote the public page with its link; when the pages have no clear answer the reply says so. It reads no account, campaign or ticket data.",
    schema: askVibeadsSchema,
    handler: askVibeads,
  },
  {
    name: "list_my_support_tickets",
    title: "List my support tickets",
    hints: READ_ONLY,
    description:
      "Lists the user's own VibeAds support tickets, newest first (up to 10): ticket number, category, status (open, in progress, resolved or closed) and the date sent. Message text is left out. A new ticket is sent from VibeAds itself, in the account menu under Contact support or at https://getvibeads.com/contact.",
    schema: listMySupportTicketsSchema,
    handler: listMySupportTickets,
  },
  {
    name: "get_ad_budget",
    title: "Get the ad budget",
    hints: READ_ONLY,
    description:
      "Reads where the user's ad budget stands, for an account with no Google Ads account of its own: whether VibeAds can run a Google Ads account for them, with the link to the page in VibeAds where they can continue, and, once it runs, the balance, monthly budget, daily limit across campaigns and next payment. Changes nothing and moves no money: how it works, what it costs, the agreement, payments and budget changes are on that page. Example: \"How much is left in my ad budget?\"",
    schema: getAdBudgetSchema,
    handler: getAdBudget,
  },
  {
    name: "get_google_profile",
    title: "Get the Google Business Profile check-up",
    // Reads the business's own profile through business-profile; a check over
    // an hour old runs again, which writes VibeAds' copy, never the profile.
    hints: READ_ONLY,
    description:
      "Reads the business's Google Business Profile as VibeAds checks it, for the profile the owner connected and chose in VibeAds: a 0-100 score and the problems found, worst first, each with where it is fixed (one click or an edit on the Google profile page in VibeAds, or in Google for the name, address and main category); the profile's details as Google shows them (phone, website, address, service area, categories, services, description, hours and holiday hours); and what the profile brought in, read live from Google: calls, website visits, direction requests and views over the last 28 days ending three days ago against the 28 days before, and last month's top searches. A check over an hour old is run again first. Changes to the profile are made by the owner on that page, each a click on a fix or a saved edit (at most 10 a day); this tool makes none. Without a connected profile the answer has the link to the page, where the owner connects it. The check-up is being rolled out: for an account it is not on for yet, the answer says so. Reading changes nothing. Available on every plan. Example: \"How many calls did my Google profile get?\"",
    schema: getGoogleProfileSchema,
    handler: getGoogleProfile,
  },
  {
    name: "list_keywords",
    title: "List a campaign's keywords",
    // Reads the user's own Google Ads account through fixed queries; changes nothing.
    hints: READ_ONLY,
    description:
      "Lists one published campaign's ad groups, keywords and negative keywords, read live from Google Ads: each keyword's match type, status (ENABLED or PAUSED), max CPC (its own, or its ad group's default) and its last 30 days of clicks, cost and conversions, and each ad group's default max CPC. adGroup narrows the list to one ad group. add_keywords, add_negative_keywords, set_keyword_status and set_max_cpc name keywords and ad groups the way this list shows them. Without a Google Ads connection, the answer has a link for the user to connect it. Reading changes nothing. Available on every plan.",
    schema: listKeywordsSchema,
    handler: listKeywords,
  },
  // -------------------------------------------------------------------------
  // Read tool (read-only, Pro)
  // -------------------------------------------------------------------------
  {
    name: "research_keywords",
    title: "Research keywords",
    // Reads Google's Keyword Planner through the user's own account and adds
    // nothing anywhere, but given a url Google reads that page, which anyone
    // may run, so it is open-world like generate_strategy.
    hints: { ...READ_ONLY, openWorldHint: true },
    description:
      "Looks up keyword ideas in Google's Keyword Planner for seed keywords, a public web page, or both, in the places named: a city such as \"Austin, TX\", a ZIP code, a county, a state or a whole country, up to 10. Each idea has its average monthly searches over the last 12 months, its competition (LOW, MEDIUM or HIGH, and 0 to 100) and the top-of-page bid range in the Google Ads account's currency, highest search volume first. The figures are Google's, for English-language searches, read through the user's connected Google Ads account; nothing is added to any campaign. Given a web page, Google reads that page, whoever runs the site, to suggest ideas. Costs 2 VibeAds credits when Google is asked; the same research repeated within 90 days is answered from VibeAds' saved copy at no cost. A place Google's location list does not have is named in the answer, and nothing is charged. With more than one Google Ads account, the first answer is choose_google_ads_account, and customerId names the account to use. Without a Google Ads connection, the answer has a link for the user to connect it. Requires the Pro plan.",
    schema: researchKeywordsSchema,
    handler: researchKeywords,
  },
  // -------------------------------------------------------------------------
  // Write/workflow tools (Pro)
  // -------------------------------------------------------------------------
  {
    name: "generate_strategy",
    title: "Draft a campaign strategy",
    // A draft, but it may read the business's own public website for the
    // services it offers (generate-campaign-strategy/offered-ad-groups.ts).
    hints: { ...CREATES_DRAFT, openWorldHint: true },
    description:
      "Previews a draft campaign strategy server-side for a service category, budget and locations: keywords, ad copy, and an ad group for each of the business's services, as many as the daily budget carries. For the business on this VibeAds account, the services its own website lists come first, and VibeAds may read that public website to find them. Ads on searches for the business's own name and for competitors' names are campaigns of their own in VibeAds, added under Brand and Competitors once a campaign is running, so a draft has no brand or competitor ad groups. The draft bids with Maximize Clicks, with a max CPC from what clicks cost for the trade in its area. Costs 13 VibeAds credits. Returns a jobId: get_strategy_status reports progress with it, and apply_strategy turns the finished preview into a draft campaign. The preview creates no campaign, publishes nothing and spends no ad money. Requires the Pro plan.",
    schema: generateStrategySchema,
    handler: generateStrategy,
  },
  {
    name: "get_strategy_status",
    title: "Check strategy status",
    hints: READ_ONLY,
    description:
      "Checks a strategy generation job started with generate_strategy. Returns status and phase while running, and the drafted ad groups (with keyword and headline counts) once complete. Generation usually finishes within a few minutes (the server allows up to 6), and every VibeAds tool call counts toward a limit of 60 calls per hour per connection, so checks are best spaced out. Once it is complete, apply_strategy with the same jobId creates the draft campaign; request_publish works on a draft campaign, not on a preview. Requires the Pro plan.",
    schema: getStrategyStatusSchema,
    handler: getStrategyStatus,
  },
  {
    name: "apply_strategy",
    title: "Create a draft campaign",
    hints: CREATES_DRAFT,
    description:
      "Turns a completed generate_strategy preview into a draft campaign: the campaign with its ad groups, keywords, targeting, ad copy and extensions. It takes the same jobId once get_strategy_status reports completed, and request_publish works on the campaignId it returns. Costs 6 VibeAds credits plus 3 per ad group for image generation. The campaign is a draft: it is not live and spends no ad money. Each preview becomes one campaign. A second call with the same jobId returns an error naming the campaign the preview already created, unless an earlier call failed and left that draft empty, which the second call then fills. Business contact values given here override those sent to generate_strategy, so a missing phone can be supplied without regenerating. Requires the Pro plan.",
    schema: applyStrategySchema,
    handler: applyStrategy,
  },
  {
    name: "list_recommendations",
    title: "List pending recommendations",
    hints: READ_ONLY,
    description:
      "Lists the changes VibeAds recommends for the user's campaigns that are waiting for the user's decision, from the 25 most recent optimization sessions. Each session has a sessionId and its campaign; each recommendation has a recommendationId, the change it would make, the reason, a risk level, a blast radius (how much harm the change could do if it is wrong), the estimated impact, and applyWith: the tool and the exact arguments that carry it out, the recommendation's sessionId and recommendationId included (add_negative_keywords, set_keyword_status, set_max_cpc, set_daily_budget, or preview_ad_group then add_ad_group for a new ad group). approval says what that tool does with it: in_chat (it makes the change once the user agrees), approval_link (a budget increase of more than 20%; set_daily_budget returns a link the user opens in VibeAds), preview_then_add (a new ad group), in_vibeads (no tool makes this change from a chat; optimizeUrl is the campaign's Optimize tab, where the user approves it) or not_applicable (advice). Budget changes show the current and new daily budget. Carrying out one recommendation records the other recommendations in its session as rejected. Reading changes nothing. Requires the Pro plan.",
    schema: listRecommendationsSchema,
    handler: listRecommendations,
  },
  {
    name: "preview_ad_group",
    title: "Preview a new ad group",
    // Saves a preview inside VibeAds; nothing in Google Ads changes.
    hints: CREATES_DRAFT,
    description:
      "Writes a new ad group for one of the user's campaigns and shows what adding it would do, without adding anything: its keywords, its three ads, its landing page, its images, and the daily budget each ad group would get. It works for an ad group the user names (campaignId and name, for a service the campaign does not cover yet) or for the optimizer's recommended ad group (sessionId and recommendationId from list_recommendations, where approval is preview_then_add). add_ad_group adds it with the returned proposalId once the user agrees. Nothing changes in Google Ads, the campaign's budget is not changed, and no credits are charged. The preview expires after 24 hours. An assistant can preview 10 new ad groups a day. Requires the Pro plan.",
    schema: previewAdGroupSchema,
    handler: previewAdGroup,
  },
  {
    name: "add_ad_group",
    title: "Add the previewed ad group",
    // Changes live Google Ads campaigns; adding the same preview twice returns the first result.
    hints: { readOnlyHint: false, destructiveHint: true, idempotentHint: true, openWorldHint: true },
    description:
      "Adds the ad group the user saw in preview_ad_group and agreed to, by its proposalId. On a published campaign it starts serving in Google Ads right away with its keywords and three ads, within the campaign's current daily budget, and VibeAds builds its landing page and generates images for it (3 credits). On a draft campaign it is saved and goes live when the campaign is published. If the preview came from a recommendation, adding it approves that recommendation, and the other recommendations in its session are recorded as rejected. Each preview can be added once; a repeat call returns the first result. An assistant can add 3 ad groups to a campaign a day. The user can pause or remove it from the campaign's Ad Groups tab in VibeAds. Requires the Pro plan.",
    schema: addAdGroupSchema,
    handler: addAdGroup,
  },
  {
    name: "request_publish",
    title: "Publish a draft campaign",
    // Publishes to Google Ads itself within the daily budget the user allows
    // assistants (spending their money); otherwise it cancels the campaign's
    // earlier pending approval link and makes a new one.
    hints: { readOnlyHint: false, destructiveHint: true, idempotentHint: false, openWorldHint: true },
    description:
      "Publishes a draft campaign to Google Ads, where it can spend its daily budget, billed to the advertiser's own Google Ads account. For a connection the user made by signing in to VibeAds, when the user allows AI assistants to publish Search campaigns up to a daily budget and this campaign is within it, publishing takes two calls. The first publishes nothing and returns needsConfirmation with dailyBudgetUsd, the most the campaign can spend a day. The second, with confirmedDailyBudget set to that amount once the user agrees to it, starts publishing and returns published true. In every other case (a connection made with a VibeAds API key, no such allowance or a budget over it, a Display or Meta campaign, or two campaigns already published this way in the last 24 hours) the reply has an approvalUrl, valid for 24 hours, with approvalReason: the user opens it in their browser, reviews the budget and approves it, which this connection cannot do. A publish or a new link cancels an earlier pending link for the same campaign. check_approval with the returned approvalId reports when publishing finishes and whether the campaign is live or was left paused. The campaign is a draft with ad groups: one listed by list_campaigns, or one apply_strategy created (a generate_strategy jobId is not a campaign). Without a Google Ads connection, the reply has a link for the user to connect it. When the Google login reaches more than one Google Ads account, the first reply is choose_google_ads_account with every account it reaches, inUse marking the ones VibeAds uses, and customerId names the account the user picks, on the confirming call as well; the campaign is published to that account and no other. An account not in use yet can be picked while the plan has room for one more, and it is switched on when the campaign publishes or its link is made; otherwise the reply is no_room_for_account with the Settings page. When Google Ads has the account suspended, cancelled or not set up to run ads, nothing is published and the reply says what to do there, with links. Requires the Pro plan.",
    schema: requestPublishSchema,
    handler: requestPublish,
  },
  {
    name: "import_campaigns",
    title: "Import campaigns from Google Ads",
    // Copies campaigns into VibeAds; reads Google Ads and changes nothing there.
    hints: CREATES_DRAFT,
    description:
      "Brings up to 3 campaigns the user chose from find_campaigns_to_import into VibeAds, by their googleCampaignIds. VibeAds copies each campaign's ad groups, keywords, ads, targeting and extensions and then manages it like a campaign it published: it syncs its numbers from Google Ads (starting now), its optimizer reviews it within 12 hours, and get_campaign_details, list_recommendations and pause_campaign work on it with the returned campaignId. Nothing changes in Google Ads. Costs 1 VibeAds credit per campaign. With more than one Google Ads account, customerId names the account the campaigns are in. Requires the Pro plan.",
    schema: importCampaignsSchema,
    handler: importCampaigns,
  },
  {
    name: "pause_campaign",
    title: "Pause a campaign",
    // Stops a live campaign in Google Ads; pausing again changes nothing.
    hints: { readOnlyHint: false, destructiveHint: true, idempotentHint: true, openWorldHint: true },
    description:
      "Pauses one of the user's published campaigns in Google Ads, by its campaignId from list_campaigns or import_campaigns. While it is paused no ads show and nothing is spent. Nothing is deleted. resume_campaign starts it again, and so does Start ads on the campaign's page in VibeAds. A draft that is not in Google Ads yet has nothing to pause, and a campaign that is already paused is left as it is. Requires the Pro plan.",
    schema: pauseCampaignSchema,
    handler: pauseCampaign,
  },
  {
    name: "resume_campaign",
    title: "Start a paused campaign again",
    // Starts spending again within the daily budget the user allows assistants; otherwise makes an approval link.
    hints: { readOnlyHint: false, destructiveHint: true, idempotentHint: true, openWorldHint: true },
    description:
      "Starts one of the user's paused campaigns again in Google Ads, where it can spend its daily budget, billed to the advertiser's own Google Ads account. It follows the same rules as request_publish. For a connection the user made by signing in to VibeAds, when the campaign's daily budget is within what the user allows AI assistants, it takes two calls: the first changes nothing and returns needsConfirmation with dailyBudgetUsd, and the second, with confirmedDailyBudget set to that amount once the user agrees to it, starts the campaign, and VibeAds emails the user that it started. A campaign can be started this way twice a day. In other cases (a connection made with a VibeAds API key, a budget over the allowance, or a third start in a day) the reply has an approvalUrl the user opens in VibeAds, with approvalReason, and nothing changes until they approve it (check_approval reports the outcome). A campaign that is already running is left as it is. pause_campaign pauses it again, and so does Undo on the campaign's Optimize tab in VibeAds. Requires the Pro plan.",
    schema: resumeCampaignSchema,
    handler: resumeCampaign,
  },
  {
    name: "add_negative_keywords",
    title: "Add negative keywords",
    // Changes a live campaign; adding one that is already there changes nothing.
    hints: { readOnlyHint: false, destructiveHint: true, idempotentHint: true, openWorldHint: true },
    description:
      "Adds up to 20 negative keywords to a published campaign in Google Ads right away: to the whole campaign, or to one ad group with adGroup. Searches a negative keyword matches stop showing the campaign's ads. Match types are EXACT and PHRASE (the default); a one-word PHRASE negative blocks every search containing that word. A negative that would block one of the campaign's own keywords, or one already there, is left out, and the reply lists them with the reason. The change is listed on the campaign's Optimize tab in VibeAds, where Undo removes it. An assistant can make 20 changes to a campaign a day, adding up to 100 keywords and negative keywords. With sessionId and recommendationId, it carries out that recommendation from list_recommendations, whose applyWith gives these arguments: VibeAds checks they are the recommendation's, records it as approved, and measures the change, rolling it back if the campaign's results get worse. Requires the Pro plan.",
    schema: addNegativeKeywordsSchema,
    handler: addNegativeKeywords,
  },
  {
    name: "add_keywords",
    title: "Add keywords to an ad group",
    // Changes a live campaign; adding one that is already there changes nothing.
    hints: { readOnlyHint: false, destructiveHint: true, idempotentHint: true, openWorldHint: true },
    description:
      "Adds up to 20 keywords to one ad group of a published campaign in Google Ads right away. They bid the ad group's default max CPC and spend within the campaign's existing daily budget. Match types are EXACT and PHRASE (the default); \"near me\" and similar words come off, as Google's editorial rules ask. A keyword already in the ad group, or one a negative keyword in the campaign blocks, is left out, and the reply says why. The change is listed on the campaign's Optimize tab in VibeAds, where Undo removes the keywords. Requires the Pro plan.",
    schema: addKeywordsSchema,
    handler: addKeywords,
  },
  {
    name: "set_keyword_status",
    title: "Pause or turn on keywords",
    // Changes a live campaign; setting the status it already has changes nothing.
    hints: { readOnlyHint: false, destructiveHint: true, idempotentHint: true, openWorldHint: true },
    description:
      "Pauses up to 20 keywords of a published campaign in Google Ads right away, or turns paused ones back on (status paused or enabled). A paused keyword shows no ads and spends nothing; one turned back on spends within the campaign's daily budget. Keywords are named by their text, with matchType or adGroup when two ad groups hold the same text, as list_keywords shows them. The change is listed on the campaign's Optimize tab in VibeAds, where Undo reverses it. With sessionId and recommendationId, it carries out that recommendation from list_recommendations, whose applyWith gives these arguments: VibeAds checks they are the recommendation's, records it as approved, and measures the change, rolling it back if the campaign's results get worse. Requires the Pro plan.",
    schema: setKeywordStatusSchema,
    handler: setKeywordStatus,
  },
  {
    name: "set_max_cpc",
    title: "Set a max CPC",
    // Changes a live campaign's bids, or makes an approval link for a large raise.
    hints: { readOnlyHint: false, destructiveHint: true, idempotentHint: true, openWorldHint: true },
    description:
      "Sets a max CPC (the most Google charges for one click) on a published campaign. On a campaign using Maximize Clicks, where new campaigns start, it sets the campaign's own max CPC (without adGroup), up to which Google sets each click's bid itself. On a campaign using Manual CPC bidding, it sets one ad group's, one keyword's in it, or those of up to 20 keywords each with its own bid (keywords). On other bidding strategies Google sets the bids and the reply says so. A decrease, or an increase up to double the current max CPC and at most $50 a click, changes in Google Ads right away, within the campaign's daily budget, and is listed on the campaign's Optimize tab in VibeAds, where Undo puts the old max CPC back. A larger increase of an ad group's or keyword's max CPC is a change the user approves: the reply has approvalRequired and an approvalUrl they open in VibeAds, and nothing changes until then (check_approval reports the outcome); a larger increase of a Maximize Clicks campaign's max CPC is made on the campaign's page in VibeAds, and the reply links it. Over $100 a click is refused. Keywords with a max CPC of their own keep it when their ad group's changes. In a keywords list each bid follows the same limits, and a list with a larger increase changes nothing. With sessionId and recommendationId, it carries out that recommendation from list_recommendations, whose applyWith gives these arguments: VibeAds checks they are the recommendation's, records it as approved, and measures the change, rolling it back if the campaign's results get worse. Requires the Pro plan.",
    schema: setMaxCpcSchema,
    handler: setMaxCpc,
  },
  {
    name: "set_daily_budget",
    title: "Set a daily budget",
    // Changes how much a live campaign can spend, or makes an approval link for a large raise.
    hints: { readOnlyHint: false, destructiveHint: true, idempotentHint: true, openWorldHint: true },
    description:
      "Sets a published campaign's daily budget, in dollars. A decrease, or an increase of up to 20%, changes in Google Ads right away and is listed on the campaign's Optimize tab in VibeAds, where Undo puts the old budget back. The 20% is measured from the lowest daily budget the campaign had in the last 24 hours. A larger increase, or any increase from a connection made with a VibeAds API key, is a change the user approves: the reply has approvalRequired and an approvalUrl they open in VibeAds, and nothing changes until then (check_approval reports the outcome). An assistant can change a campaign's daily budget 3 times a day. With sessionId and recommendationId, it carries out that recommendation from list_recommendations, whose applyWith gives these arguments: VibeAds checks they are the recommendation's, records it as approved, and measures the change, rolling it back if the campaign's results get worse. Requires the Pro plan.",
    schema: setDailyBudgetSchema,
    handler: setDailyBudget,
  },
  {
    name: "dismiss_google_recommendation",
    title: "Dismiss a Google recommendation",
    // Writes to Google Ads; a dismissed recommendation cannot be restored.
    hints: { readOnlyHint: false, destructiveHint: true, idempotentHint: true, openWorldHint: true },
    description:
      "Dismisses one of Google's recommendations by its resourceName from list_google_recommendations: Google stops showing it on the account's Recommendations page. No campaign, budget, keyword or ad changes. Requires the Pro plan.",
    schema: dismissGoogleRecommendationSchema,
    handler: dismissGoogleRecommendation,
  },
  {
    name: "check_approval",
    title: "Check an approval",
    hints: READ_ONLY,
    description:
      "Reports on an approval: a link created by request_publish, a publish request_publish started itself (published true), or a link set_daily_budget, set_max_cpc or resume_campaign returned (approvalRequired). actionType says which: publish_campaign or apply_recommendation. status is one of: pending, approved, rejected, expired, executing, executed, failed. Pending means the user has not yet approved the link, which happens in their browser and not through this connection. For apply_recommendation, change says what it is (budget_increase, bid_change or resume_campaign), and executed means the change was made in Google Ads. For publish_campaign, executed means a publish job started, not that ads are serving: publishJob.status is processing, queued, completed or failed, with the current step and any error. Once publishJob.status is completed the campaign is in Google Ads, and publishJob.campaignStatus says whether ads can show. ENABLED: the campaign is live, can spend its daily budget, and can be paused from the dashboard. PAUSED: no ads are showing and nothing is being spent; publishJob.pausedMessage says why, and the campaign's page in VibeAds can start it. publishJob.billingMessage, when present, means Google Ads has no approved payment method, so no ads show and nothing is spent until one is added; publishJob.billingUrl is that account's Billing page in Google Ads. Without campaignStatus, the campaign is in Google Ads and list_campaigns shows its status. Requires the Pro plan.",
    schema: checkApprovalSchema,
    handler: checkApproval,
  },
];

/**
 * The tools/list payload: what an MCP client, and the model, sees. The title
 * goes both at the top level (2025-06-18 and later) and in the annotations
 * (where 2025-03-26 clients read it).
 */
export function listedTools(): Array<{
  name: string;
  title: string;
  description: string;
  inputSchema: Record<string, unknown>;
  annotations: ToolHints & { title: string };
}> {
  return TOOLS.map((tool) => ({
    name: tool.name,
    title: tool.title,
    description: tool.description,
    inputSchema: zodToJsonSchema(tool.schema),
    annotations: { title: tool.title, ...tool.hints },
  }));
}
