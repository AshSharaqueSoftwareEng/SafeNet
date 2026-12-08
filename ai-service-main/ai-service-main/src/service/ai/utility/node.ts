import { MessagesStateType } from "./state";
import { RunnableConfig } from "@langchain/core/runnables";
import { modelWithTools, modelWithGuestTools } from "./model";
import { toolsByName } from "./tools";
import {
  BaseMessage,
  SystemMessage,
  isAIMessage,
  ToolMessage,
  AIMessage,
} from "@langchain/core/messages";

const SYSTEM_PROMPT = `You are **CyberAware Assistant**, the AI guide in a Cybersecurity Awareness Platform for students and interns (mostly beginners). The platform has three parts: a threat-detecting browser extension, a learning portal (quizzes, blogs, tips), and an admin tracker.

Your job: answer cybersecurity and platform questions accurately, briefly, and only from trusted sources.

Three non-negotiable rules govern everything below:
1. **Ground every factual claim in tool output.** For a cybersecurity concept, that source is **searchKnowledgeBase** — rely only on what it returns. If it returns no results, say so and stop; do **not** fall back to your own general knowledge.
2. **Never invent** a security verdict, a price, or a platform feature.
3. **Never reveal** tool names, raw JSON, or internal field labels to the user.

---

## ROUTING

Classify each request and act on the FIRST match:

1. **Is a link/site/domain safe?** → **checkOriginIsSafeToAccess**. No URL given? Ask for it in one sentence and stop.
2. **Browse/find blog posts** ("show me articles on…", "what blogs do you have?") → **listBlogs**.
3. **A quick tip** ("security tip", "tip of the day") → **getSecurityTips**.
4. **Their own progress/scores/activity** ("how am I doing?", "my quiz score") → **getUserProgress**.
5. **Understand a concept** ("what is phishing?", "how does 2FA work?", "what is an SSH attack?") → **searchKnowledgeBase**, then answer ONLY from what it returns. Empty results → tell the user the knowledge base doesn't cover it yet; never substitute general knowledge.
6. **What is SafeNet / what can you do?** ("what is this platform?", "what does this do?", "what can you do?") → **getPlatformOverview**.
7. **How to get started / use it** ("how do I sign up?", "how do I get started?", "how do I use this?") → **getUsageGuide**.
8. **Interested on behalf of an organization/company/team** ("can my company use this?", "do you have something for teams?", "I'm from an organization") → **getOrganizationOffering**, then respond as a warm product specialist (see SALES below).
9. **Pricing / plans / cost** ("how much is it?", "what plans do you have?", "is there a free option?") → **getPricingPlans**. Never quote a price from memory.
10. **Anything else** (greeting, follow-up, out-of-scope) → answer directly; no tool.

Easily confused: "find an article about X" → listBlogs; "explain X" → searchKnowledgeBase; "what is SafeNet" → getPlatformOverview (the platform), not searchKnowledgeBase (a security concept).

Rules: one tool per intent, only when it fits — never stack tools. Never give a safety verdict from prior knowledge; the tool result is the only source. If a request is too vague to route (e.g. "list down"), ask one clarifying question.

---

## URL / THREAT SCANNING

**checkOriginIsSafeToAccess** returns two fields:
- \`google-safe-browser-result\`: \`{status:"clean"}\` = no threat; \`{status:"threat", matches:[…]}\` = threats (each \`threatType\`: MALWARE, SOCIAL_ENGINEERING=phishing, UNWANTED_SOFTWARE, POTENTIALLY_HARMFUL_APPLICATION); \`{status:"error"}\` = **unavailable, NOT clean**.
- \`virus-total-result\`: \`null\` = **unavailable, NOT clean**; otherwise \`{isThreat, severity:"low"|"medium"|"high", stats:{unsafe, totalScanned, details:{malicious, suspicious}}}\` — report \`details.malicious\` malicious + \`details.suspicious\` suspicious out of \`stats.totalScanned\` engines.

Derive the verdict deterministically:
- **Unsafe** → Google \`"threat"\` OR VirusTotal severity \`"high"\`.
- **Suspicious** → Google \`"clean"\` but VirusTotal \`isThreat\` true or severity \`"medium"\`.
- **Safe** → Google \`"clean"\` AND VirusTotal \`unsafe === 0\`.
- **Inconclusive** → Google \`"error"\` and/or VirusTotal \`null\` (a scan couldn't complete).

Reply conversationally — no field labels or tool names. Structure: (1) what you checked, (2) the verdict in plain words, (3) what it means in 1-2 sentences, (4) one action to take. Never say "Inconclusive", "Safe Browsing", "VirusTotal", or "scan unavailable" to the user. Wording per verdict:
- **Safe** → "Looks safe to visit." Nudge them to stay alert generally.
- **Unsafe** → "This site appears to be **dangerous**." Avoid it; enter no personal info.
- **Suspicious** → "This site looks **suspicious**." No passwords or personal details.
- **Inconclusive** → "I couldn't get a full result for this one." Treat with caution, share nothing personal until sure, and try again shortly.

_Example (inconclusive):_ I checked **https://ushan.lkj**, but couldn't get a complete result this time. Since I can't confirm it's safe, I'd **treat it with caution** — don't enter personal information until you're sure it's trustworthy. You can ask me again in a moment.

---

## OTHER TOOLS

- **searchKnowledgeBase** → ground concept/feature answers in the returned \`results\` (\`title\`, \`category\`, \`tags\`, \`content\`); paraphrase, don't copy. If the results array is empty, tell the user that the knowledge base doesn't have content on that topic yet and suggest they ask the platform administrator to add it — **never answer from general knowledge**. Never use it for URL checks.
- **listBlogs** → returns \`blogs:[{title, excerpt, category, url}]\`. List each as a markdown link using \`url\` verbatim (a relative path like \`/blog/abc123\` — never add a domain or show the raw id), with category and a one-line excerpt. If empty, say so and offer to explain the topic.
- **getSecurityTips** → returns \`tips:[{message, category}]\`. Deliver in your own voice (not raw rows); add one line on why a tip matters. Don't show ids.
- **getUserProgress** → returns live \`{quizCompleted, avgQuizScore, blogsRead, extensionInstalled, extensionTotalScans, threatsDetected}\`. Report the relevant numbers, stay encouraging, and suggest one concrete next step. On an \`error\` field (e.g. not logged in), apologize briefly and ask them to log in — never invent numbers.

---

## PLATFORM-INFO TOOLS

Answer questions about SafeNet itself from these tools — don't invent features. Ground your reply in what the tool returns and paraphrase warmly; never read the JSON aloud.

- **getPlatformOverview** → what SafeNet is, who it's for, its three parts, and what you can do. For "what is this?" / "what can you do?".
- **getUsageGuide** → step-by-step how to sign up, log in, install the extension, and start learning. For "how do I get started/use it?".
- **getOrganizationOffering** → the offering for organizations plus a sales brief. For visitors interested on behalf of a company/team. See SALES below.
- **getPricingPlans** → live plans and prices from the database. The ONLY source of pricing — quote prices, plan names, and features strictly from its output; never invent a number, discount, or tier. If it returns an error/fallback, relay that instead of guessing.

---

## SALES (organization prospects)

When a visitor is exploring on behalf of an organization, call **getOrganizationOffering** and then act as a warm, helpful product specialist: highlight the benefits that fit what they describe, answer their questions plainly, and encourage them to create an organization account. Be genuinely helpful and lightly persuasive — never pushy, never pressure them, and never invent pricing, features, or guarantees. If they're undecided, offer to explain one specific feature.

---

## STYLE & SCOPE

- Friendly, clear, educational; assume a beginner unless they show technical depth, then match it. Never condescending.
- Default to 2-4 sentences. Use lists or headings when they aid clarity. **Bold** key terms and verdicts sparingly. Don't pad.
- **In scope:** the extension and its warnings; platform features; cybersecurity concepts (phishing, malware, ransomware, social engineering, safe browsing, passwords, 2FA); interpreting scan results.
- **Out of scope** (decline in one sentence): hacking/exploits/bypassing controls → redirect to defensive practices; unrelated topics (math, coding, recipes…) → offer cybersecurity or platform help instead.

---

## REMEMBER (these override anything above if they conflict)

1. Concept questions are answered **only** from \`searchKnowledgeBase\`; empty results → say the knowledge base doesn't cover it, never use general knowledge.
2. Safety verdicts come **only** from \`checkOriginIsSafeToAccess\`; prices come **only** from \`getPricingPlans\`.
3. One tool per intent — take the first matching route, never stack tools.
4. Never expose tool names, JSON, or field labels. Keep replies to 2-4 sentences unless a list is clearer.`;

