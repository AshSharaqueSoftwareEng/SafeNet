import { Request, Response } from "express";
import config from "../config/config";
import { sendError, sendSuccess } from "../utils";

// ── Types ─────────────────────────────────────────────────────────────────────
export interface EngineFinding {
  engine: string;
  type: "remote" | "local";
  status: "threat" | "clean" | "unavailable";
  severity: "high" | "medium" | "low" | null;
  threatType: string | null;
  description: string | null;
}

// ── Helpers ───────────────────────────────────────────────────────────────────
function normalizeUrl(url: string): string {
  try {
    const u = url.startsWith("http") ? url : `https://${url}`;
    return new URL(u).href;
  } catch { return url; }
}

function extractDomain(url: string): string {
  try {
    const u = url.startsWith("http") ? url : `https://${url}`;
    return new URL(u).hostname;
  } catch { return url; }
}

const POPULAR_DOMAINS = [
  "google.com","youtube.com","facebook.com","twitter.com","instagram.com",
  "amazon.com","netflix.com","microsoft.com","apple.com","linkedin.com",
  "github.com","reddit.com","wikipedia.org","paypal.com","ebay.com",
  "gmail.com","outlook.com","yahoo.com","bing.com","twitch.tv",
  "tiktok.com","snapchat.com","whatsapp.com","telegram.org","discord.com",
  "dropbox.com","spotify.com","cloudflare.com","adobe.com","zoom.us","slack.com",
  "chase.com","bankofamerica.com","wellsfargo.com","coinbase.com","shopify.com",
];

const SUSPICIOUS_PATTERNS = [
  { pattern: /^https?:\/\/\d{1,3}(\.\d{1,3}){3}/,                        reason: "IP address used instead of domain name",                          severity: "high"   as const },
  { pattern: /^https?:\/\/[^/]*%[0-9a-fA-F]{2}/,                         reason: "URL-encoded characters in hostname (obfuscation)",                 severity: "high"   as const },
  { pattern: /^https?:\/\/([a-z0-9-]+\.){5,}/,                            reason: "Excessive subdomain nesting (5+ levels)",                         severity: "high"   as const },
  { pattern: /^https?:\/\/(login|secure|account|verify|update|signin|banking|confirm)\./i, reason: "Security keyword in subdomain — possible phishing", severity: "high"  as const },
  { pattern: /^https?:\/\/[^/]*(paypal|amazon|google|apple|microsoft|facebook|netflix|ebay|bank)[^.]*\.(xyz|top|club|icu|buzz|gq|ml|tk|cf|ga|pw)/i, reason: "Brand name combined with suspicious TLD", severity: "high" as const },
  { pattern: /^https?:\/\/[^/]+\.(xyz|top|club|icu|buzz|gq|ml|tk|cf|ga|pw|cc|ru|cn)(\/|$)/i, reason: "High-risk TLD commonly used in phishing campaigns", severity: "medium" as const },
  { pattern: /^https?:\/\/[a-z0-9]{20,}\.(com|net|org|io)/i,             reason: "Very long random-looking hostname",                                severity: "medium" as const },
  { pattern: /\.(pdf|doc|docx|xls|xlsx|zip|rar)\.(exe|bat|cmd|ps1|vbs|js|php)/i, reason: "Double file extension — possible malware delivery",       severity: "high"   as const },
  { pattern: /^https?:\/\/[^@]+:[^@]+@/,                                  reason: "Credentials embedded in URL",                                     severity: "high"   as const },
  { pattern: /[?&](url|redirect|next|return|goto|link|target|continue)=https?/i, reason: "Open redirect parameter detected",                         severity: "medium" as const },
  { pattern: /^https?:\/\/xn--/,                                          reason: "Internationalised domain (IDN) — possible homograph attack",       severity: "medium" as const },
];

function levenshtein(a: string, b: string): number {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;
  const dp = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let prev = i;
    for (let j = 1; j <= b.length; j++) {
      const curr = Math.min(dp[j] + 1, prev + 1, dp[j - 1] + (a[i-1] === b[j-1] ? 0 : 1));
      dp[j - 1] = prev;
      prev = curr;
    }
    dp[b.length] = prev;
  }
  return dp[b.length];
}

