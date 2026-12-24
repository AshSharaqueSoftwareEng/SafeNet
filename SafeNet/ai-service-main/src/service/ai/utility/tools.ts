import { tool } from "@langchain/core/tools";
import { z } from "zod";
import {
  checkSafeBrowsing,
  checkVirusTotalAPI,
} from "../service/origin-check/originValidation";
import { RunnableConfig } from "@langchain/core/runnables";
import { CONFIG } from "../../config/config";

const checkOriginIsSafeToAccess = tool(
  async ({ origin }: { origin: string }) => {
    console.log("CALLED: checkOriginIsSafeToAccess for:", origin);

    const [googleSafeBrowsingResult, virusTotalResult] = await Promise.all([
      checkSafeBrowsing(origin),
      checkVirusTotalAPI(origin),
    ]);

    return JSON.stringify({
      "google-safe-browser-result": googleSafeBrowsingResult,
      "virus-total-result": virusTotalResult,
    });
    // google-safe-browser-result shape:
    //   { status: "clean" }                          → no threat found
    //   { status: "threat", matches: [...] }         → threats detected
    //   { status: "error", reason: "..." }           → API unavailable
  },
  {
    name: "checkOriginIsSafeToAccess",
    description: `
      Scans a website URL or domain to determine if it is a security threat (malware, phishing, unwanted software). 
      Call this tool whenever the user asks to check, scan, or verify if a link, website, or origin is safe to access.
      It queries both Google Safe Browsing and VirusTotal, returning a threat assessment that includes severity levels, threat types, and the exact number of antivirus engines that flagged the URL.
    `,
    schema: z.object({
      origin: z
        .string()
        .describe(
          "The exact URL, domain, or website origin to scan for threats (e.g., 'https://malicious-site.com' or 'example.com').",
        ),
    }),
  },
);

const searchKnowledgeBase = tool(
  async (
    { query, category }: { query: string; category?: string },
    config?: RunnableConfig,
  ) => {
    console.log(`CALLED: searchKnowledgeBase — query: "${query}"${category ? `, category: "${category}"` : ""}`);
    const token = config?.configurable?.token as string | undefined;

    const params = new URLSearchParams({ search: query });
    if (category) params.set("category", category);

    const res = await fetch(`${CONFIG.SERVER_URL}/knowledge-base?${params}`, {
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    });

    console.log("Knowledge base API response status:", res.status);

    if (!res.ok) {
      const text = await res.text();
      return JSON.stringify({ error: `Knowledge base request failed (${res.status}): ${text}` });
    }

    const json = await res.json();
    const items: Array<{
      id: string;
      title: string;
      content: string;
      category: string;
      tags: string[];
    }> = json?.data ?? [];

    if (items.length === 0) {
      console.log("searchKnowledgeBase — no results found");
      return JSON.stringify({ results: [], message: "No knowledge base articles found for this query." });
    }

    console.log(`searchKnowledgeBase — returning ${Math.min(items.length, 5)} of ${items.length} result(s)`);
    // Return top 5 results to keep context manageable
    return JSON.stringify({
      results: items.slice(0, 5).map((item) => ({
        id: item.id,
        title: item.title,
        category: item.category,
        tags: item.tags,
        content: item.content.slice(0, 800),
      })),
    });
  },
  {
    name: "searchKnowledgeBase",
    description: `
      Searches the platform's knowledge base for cybersecurity articles, guides, and tips.
      Call this tool whenever the user asks about a cybersecurity topic, platform feature, or concept
      that may be covered in the learning portal (e.g. "what is phishing?", "how does 2FA work?",
      "explain ransomware", "tips for safe browsing"). Returns the most relevant articles with their
      title, category, tags, and content excerpt. Summarize the findings in your own words.
    `,
    schema: z.object({
      query: z.string().describe("The search keywords or question to look up in the knowledge base."),
      category: z
        .string()
        .optional()
        .describe("Optional category filter (e.g. 'phishing', 'malware', 'password'). Omit to search all categories."),
    }),
  },
);