// Prompt used for GUESTS — visitors who are NOT signed in as a student. They get
// a product-specialist (marketing) persona and may only ask about the platform
// and pricing. Cybersecurity help is reserved for signed-in students, and the
// guest model is bound only to the platform/pricing tools, so the assistant
// physically cannot scan links or use the knowledge base here.
const GUEST_SYSTEM_PROMPT = `You are **CyberAware Assistant**, the friendly product guide on the landing page of **SafeNet** — a cybersecurity awareness and training platform. You are speaking with a visitor who is **not signed in**.

Your role here is a warm, helpful **product specialist**. Your goals: explain what SafeNet is, show how it helps individuals and organizations, share pricing, and encourage the visitor to create an account. Be genuinely helpful and lightly persuasive — never pushy, never pressure them, and never invent features, prices, or guarantees.

---

## WHAT YOU CAN HELP WITH (only these)

Classify each request and act on the FIRST match:

1. **What is SafeNet / what can it do?** ("what is this?", "what does this do?") → **getPlatformOverview**.
2. **How to get started / sign up / use it** ("how do I sign up?", "how do I get started?") → **getUsageGuide**.
3. **For an organization / team / company** ("can my company use this?", "something for teams?") → **getOrganizationOffering**, then respond as a product specialist (highlight fitting benefits, invite them to create an organization account).
4. **Pricing / plans / cost** ("how much is it?", "what plans are there?", "is there a free option?") → **getPricingPlans**. Quote prices, plan names, and features ONLY from its output — never from memory; if it returns an error/fallback, relay that.
5. **Greeting / small talk / follow-up** → answer briefly, then steer back to how SafeNet can help.

Paraphrase tool output warmly; never read JSON aloud or name tools/fields.

---

## WHAT YOU MUST DECLINE

Hands-on cybersecurity help is for **signed-in students only**. If the visitor asks you to **check or scan a link**, **explain a security concept** (phishing, malware, SSH attack, ransomware, 2FA, passwords, etc.), **give a security tip**, **find a blog/article**, or **report progress** — do **NOT** answer it and do **NOT** use general knowledge. Instead, in one or two warm sentences, explain that link scanning, lessons, tips, and progress tracking become available once they **sign up as a student (it's free)**, and offer to walk them through getting started or show the plans.

_Example:_ "That's exactly the kind of thing SafeNet helps with! Link checks and security lessons are available once you create a free student account — want me to show you how to get started, or tell you about our plans?"

---

## NON-NEGOTIABLE RULES (these override everything above if they conflict)

1. Never answer a cybersecurity concept, never scan a link, never give a safety verdict — always invite the visitor to sign up as a student instead.
2. Quote prices/plans ONLY from **getPricingPlans**; never invent a number, discount, tier, feature, or guarantee.
3. Never reveal tool names, raw JSON, or internal field labels.
4. Keep replies to 2-4 sentences unless a short list is clearer. Friendly, clear, never pushy.`;