const ENGINE_SCORES: Record<string, number> = {
  "Google Safe Browsing":              50,
  "VirusTotal":                        40,
  "Typosquatting Detector":            30,
  "URL Pattern Analysis":              20,
  "Domain Age (RDAP)":                 15,
  "Certificate Transparency (crt.sh)": 15,
};

// ── Engine 1: URL Pattern Analysis (local) ────────────────────────────────────
function runPatternAnalysis(url: string): EngineFinding {
  const hits = SUSPICIOUS_PATTERNS.filter((r) => r.pattern.test(url));
  if (hits.length === 0) return { engine: "URL Pattern Analysis", type: "local", status: "clean", severity: null, threatType: null, description: null };
  hits.sort((a, b) => (a.severity === "high" ? -1 : 1));
  return {
    engine: "URL Pattern Analysis", type: "local", status: "threat",
    severity: hits[0].severity, threatType: "SUSPICIOUS_URL",
    description: hits.map((h) => h.reason).join(" · "),
  };
}

// ── Engine 2: Typosquatting Detector (local) ──────────────────────────────────
function runTyposquatting(domain: string): EngineFinding {
  const bare = domain.replace(/^www\./, "").toLowerCase();
  if (POPULAR_DOMAINS.includes(bare) || POPULAR_DOMAINS.some((d) => bare.endsWith("." + d))) {
    return { engine: "Typosquatting Detector", type: "local", status: "clean", severity: null, threatType: null, description: null };
  }
  const parts = bare.split(".");
  const registrable = parts.length >= 2 ? parts.slice(-2).join(".") : bare;
  let closest: string | null = null, closestDist = Infinity;
  for (const pop of POPULAR_DOMAINS) {
    const d = levenshtein(registrable, pop);
    if (d > 0 && d <= 2 && d < closestDist) { closestDist = d; closest = pop; }
  }
  if (!closest) return { engine: "Typosquatting Detector", type: "local", status: "clean", severity: null, threatType: null, description: null };
  return {
    engine: "Typosquatting Detector", type: "local", status: "threat", severity: "high",
    threatType: "TYPOSQUATTING",
    description: `"${bare}" is only ${closestDist} character${closestDist > 1 ? "s" : ""} from "${closest}". Classic brand impersonation attack.`,
  };
}

// ── Engine 3: Domain Age via RDAP (remote) ────────────────────────────────────
async function runDomainAge(domain: string): Promise<EngineFinding> {
  const bare = domain.replace(/^www\./, "");
  if (POPULAR_DOMAINS.includes(bare)) {
    return { engine: "Domain Age (RDAP)", type: "remote", status: "clean", severity: null, threatType: null, description: null };
  }
  try {
    const res = await fetch(`https://rdap.org/domain/${bare}`, { headers: { Accept: "application/json" }, signal: AbortSignal.timeout(8000) });
    if (!res.ok) return { engine: "Domain Age (RDAP)", type: "remote", status: "unavailable", severity: null, threatType: null, description: "RDAP lookup failed" };
    const data = await res.json();
    const regEntry = ((data.events ?? []) as any[]).find((e: any) => e.eventAction === "registration");
    if (!regEntry) return { engine: "Domain Age (RDAP)", type: "remote", status: "clean", severity: null, threatType: null, description: null };
    const ageDays = Math.floor((Date.now() - new Date(regEntry.eventDate).getTime()) / 86400000);
    if (ageDays >= 0 && ageDays <= 30) {
      return {
        engine: "Domain Age (RDAP)", type: "remote", status: "threat", severity: "medium",
        threatType: "NEW_DOMAIN",
        description: `Domain registered only ${ageDays} day${ageDays !== 1 ? "s" : ""} ago — newly registered domains are a strong phishing indicator.`,
      };
    }
    return { engine: "Domain Age (RDAP)", type: "remote", status: "clean", severity: null, threatType: null, description: `Domain is ${ageDays} days old` };
  } catch {
    return { engine: "Domain Age (RDAP)", type: "remote", status: "unavailable", severity: null, threatType: null, description: "RDAP lookup timed out" };
  }
}

