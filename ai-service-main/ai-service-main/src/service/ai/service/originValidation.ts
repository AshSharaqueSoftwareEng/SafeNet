import { CONFIG } from "../../../config/config";

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

function normalizeUrl(url: string) {
  try {
    const withProtocol = url.startsWith("http") ? url : `https://${url}`;
    const u = new URL(withProtocol);
    return u.origin + u.pathname;
  } catch {
    return url;
  }
}

export type SafeBrowsingResult =
  | { status: "clean" }
  | { status: "threat"; matches: any[] }
  | { status: "error"; reason: string };

export const checkSafeBrowsing = async (
  origin: string,
): Promise<SafeBrowsingResult> => {
  console.log(`[AI:SCAN] Google Safe Browsing — checking: ${origin}`);
  try {
    const res = await fetch(
      `https://safebrowsing.googleapis.com/v4/threatMatches:find?key=${CONFIG.SAFE_BROWSING_API_KEY}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          client: { clientId: "cyberguard-pro", clientVersion: "4.0" },
          threatInfo: {
            threatTypes: [
              "MALWARE",
              "SOCIAL_ENGINEERING",
              "POTENTIALLY_HARMFUL_APPLICATION",
              "UNWANTED_SOFTWARE",
            ],
            platformTypes: ["ANY_PLATFORM"],
            threatEntryTypes: ["URL"],
            threatEntries: [{ url: normalizeUrl(origin) }],
          },
        }),
      },
    );
    if (!res.ok) {
      console.warn(`[AI:SCAN] Safe Browsing HTTP error: ${res.status}`);
      return { status: "error", reason: `HTTP ${res.status}` };
    }
    const data = await res.json();
    if (data.matches && data.matches.length > 0) {
      const threatTypes = data.matches.map((m: any) => m.threatType).join(", ");
      console.log(`[AI:SCAN] Safe Browsing result: THREAT — types: [${threatTypes}]`);
      return { status: "threat", matches: data.matches };
    }
    console.log(`[AI:SCAN] Safe Browsing result: CLEAN`);
    return { status: "clean" };
  } catch (error) {
    console.error("[AI:SCAN] Safe Browsing error:", error);
    return { status: "error", reason: error instanceof Error ? error.message : String(error) };
  }
};

export interface VirusTotalScanResult {
  isThreat: boolean;
  severity: "low" | "medium" | "high";
  stats: {
    unsafe: number; // malicious + suspicious
    safe: number; // harmless
    unrated: number; // undetected
    totalScanned: number;
    details: {
      malicious: number;
      suspicious: number;
    };
  };
}

export const checkVirusTotalAPI = async (
  url: string,
): Promise<VirusTotalScanResult | null> => {
  console.log(`[AI:SCAN] VirusTotal — checking: ${url}`);
  const API_KEY = CONFIG.VIRUSTOTAL_API_KEY;

  if (!API_KEY) {
    console.error("[AI:SCAN] VirusTotal API key is missing.");
    return null;
  }

  try {
    const normalizedUrl = normalizeUrl(url);

    const submitRes = await fetch("https://www.virustotal.com/api/v3/urls", {
      method: "POST",
      headers: {
        "x-apikey": API_KEY,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({ url: normalizedUrl }),
    });

    if (submitRes.status === 429) {
      console.warn("[AI:SCAN] VirusTotal rate limit exceeded.");
      return null;
    }

    if (!submitRes.ok) {
      console.warn(`[AI:SCAN] VirusTotal URL submit failed: ${submitRes.status}`);
      return null;
    }

    const submitData = await submitRes.json();
    const analysisId = submitData?.data?.id;

    if (!analysisId) {
      console.warn("[AI:SCAN] VirusTotal — no analysis ID returned.");
      return null;
    }

    console.log(`[AI:SCAN] VirusTotal — analysis queued, id: ${analysisId}`);

    const maxAttempts = 15; // Gives VT up to ~45-50 seconds to finish
    let delayMs = 2000; // Start with a 2-second delay

    for (let i = 0; i < maxAttempts; i++) {
      await sleep(delayMs);

      delayMs = Math.min(delayMs + 500, 4000);

      const reportRes = await fetch(
        `https://www.virustotal.com/api/v3/analyses/${analysisId}`,
        {
          headers: { "x-apikey": API_KEY },
        },
      );

      if (!reportRes.ok) continue;

      const data = await reportRes.json();
      const attributes = data?.data?.attributes;

      if (!attributes) continue;

      const status = attributes.status;
      console.log(`[AI:SCAN] VirusTotal poll #${i + 1} — status: ${status}`);

      if (status === "queued" || status === "in-progress") continue;

      if (status === "failed") {
        console.warn("[AI:SCAN] VirusTotal analysis failed internally.");
        return null;
      }

      const stats = attributes.stats;
      if (!stats) return null;

      const malicious = stats.malicious || 0;
      const suspicious = stats.suspicious || 0;
      const harmless = stats.harmless || 0;
      const undetected = stats.undetected || 0;

      const total = malicious + suspicious + harmless + undetected;
      const unsafeCount = malicious + suspicious;

      let severity: "low" | "medium" | "high" = "low";
      if (malicious >= 3) {
        severity = "high";
      } else if (malicious >= 1 || suspicious >= 5) {
        severity = "medium";
      }

      console.log(`[AI:SCAN] VirusTotal result: isThreat=${unsafeCount > 0}, severity=${severity}, malicious=${malicious}, suspicious=${suspicious}, total=${total}`);
      return {
        isThreat: unsafeCount > 0,
        severity,
        stats: {
          unsafe: unsafeCount,
          safe: harmless,
          unrated: undetected,
          totalScanned: total,
          details: {
            malicious,
            suspicious,
          },
        },
      };
    }

    console.warn(`[AI:SCAN] VirusTotal scan timed out after max attempts for: ${url}`);
    return null;
  } catch (error) {
    console.error("[AI:SCAN] VirusTotal critical error:", error);
    return null;
  }
};