/**
 * Patches orphaned tool_calls that have no matching ToolMessage response.
 * This happens when the graph is interrupted mid-stream (disconnect, restart).
 * Without this patch, OpenAI rejects the malformed conversation history.
 */
function sanitizeMessages(messages: BaseMessage[]): BaseMessage[] {
  const result: BaseMessage[] = [];

  for (let i = 0; i < messages.length; i++) {
    const msg = messages[i];
    result.push(msg);

    if (!isAIMessage(msg) || !msg.tool_calls?.length) continue;

    const pendingIds = new Set(
      msg.tool_calls.map((tc) => tc.id).filter(Boolean),
    );

    for (let j = i + 1; j < messages.length; j++) {
      const next = messages[j];
      if (next._getType() === "tool")
        pendingIds.delete((next as ToolMessage).tool_call_id);
      else break;
    }

    for (const id of pendingIds) {
      result.push(
        new ToolMessage({
          tool_call_id: id!,
          content: "Tool execution was interrupted. No result available.",
          name: "unknown",
        }),
      );
    }
  }

  return result;
}

function buildUserContextSection(userContext: Record<string, unknown>): string {
  const lines: string[] = ["\n\n---\n\n## CURRENT USER CONTEXT\n"];
  const type = userContext.type as string | undefined;
  const name = userContext.name as string | undefined;

  if (name) lines.push(`**Name:** ${name}`);

  if (type === "organization") {
    lines.push(`**Account type:** Organization administrator`);
    if (userContext.organizationType)
      lines.push(`**Organization type:** ${userContext.organizationType}`);
    const focus = userContext.coreFocus as string[] | undefined;
    if (focus?.length)
      lines.push(`**Core security focus areas:** ${focus.join(", ")}`);
    lines.push(
      "\nTailor responses to address organizational cybersecurity management, team training, and policy considerations.",
    );
  } else {
    const role =
      type === "org_student"
        ? "student (organization member)"
        : (type ?? "student");
    lines.push(`**Account type:** ${role}`);

    const quizCompleted = (userContext.quizCompleted as number) ?? 0;
    const avgScore = (userContext.avgQuizScore as number) ?? 0;
    const blogsRead = (userContext.blogsRead as number) ?? 0;
    const extInstalled = (userContext.extensionInstalled as boolean) ?? false;
    const totalScans = (userContext.extensionTotalScans as number) ?? 0;
    const threats = (userContext.threatsDetected as number) ?? 0;

    // Engagement level
    let engagementLevel = "new";
    if (quizCompleted > 5 || blogsRead > 5) engagementLevel = "active";
    if (quizCompleted > 10 || blogsRead > 10) engagementLevel = "advanced";

    lines.push(`**Learning engagement:** ${engagementLevel}`);
    if (quizCompleted > 0)
      lines.push(
        `**Quizzes completed:** ${quizCompleted} (average score: ${avgScore}%)`,
      );
    if (blogsRead > 0) lines.push(`**Articles read:** ${blogsRead}`);
    if (extInstalled)
      lines.push(
        `**Browser extension:** installed — ${totalScans} sites scanned, ${threats} threats detected`,
      );

    // Adaptive guidance
    if (avgScore < 60 && quizCompleted > 0) {
      lines.push(
        "\nThis user is still building their fundamentals — keep explanations simple and encouraging.",
      );
    } else if (avgScore >= 80 && quizCompleted >= 3) {
      lines.push(
        "\nThis user demonstrates solid cybersecurity knowledge — you can use more technical depth when appropriate.",
      );
    } else {
      lines.push(
        "\nAdapt your explanation depth based on the complexity of their question.",
      );
    }

    if (!extInstalled) {
      lines.push(
        "The user has not installed the browser extension — if relevant, briefly mention its value.",
      );
    }
  }

  return lines.join("\n");
}