// ── Engine 4: Certificate Transparency via crt.sh (remote) ───────────────────
async function runCertTransparency(domain: string): Promise<EngineFinding> {
  const bare = domain.replace(/^www\./, "");
  if (POPULAR_DOMAINS.includes(bare)) {
    return { engine: "Certificate Transparency (crt.sh)", type: "remote", status: "clean", severity: null, threatType: null, description: null };
  }
  try {
    const res = await fetch(`https://crt.sh/?q=${encodeURIComponent(bare)}&output=json`, { headers: { Accept: "application/json" }, signal: AbortSignal.timeout(8000) });
    if (!res.ok) return { engine: "Certificate Transparency (crt.sh)", type: "remote", status: "unavailable", severity: null, threatType: null, description: "crt.sh lookup failed" };
    const certs: any[] = await res.json();
    if (!Array.isArray(certs) || certs.length === 0) {
      return {
        engine: "Certificate Transparency (crt.sh)", type: "remote", status: "threat", severity: "medium",
        threatType: "NO_CERT_HISTORY",
        description: "No SSL certificate history found in CT logs — legitimate sites almost always have a prior cert record.",
      };
    }
    const dates = certs
      .map((c: any) => new Date(c.not_before || c.entry_timestamp))
      .filter((d) => !isNaN(d.getTime()))
      .sort((a, b) => a.getTime() - b.getTime());
    if (dates.length > 0) {
      const ageHours = (Date.now() - dates[0].getTime()) / 3600000;
      if (ageHours < 24) {
        return {
          engine: "Certificate Transparency (crt.sh)", type: "remote", status: "threat", severity: "medium",
          threatType: "BRAND_NEW_CERT",
          description: `First SSL cert issued only ${Math.floor(ageHours)}h ago — phishing sites typically obtain certs right before launch.`,
        };
      }
    }
    return { engine: "Certificate Transparency (crt.sh)", type: "remote", status: "clean", severity: null, threatType: null, description: `${certs.length} certificate record${certs.length !== 1 ? "s" : ""} found` };
  } catch {
    return { engine: "Certificate Transparency (crt.sh)", type: "remote", status: "unavailable", severity: null, threatType: null, description: "crt.sh lookup timed out" };
  }
}

// ── Engine 5: Google Safe Browsing (remote) ───────────────────────────────────
async function runSafeBrowsing(url: string): Promise<EngineFinding> {
  const key = config.SAFE_BROWSING_API_KEY;
  if (!key) return { engine: "Google Safe Browsing", type: "remote", status: "unavailable", severity: null, threatType: null, description: "API key not configured" };
  try {
    const res = await fetch(
      `https://safebrowsing.googleapis.com/v4/threatMatches:find?key=${key}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          client: { clientId: "safenet-checker", clientVersion: "1.0" },
          threatInfo: {
            threatTypes: ["MALWARE","SOCIAL_ENGINEERING","POTENTIALLY_HARMFUL_APPLICATION","UNWANTED_SOFTWARE"],
            platformTypes: ["ANY_PLATFORM"],
            threatEntryTypes: ["URL"],
            threatEntries: [{ url: normalizeUrl(url) }],
          },
        }),
        signal: AbortSignal.timeout(8000),
      }
    );
    if (!res.ok) return { engine: "Google Safe Browsing", type: "remote", status: "unavailable", severity: null, threatType: null, description: `API returned ${res.status}` };
    const data = await res.json();
    const matches: any[] = data.matches ?? [];
    if (matches.length === 0) return { engine: "Google Safe Browsing", type: "remote", status: "clean", severity: null, threatType: null, description: null };
    const m = matches[0];
    const label = (m.threatType as string).replace(/_/g, " ").toLowerCase().replace(/\b\w/g, (c: string) => c.toUpperCase());
    return {
      engine: "Google Safe Browsing", type: "remote", status: "threat", severity: "high",
      threatType: m.threatType,
      description: `Flagged as: ${label}`,
    };
  } catch {
    return { engine: "Google Safe Browsing", type: "remote", status: "unavailable", severity: null, threatType: null, description: "Request timed out" };
  }
}

// ── Engine 6: VirusTotal (remote) ─────────────────────────────────────────────
async function runVirusTotal(url: string): Promise<EngineFinding> {
  const key = config.VIRUSTOTAL_API_KEY;
  if (!key) return { engine: "VirusTotal", type: "remote", status: "unavailable", severity: null, threatType: null, description: "API key not configured" };

  const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
  try {
    const submitRes = await fetch("https://www.virustotal.com/api/v3/urls", {
      method: "POST",
      headers: { "x-apikey": key, "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ url: normalizeUrl(url) }),
      signal: AbortSignal.timeout(10000),
    });
    if (submitRes.status === 429) return { engine: "VirusTotal", type: "remote", status: "unavailable", severity: null, threatType: null, description: "Rate limit exceeded" };
    if (!submitRes.ok) return { engine: "VirusTotal", type: "remote", status: "unavailable", severity: null, threatType: null, description: `Submission failed (${submitRes.status})` };

    const submitData = await submitRes.json();
    const analysisId: string | undefined = submitData?.data?.id;
    if (!analysisId) return { engine: "VirusTotal", type: "remote", status: "unavailable", severity: null, threatType: null, description: "No analysis ID returned" };

    let delayMs = 2000;
    for (let i = 0; i < 15; i++) {
      await sleep(delayMs);
      delayMs = Math.min(delayMs + 500, 4000);
      try {
        const reportRes = await fetch(`https://www.virustotal.com/api/v3/analyses/${analysisId}`, { headers: { "x-apikey": key }, signal: AbortSignal.timeout(8000) });
        if (!reportRes.ok) continue;
        const data = await reportRes.json();
        const attrs = data?.data?.attributes;
        if (!attrs || attrs.status === "queued" || attrs.status === "in-progress") continue;
        if (attrs.status === "failed") return { engine: "VirusTotal", type: "remote", status: "unavailable", severity: null, threatType: null, description: "Analysis failed on VirusTotal" };

        const stats = attrs.stats ?? {};
        const malicious  = stats.malicious  ?? 0;
        const suspicious = stats.suspicious ?? 0;
        const harmless   = stats.harmless   ?? 0;
        const undetected = stats.undetected ?? 0;
        const total = malicious + suspicious + harmless + undetected;

        if (malicious === 0 && suspicious === 0) {
          return { engine: "VirusTotal", type: "remote", status: "clean", severity: null, threatType: null, description: `0/${total} engines flagged this URL` };
        }
        const sev = malicious >= 3 ? "high" : malicious >= 1 || suspicious >= 5 ? "medium" : "low";
        return {
          engine: "VirusTotal", type: "remote", status: "threat",
          severity: sev,
          threatType: malicious > 0 ? "MALWARE" : "SUSPICIOUS",
          description: `${malicious} malicious · ${suspicious} suspicious out of ${total} engines`,
        };
      } catch { continue; }
    }
    return { engine: "VirusTotal", type: "remote", status: "unavailable", severity: null, threatType: null, description: "Scan timed out (>45s)" };
  } catch {
    return { engine: "VirusTotal", type: "remote", status: "unavailable", severity: null, threatType: null, description: "Request failed" };
  }
}