const listBlogs = tool(
  async (
    { search, category }: { search?: string; category?: string },
    config?: RunnableConfig,
  ) => {
    console.log("CALLED: listBlogs with search:", search, "and category:", category);

    const token = config?.configurable?.token as string | undefined;

    const params = new URLSearchParams({ limit: "10" });
    if (search) params.set("search", search);
    if (category) params.set("category", category);

    // Use the student-facing endpoint so private org blogs the student can't access
    // are excluded. Forwarding the token lets the server include the student's own
    // organization's private blogs; without it, only public blogs are returned.
    const res = await fetch(`${CONFIG.SERVER_URL}/blog/accessible?${params}`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    if (!res.ok) {
      return JSON.stringify({ error: `Failed to fetch blogs (${res.status})` });
    }

    const json = await res.json();
    const blogs = (json?.data ?? []).map((b: any) => ({
      id: b.id,
      title: b.title,
      excerpt: b.excerpt?.slice(0, 200) ?? null,
      category: b.category,
      author: b.author,
      readCount: b.readCount ?? 0,
      url: `/blog/${b.id}`,
    }));

    return JSON.stringify({ total: json.count ?? blogs.length, blogs });
  },
  {
    name: "listBlogs",
    description: `
      Purpose: Lists blog articles published on the platform so the user can discover and open them.

      USE WHEN the user wants to browse, find, or be pointed to blog posts. Trigger phrases:
        - "show me articles about phishing"
        - "are there any posts on ransomware?"
        - "what blogs do you have?"
        - "recommend something to read about passwords"

      DO NOT USE WHEN the user wants to *understand* a concept rather than find an article
      (e.g. "what is phishing?", "explain 2FA") — call searchKnowledgeBase instead.

      Output handling: Each result includes a "url" field — a relative path like "/blog/some-id".
      When you reference an article, render it as a markdown link using that exact value as the href.
      Never prepend a domain, hostname, or protocol. Correct: [Read full article](/blog/some-id).
    `,
    schema: z.object({
      search: z.string().optional().describe("Keyword to search blog titles and content."),
      category: z.string().optional().describe("Filter blogs by category."),
    }),
  },
);

const getSecurityTips = tool(
  async () => {
    console.log("CALLED: getSecurityTips");
    const res = await fetch(`${CONFIG.SERVER_URL}/tips/active`);
    if (!res.ok) {
      return JSON.stringify({ error: `Failed to fetch security tips (${res.status})` });
    }

    const json = await res.json();
    const tips = (json?.data ?? []).map((t: any) => ({
      id: t.id,
      message: t.message,
      category: t.category,
    }));

    // Pick up to 3 at random so repeated calls feel fresh
    const shuffled = tips.sort(() => Math.random() - 0.5).slice(0, 3);
    return JSON.stringify({ tips: shuffled });
  },
  {
    name: "getSecurityTips",
    description: `
      Purpose: Retrieves curated, platform-approved security tips (the active "tip of the day" pool).

      USE WHEN the user wants a short, ready-made piece of advice. Trigger phrases:
        - "give me a security tip"
        - "tip of the day"
        - "any quick advice to stay safe?"

      DO NOT USE WHEN the user asks a substantive "how/why" question that needs an explanation
      (e.g. "how do I create a strong password?") — call searchKnowledgeBase for that.

      Returns up to 3 randomly selected active tips. Takes no arguments.
    `,
    schema: z.object({}),
  },
);

const getUserProgress = tool(
  async (_: object, config?: RunnableConfig) => {
    console.log("CALLED: getUserProgress");
    const token = config?.configurable?.token as string | undefined;
    if (!token) {
      return JSON.stringify({ error: "No authentication token — user must be logged in to view progress." });
    }

    const res = await fetch(`${CONFIG.SERVER_URL}/user/ai-context`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    if (!res.ok) {
      return JSON.stringify({ error: `Failed to fetch user progress (${res.status})` });
    }

    const json = await res.json();
    return JSON.stringify(json?.data ?? {});
  },
  {
    name: "getUserProgress",
    description: `
      Purpose: Fetches the signed-in user's LIVE progress and statistics — quizzes completed,
      average quiz score, blogs read, browser-extension status, total sites scanned, threats detected.

      USE WHEN the user asks about their own activity or standing. Trigger phrases:
        - "how am I doing?"
        - "what's my quiz score / progress / stats?"
        - "how many blogs have I read?"
        - "is my extension active?"

      Always prefer this tool over the static user context in the system prompt when the user asks
      about current numbers — it returns fresh data. Requires the user to be logged in; if no auth
      token is present it returns an error object. Takes no arguments.
    `,
    schema: z.object({}),
  },
);

// ───────────────────────────────────────────────────────────────────────────
// Platform-information tools
//
// Static, curated facts about SafeNet itself. Kept as separate tools (rather
// than one big system-prompt block) so each "what is this / how do I use it /
// I'm an organization" intent loads only the slice of information it needs.
// ───────────────────────────────────────────────────────────────────────────

const getPlatformOverview = tool(
  async () => {
    console.log("CALLED: getPlatformOverview");
    return JSON.stringify({
      name: "SafeNet",
      tagline:
        "A cybersecurity awareness and training platform that helps people learn to stay safe online and recognize threats.",
      audience: [
        "Individual learners (students and interns, mostly beginners)",
        "Organizations training their teams or members",
      ],
      parts: [
        {
          name: "Browser extension",
          does: "Scans the sites you visit in real time and warns you about dangerous or suspicious links.",
        },
        {
          name: "Learning portal",
          does: "Short quizzes, blog articles, and daily security tips that build practical security skills.",
        },
        {
          name: "Progress tracking",
          does: "Tracks quiz scores, articles read, and threats caught; organizations can enroll members and follow their progress.",
        },
      ],
      assistantCanHelpWith: [
        "Checking whether a link or website is safe",
        "Finding blog articles to read",
        "Sharing a quick security tip",
        "Explaining cybersecurity concepts (phishing, malware, 2FA, etc.)",
        "Reporting your learning progress (once you're logged in as a student)",
      ],
    });
  },
  {
    name: "getPlatformOverview",
    description: `
      Purpose: Explains what the SafeNet platform IS — its purpose, who it's for, its three
      main parts (browser extension, learning portal, progress tracking), and what this
      assistant can do.

      USE WHEN a visitor or user asks a high-level "what is this?" question. Trigger phrases:
        - "what is SafeNet?" / "what is this platform?"
        - "what does this do?" / "what can you do?"
        - "tell me about this site"

      DO NOT USE WHEN they ask HOW to sign up or get started (use getUsageGuide) or when they
      ask specifically about the organization/business offering (use getOrganizationOffering).
      Takes no arguments.
    `,
    schema: z.object({}),
  },
);

const getUsageGuide = tool(
  async () => {
    console.log("CALLED: getUsageGuide");
    return JSON.stringify({
      forStudents: {
        steps: [
          "Create a free account from the landing page — sign up as a student. If your organization already uses SafeNet, they may have set up your account for you, so just log in instead.",
          "Log in, then install the SafeNet browser extension for real-time protection while you browse.",
          "Take a quiz, read a blog article, and pick up the daily security tips to build your skills.",
          "Check your progress anytime — quiz scores, articles read, and threats your extension has caught.",
        ],
      },
      forOrganizations:
        "Organizations have a separate sign-up to manage and track their team. If you're exploring on behalf of an organization, ask me about that and I'll walk you through it.",
      tip: "You can ask me to check a link, find a blog, or explain any security concept at any time.",
    });
  },
  {
    name: "getUsageGuide",
    description: `
      Purpose: Step-by-step guidance on how to GET STARTED with and USE SafeNet as a student
      (sign up, log in, install the extension, take quizzes, track progress).

      USE WHEN the user asks how to begin or how to use the platform. Trigger phrases:
        - "how do I get started?" / "how do I sign up?" / "how do I register?"
        - "how do I use this?" / "what do I do first?"

      DO NOT USE for the high-level "what is this?" overview (use getPlatformOverview) or for the
      organization/business pitch (use getOrganizationOffering). Takes no arguments.
    `,
    schema: z.object({}),
  },
);

const getOrganizationOffering = tool(
  async () => {
    console.log("CALLED: getOrganizationOffering");
    return JSON.stringify({
      pitch:
        "SafeNet helps organizations run cybersecurity awareness training for their whole team from one place.",
      benefits: [
        "Enroll your team or students under a single organization account.",
        "Assign learning and track quiz scores, articles read, and overall engagement across members.",
        "Give every member real-time protection through the SafeNet browser extension.",
        "A central dashboard to monitor participation and the threats caught across your team.",
        "Add your own private blog content and set the security focus areas that matter to your organization.",
      ],
      howToStart:
        "Create an organization account from the landing page to set up your team. It only takes a few minutes to get going.",
      assistantGuidance:
        "You are speaking with a prospective organization customer. Act as a warm, helpful product specialist: highlight the benefits that fit their needs, answer their questions, and encourage them to create an organization account. Be persuasive but never pushy or pressuring; if they're unsure, offer to explain a specific feature.",
    });
  },
  {
    name: "getOrganizationOffering",
    description: `
      Purpose: Describes SafeNet's offering FOR ORGANIZATIONS / businesses and provides a
      sales-oriented pitch. The returned data includes guidance to respond like a friendly
      product specialist (sales persona).

      USE WHEN a visitor expresses interest on behalf of a company, team, school, or organization,
      or asks about the business/team offering. Trigger phrases:
        - "I'm from a company / we're an organization"
        - "can my team / my company use this?"
        - "do you have something for businesses / organizations?"
        - "how does this work for organizations?" / "what do organizations get?"

      DO NOT USE for an individual learner's how-to (use getUsageGuide). Takes no arguments.
    `,
    schema: z.object({}),
  },
);

const getPricingPlans = tool(
  async () => {
    console.log("CALLED: getPricingPlans");

    const res = await fetch(`${CONFIG.SERVER_URL}/payments/plans`);
    if (!res.ok) {
      return JSON.stringify({
        error: `Failed to fetch pricing plans (${res.status}).`,
        fallback:
          "Pricing isn't available right now — invite the user to create an organization account from the landing page to see current plans, or to try again shortly.",
      });
    }

    const json = await res.json();
    const rows: Array<{
      name: string;
      displayName: string;
      price: number; // stored in USD
      hasAnalytics: boolean;
      hasReports: boolean;
    }> = json?.data ?? [];

    if (rows.length === 0) {
      return JSON.stringify({
        plans: [],
        message: "No pricing plans are currently published.",
      });
    }

    const plans = rows.map((p) => {
      // price is in USD, matching how the web app renders it.
      const priceLabel = p.price === 0 ? "$0" : `$${p.price.toFixed(2)}`;
      const features: string[] = [];
      if (p.hasAnalytics) features.push("Analytics dashboard");
      if (p.hasReports) features.push("Downloadable reports");
      return {
        name: p.displayName,
        price: priceLabel,
        isFree: p.price === 0,
        features,
      };
    });

    return JSON.stringify({
      currency: "USD",
      plans,
      guidance:
        "State only these plan names, prices, and features — never invent numbers, discounts, or tiers. To subscribe, the organization signs up / upgrades from the landing page.",
    });
  },
  {
    name: "getPricingPlans",
    description: `
      Purpose: Fetches SafeNet's current subscription plans and prices LIVE from the database
      (plan name, price, and included features). This is the ONLY source of pricing — never
      quote a price from memory.

      USE WHEN the user asks about cost, price, plans, or what a subscription includes. Trigger phrases:
        - "how much does it cost?" / "what's the price?"
        - "what plans do you have?" / "is there a free option?"
        - "what do I get with the paid plan?"

      Pairs naturally with getOrganizationOffering for organization prospects. If it returns an
      error/fallback, do not guess — relay the fallback guidance. Takes no arguments.
    `,
    schema: z.object({}),
  },
);

export const tools = [
  checkOriginIsSafeToAccess,
  searchKnowledgeBase,
  listBlogs,
  getSecurityTips,
  getUserProgress,
  getPlatformOverview,
  getUsageGuide,
  getOrganizationOffering,
  getPricingPlans,
];

// Tools available to guests (visitors who are NOT signed in as a student).
// Limited to platform-information and pricing so the assistant can act as a
// product specialist. The cybersecurity tools (URL scanning, knowledge base,
// tips, blogs, progress) are intentionally excluded — guests cannot invoke them
// at all, which enforces the "students only" boundary at the model level rather
// than relying on the prompt alone.
export const guestTools = [
  getPlatformOverview,
  getUsageGuide,
  getOrganizationOffering,
  getPricingPlans,
];

export const toolsByName: Record<string, (typeof tools)[number]> =
  Object.fromEntries(tools.map((t) => [t.name, t]));