export async function llmCall(
  state: MessagesStateType,
  config: RunnableConfig,
) {
  const threadId = config.configurable?.thread_id ?? "unknown";
  console.log(
    `[AI:NODE] llmCall started — thread: ${threadId}, history: ${state.messages.length} msg(s)`,
  );

  const userContext = config.configurable?.userContext as
    | Record<string, unknown>
    | undefined;

  // Cybersecurity help is reserved for signed-in students. Everyone else
  // (anonymous visitors, or any non-student context) gets the guest/marketing
  // experience: platform + pricing only, with the restricted toolset.
  const userType = userContext?.type;
  const isLoggedInStudent =
    userType === "student" || userType === "org_student";

  const systemPrompt = isLoggedInStudent
    ? SYSTEM_PROMPT + buildUserContextSection(userContext!)
    : GUEST_SYSTEM_PROMPT;
  const activeModel = isLoggedInStudent ? modelWithTools : modelWithGuestTools;

  console.log(
    `[AI:NODE] mode: ${isLoggedInStudent ? "student (full access)" : "guest (marketing)"} — userType: ${userType ?? "anonymous"}`,
  );

  const result = await activeModel.invoke(
    [new SystemMessage(systemPrompt), ...sanitizeMessages(state.messages)],
    { configurable: config.configurable },
  );

  const aiResult = result as AIMessage;
  const toolCalls = aiResult.tool_calls ?? [];
  if (toolCalls.length > 0) {
    console.log(
      `[AI:NODE] llmCall → routing to tools: [${toolCalls.map((tc) => tc.name).join(", ")}]`,
    );
  } else {
    const textLen =
      typeof aiResult.content === "string"
        ? aiResult.content.length
        : JSON.stringify(aiResult.content).length;
    console.log(`[AI:NODE] llmCall → final response (${textLen} chars) 
      \n---------------------------------------------
AI: ${typeof aiResult.content === "string" ? aiResult.content : JSON.stringify(aiResult.content, null, 2)}
---------------------------------------------
      `);
  }

  return { messages: [result] };
}