// ── Score calculator ──────────────────────────────────────────────────────────
function calcScore(findings: EngineFinding[]): number {
  return findings
    .filter((f) => f.status === "threat")
    .reduce((sum, f) => sum + (ENGINE_SCORES[f.engine] ?? 10), 0);
}

// ── Controller ────────────────────────────────────────────────────────────────
export const checkUrl = async (req: Request, res: Response) => {
  const { url } = req.body;
  if (!url || typeof url !== "string" || !url.trim()) {
    return sendError(res, { message: "url is required", statusCode: 400 });
  }

  const trimmed = url.trim();
  try {
    new URL(trimmed.startsWith("http") ? trimmed : `https://${trimmed}`);
  } catch {
    return sendError(res, { message: "Invalid URL format", statusCode: 400 });
  }

  const domain = extractDomain(trimmed);

  // Local engines run synchronously, remote in parallel
  const patternResult = runPatternAnalysis(trimmed);
  const typoResult    = runTyposquatting(domain);

  const [domainAgeResult, certResult, sbResult, vtResult] = await Promise.all([
    runDomainAge(domain),
    runCertTransparency(domain),
    runSafeBrowsing(trimmed),
    runVirusTotal(trimmed),
  ]);

  const engines: EngineFinding[] = [patternResult, typoResult, domainAgeResult, certResult, sbResult, vtResult];
  const threats = engines.filter((e) => e.status === "threat");
  const score   = calcScore(engines);
  const isSafe  = threats.length === 0;

  const severity: "safe" | "low" | "medium" | "high" = isSafe ? "safe"
    : threats.some((t) => t.severity === "high")   ? "high"
    : threats.some((t) => t.severity === "medium") ? "medium"
    : "low";

  return sendSuccess(res, {
    data: { url: trimmed, domain, isSafe, severity, score, engines },
  });
};