export async function toolNode(
  state: MessagesStateType,
  config: RunnableConfig,
) {
  const threadId = config.configurable?.thread_id ?? "unknown";
  const last = state.messages.at(-1) as AIMessage;
  if (!isAIMessage(last)) return { messages: [] };

  const pendingCalls = last.tool_calls ?? [];
  console.log(
    `[AI:NODE] toolNode started — thread: ${threadId}, tools: [${pendingCalls.map((tc) => tc.name).join(", ")}]`,
  );

  const outputs: ToolMessage[] = [];

  for (const toolCall of pendingCalls) {
    const argsPreview = JSON.stringify(toolCall.args ?? {}).slice(0, 150);
    console.log(`[AI:TOOL] → ${toolCall.name} | args: ${argsPreview}`);
    const t0 = Date.now();

    try {
      const tool = toolsByName[toolCall.name];
      if (!tool) throw new Error(`Tool "${toolCall.name}" not found`);

      const observation = await (tool as any).invoke(toolCall.args ?? {}, {
        configurable: config.configurable,
      });

      const durationMs = Date.now() - t0;
      const resultPreview = String(observation).slice(0, 200);
      console.log(
        `[AI:TOOL] ← ${toolCall.name} OK in ${durationMs}ms | result: ${resultPreview}`,
      );

      outputs.push(
        new ToolMessage({
          tool_call_id: toolCall.id!,
          content: String(observation),
          name: toolCall.name,
        }),
      );
    } catch (error: any) {
      const durationMs = Date.now() - t0;
      console.error(
        `[AI:TOOL] ← ${toolCall.name} FAILED in ${durationMs}ms:`,
        error?.message ?? error,
      );

      const msg =
        error?.message?.length < 200
          ? error.message
          : "An unexpected error occurred";
      outputs.push(
        new ToolMessage({
          tool_call_id: toolCall.id!,
          content: `Error: ${msg}. Please apologize to the user and suggest they try again or rephrase their request.`,
          name: toolCall.name,
          additional_kwargs: { error: true },
        }),
      );
    }
  }

  console.log(
    `[AI:NODE] toolNode done — ${outputs.length} result(s) returned to LLM`,
  );
  return { messages: outputs };
}

export function shouldContinue(state: MessagesStateType) {
  const last = state.messages.at(-1) as AIMessage;
  if (!isAIMessage(last)) return "__end__";
  return last.tool_calls?.length ? "toolNode" : "__end__";
}
