// ── BASE URL CONFIGURATION ────────────────────────────────
// Testing/Local
// const BASE_URL = 'http://localhost:8080'; 
// PRODUCTION
const BASE_URL = 'https://server-lfiy.onrender.com'
const CONFIG = {
  SAFE_BROWSING_API_KEY: 'AIzaSyAJP_m9joOuxOqpVVPSIYGTWjsUPmgW270',
  VIRUSTOTAL_API_KEY: '87ca0e4eab6f9c6de845fa7752941c4d5457da5faa333450ff8246c9bc84524e',
  TIP_INTERVAL_MINUTES: 30,
  URL_CACHE_CLEAR_MINUTES: 60,
  MAX_THREAT_LOG: 100,
  DOMAIN_AGE_THRESHOLD_DAYS: 30,
  TYPO_EDIT_DISTANCE: 2,
  BACKEND_URL: BASE_URL,
};

const ENGINE_SCORES = {
  "Google Safe Browsing":              50,
  "VirusTotal":                        40,
  "Typosquatting Detector":            30,
  "URL Pattern Analysis":              20,
  "Domain Age (RDAP)":                 15,
  "Certificate Transparency (crt.sh)": 15,
};

const SCORE_THRESHOLDS = { SILENT: 10, SOFT: 20 };

// ── Hardcoded fallback tips ────────────────────────────────────
// Used when the server is unreachable or returns no tips.
const TIPS = [
  { message: "Use strong, unique passwords for every site — at least 16 characters with symbols.", url: "https://www.cisa.gov/tips/strong-passwords", category: "Passwords" },
  { message: "Enable two-factor authentication on all important accounts.", url: "https://www.cisa.gov/tips/implementing-2fa", category: "Authentication" },
  { message: "Never click suspicious links or email attachments — verify the sender first.", url: "https://www.phishing.org/what-is-phishing", category: "Phishing" },
  { message: "Keep all software and OS up to date — patches fix security vulnerabilities.", url: "https://us-cert.cisa.gov/ncas/tips/ST04-006", category: "Updates" },
  { message: "Use a reputable password manager instead of reusing passwords.", url: "https://www.cnet.com/tech/services-and-software/best-password-manager/", category: "Passwords" },
  { message: "Avoid sensitive tasks on public Wi-Fi — use a VPN when necessary.", url: "https://www.kaspersky.com/resource-center/threats/public-wifi-risks", category: "Network" },
  { message: "Back up important data using the 3-2-1 rule: 3 copies, 2 media types, 1 offsite.", url: "https://www.nist.gov/itl/smallbusinesscyber/guidance-topic/backups", category: "Backups" },
  { message: "Lock your devices with biometrics or a strong PIN — never leave them unattended.", url: "https://www.cyber.gov.au/protect-yourself/mobile-devices", category: "Device Security" },
  { message: "Limit personal info shared on social media — attackers use it for social engineering.", url: "https://staysafeonline.org/resources/social-media-cybersecurity-tips/", category: "Privacy" },
  { message: "Always check for HTTPS and a valid certificate before entering credentials.", url: "https://www.ssl.com/faqs/what-is-https/", category: "Web Safety" },
  { message: "Review app permissions regularly — revoke access that is not necessary.", url: "https://staysafeonline.org/resource/managing-your-apps/", category: "Privacy" },
  { message: "Use a firewall to monitor and control incoming and outgoing network traffic.", url: "https://www.cisa.gov/news-events/news/understanding-firewalls-home-and-small-office-use", category: "Network" },
  { message: "Encrypt sensitive files before storing or sharing them.", url: "https://www.cisa.gov/encryption", category: "Privacy" },
  { message: "Use a secure, private DNS provider to reduce DNS-based tracking.", url: "https://www.cloudflare.com/learning/dns/what-is-1.1.1.1/", category: "Network" },
];

const THREAT_DESCRIPTIONS = {
  MALWARE: "Contains malicious software designed to damage or gain unauthorized access.",
  SOCIAL_ENGINEERING: "Attempts to trick you into revealing passwords or personal data.",
  POTENTIALLY_HARMFUL_APPLICATION: "May install apps that harm your device or privacy.",
  UNWANTED_SOFTWARE: "May install adware or other software without your consent.",
  THREAT_TYPE_UNSPECIFIED: "An unspecified security threat was detected.",
};

const POPULAR_DOMAINS = [
  "google.com","youtube.com","facebook.com","twitter.com","instagram.com",
  "amazon.com","netflix.com","microsoft.com","apple.com","linkedin.com",
  "github.com","reddit.com","wikipedia.org","paypal.com","ebay.com",
  "gmail.com","outlook.com","yahoo.com","bing.com","twitch.tv",
  "tiktok.com","snapchat.com","whatsapp.com","telegram.org","discord.com",
  "dropbox.com","spotify.com","pinterest.com","tumblr.com","wordpress.com",
  "cloudflare.com","adobe.com","salesforce.com","zoom.us","slack.com",
  "chase.com","bankofamerica.com","wellsfargo.com","citibank.com","hsbc.com",
  "coinbase.com","binance.com","kraken.com","blockchain.com","metamask.io",
  "shopify.com","alibaba.com","aliexpress.com","walmart.com","target.com",
];

const SUSPICIOUS_PATTERNS = [
  { pattern: /^https?:\/\/\d{1,3}(\.\d{1,3}){3}/, reason: "IP address used instead of domain name", severity: "high" },
  { pattern: /^https?:\/\/[^/]*%[0-9a-fA-F]{2}/, reason: "URL-encoded characters in hostname (obfuscation)", severity: "high" },
  { pattern: /^https?:\/\/([a-z0-9-]+\.){5,}/, reason: "Excessive subdomain nesting (5+ levels)", severity: "high" },
  { pattern: /^https?:\/\/(login|secure|account|verify|update|signin|banking|confirm)\./i, reason: "Security keyword in subdomain — possible phishing", severity: "high" },
  { pattern: /^https?:\/\/[^/]*(paypal|amazon|google|apple|microsoft|facebook|netflix|instagram|ebay|bank)[^.]*\.(xyz|top|club|icu|buzz|gq|ml|tk|cf|ga|pw)/i, reason: "Brand name combined with suspicious TLD", severity: "high" },
  { pattern: /^https?:\/\/[^/]+\.(xyz|top|club|icu|buzz|gq|ml|tk|cf|ga|pw|cc|ru|cn)(\/|$)/i, reason: "High-risk TLD commonly used in phishing campaigns", severity: "medium" },
  { pattern: /^https?:\/\/[a-z0-9]{20,}\.(com|net|org|io)/i, reason: "Very long random-looking hostname", severity: "medium" },
  { pattern: /\.(pdf|doc|docx|xls|xlsx|zip|rar)\.(exe|bat|cmd|ps1|vbs|js|php)/i, reason: "Double file extension — possible malware delivery", severity: "high" },
  { pattern: /^https?:\/\/[^@]+:[^@]+@/, reason: "Credentials embedded in URL", severity: "high" },
  { pattern: /[?&](url|redirect|next|return|goto|link|target|continue)=https?/i, reason: "Open redirect parameter detected", severity: "medium" },
  { pattern: /^https?:\/\/xn--/, reason: "Internationalised domain (IDN) — possible homograph attack", severity: "medium" },
];

// ── In-memory state ───────────────────────────────────────────
const urlCache = new Map();
let cachedUserEmail = null;

// ════════════════════════════════════════════════════════════
//  STORAGE HELPERS
// ════════════════════════════════════════════════════════════
async function getStorage(keys) {
  return new Promise((resolve) => chrome.storage.local.get(keys, resolve));
}
async function setStorage(data) {
  return new Promise((resolve) => chrome.storage.local.set(data, resolve));
}

async function logThreat(entry) {
  const { threatLog = [] } = await getStorage(["threatLog"]);
  threatLog.unshift({ ...entry, timestamp: Date.now() });
  if (threatLog.length > CONFIG.MAX_THREAT_LOG) threatLog.length = CONFIG.MAX_THREAT_LOG;
  await setStorage({ threatLog });
}

async function incrementStat(key) {
  const { stats = { safe: 0, threats: 0, http: 0, scanned: 0 } } = await getStorage(["stats"]);
  stats[key] = (stats[key] || 0) + 1;
  stats.scanned = (stats.scanned || 0) + 1;
  await setStorage({ stats });
  // Notify all content scripts so the shield updates immediately
  chrome.tabs.query({}, (tabs) => {
    for (const tab of tabs) {
      if (tab.id && tab.url && (tab.url.startsWith("http://") || tab.url.startsWith("https://"))) {
        chrome.tabs.sendMessage(tab.id, { action: "statsUpdated", stats }).catch(() => {});
      }
    }
  });
}

// ════════════════════════════════════════════════════════════
//  DYNAMIC TIPS FROM SERVER
//  Fetches active tips from GET /api/tips/active with a
//  30-minute local cache. Falls back to hardcoded TIPS if
//  the server is unreachable or returns nothing.
// ════════════════════════════════════════════════════════════
async function getServerTips() {
  const CACHE_KEY = "serverTips_cache";
  const CACHE_TTL = 30 * 60 * 1000; // 30 minutes

  // Return cached tips if still fresh
  try {
    const cached = await getStorage([CACHE_KEY]);
    if (cached[CACHE_KEY]) {
      const { tips, timestamp } = cached[CACHE_KEY];
      if (Date.now() - timestamp < CACHE_TTL && tips.length > 0) {
        return tips;
      }
    }
  } catch (e) {
    // Cache read failed — continue to fetch
  }

  // Fetch from server
  try {
    const res  = await fetch(`${CONFIG.BACKEND_URL}/api/tips/active`);
    if (!res.ok) return null;
    const json = await res.json();
    if (!json.success || !json.data?.length) return null;

    // Persist to local cache for next 30 minutes
    await setStorage({ [CACHE_KEY]: { tips: json.data, timestamp: Date.now() } });
    console.log(`[CyberGuard] Loaded ${json.data.length} tips from server`);
    return json.data;
  } catch (e) {
    console.warn("[CyberGuard] Could not fetch server tips — using fallback:", e.message);
    return null;
  }
}

// Show a random tip
async function showRandomTip() {
  const serverTips = await getServerTips();

  // Server tips 
  if (serverTips && serverTips.length > 0) {
    const tip = serverTips[Math.floor(Math.random() * serverTips.length)];
    const id  = "tip-" + Date.now();
    chrome.notifications.create(id, {
      type: "basic", iconUrl: "icons/icon128.png",
      title: "💡 Security Tip — " + (tip.category || "General"),
      message: tip.message,
      priority: 0,
      buttons: [{ title: "Got it" }],
    });
    return;
  }

  // Fallback: hardcoded tip with Learn More URL
  const tip = TIPS[Math.floor(Math.random() * TIPS.length)];
  const id  = "tip-" + Date.now();
  chrome.notifications.create(id, {
    type: "basic", iconUrl: "icons/icon128.png",
    title: "💡 Security Tip — " + tip.category,
    message: tip.message, priority: 0,
    buttons: [{ title: "Learn More" }],
  });
  chrome.storage.local.set({ [id]: tip.url });
}

// Also update injectTipBanner to pull from server tips
async function showTipOnPage(tabId) {
  const serverTips = await getServerTips();
  const pool = (serverTips && serverTips.length > 0) ? serverTips : TIPS;
  const tip  = pool[Math.floor(Math.random() * pool.length)];
  injectTipBanner(tabId, tip);
}

chrome.notifications.onButtonClicked.addListener((notifId, btnIndex) => {
  if (btnIndex === 0) {
    chrome.storage.local.get([notifId], (r) => {
      // Only open URL for hardcoded tips that stored a url
      if (r[notifId]) chrome.tabs.create({ url: r[notifId] });
    });
  }
});

// ════════════════════════════════════════════════════════════
//  USER TRACKING — GOOGLE OAUTH + BACKEND
// ════════════════════════════════════════════════════════════
async function getGoogleEmail() {
  return new Promise((resolve) => {
    chrome.identity.getAuthToken({ interactive: true }, async (token) => {
      if (chrome.runtime.lastError || !token) {
        console.warn("[CyberGuard] OAuth failed:", chrome.runtime.lastError?.message);
        resolve(null);
        return;
      }
      try {
        const res  = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        resolve(data.email || null);
      } catch (e) {
        console.warn("[CyberGuard] userinfo fetch failed:", e.message);
        resolve(null);
      }
    });
  });
}

async function identifyUser(email) {
  try {
    const res  = await fetch(`${CONFIG.BACKEND_URL}/api/extension/identify`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
    const data = await res.json();
    if (data.success) {
      console.log(
        `[CyberGuard] User identified: ${data.data.email}`,
        data.data.organizationName ? `(org: ${data.data.organizationName})` : "(no org)"
      );
      return data.data;
    }
    return null;
  } catch (e) {
    console.warn("[CyberGuard] identify failed:", e.message);
    return null;
  }
}

async function trackScanResult({ isThreat, domain, url, score, findings }) {
  let email = cachedUserEmail;
  if (!email) {
    const stored = await getStorage(["extensionUserEmail"]);
    email = stored.extensionUserEmail || null;
    if (email) cachedUserEmail = email;
  }
  if (!email) return;

  try {
    await fetch(`${CONFIG.BACKEND_URL}/api/extension/track`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, isThreat, domain, url, score, findings }),
    });
  } catch (e) {
    console.warn("[CyberGuard] track failed:", e.message);
  }
}

async function initUser() {
  const stored = await getStorage(["extensionUserEmail"]);
  if (stored.extensionUserEmail) {
    cachedUserEmail = stored.extensionUserEmail;
    console.log("[CyberGuard] Returning user:", cachedUserEmail);
    return;
  }
  const email = await getGoogleEmail();
  if (!email) { console.warn("[CyberGuard] Could not get user email — tracking disabled"); return; }
  const user = await identifyUser(email);
  if (user) {
    cachedUserEmail = email;
    await setStorage({ extensionUserEmail: email, extensionUser: user });
    console.log("[CyberGuard] New user registered:", email);
  }
}

initUser();

// ── Alarms 
chrome.alarms.create("clearUrlCache", { periodInMinutes: CONFIG.URL_CACHE_CLEAR_MINUTES });
chrome.alarms.create("showTip",       { periodInMinutes: CONFIG.TIP_INTERVAL_MINUTES });

chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === "clearUrlCache") urlCache.clear();
  else if (alarm.name === "showTip")  showRandomTip();
});

chrome.runtime.onInstalled.addListener(async () => {
  await setStorage({ stats: { safe: 0, threats: 0, http: 0, scanned: 0 }, threatLog: [] });
  showRandomTip();
  await initUser();
});

// ════════════════════════════════════════════════════════════
//  SCORE CALCULATOR
// ════════════════════════════════════════════════════════════
function scoreFindings(findings) {
  const score = findings.reduce((total, f) => total + (ENGINE_SCORES[f.engine] || 10), 0);
  let level;
  if (score < SCORE_THRESHOLDS.SILENT)    level = "silent";
  else if (score < SCORE_THRESHOLDS.SOFT) level = "soft";
  else                                     level = "block";
  return { score, level };
}

function highestSeverity(findings) {
  if (findings.some((f) => f.severity === "high"))   return "high";
  if (findings.some((f) => f.severity === "medium")) return "medium";
  return "low";
}

// ════════════════════════════════════════════════════════════
//  ENGINE 1 — Google Safe Browsing
// ════════════════════════════════════════════════════════════
async function checkSafeBrowsing(url) {
  try {
    const res = await fetch(
      `https://safebrowsing.googleapis.com/v4/threatMatches:find?key=${CONFIG.SAFE_BROWSING_API_KEY}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          client: { clientId: "cyberguard-pro", clientVersion: "4.0" },
          threatInfo: {
            threatTypes: ["MALWARE","SOCIAL_ENGINEERING","POTENTIALLY_HARMFUL_APPLICATION","UNWANTED_SOFTWARE"],
            platformTypes: ["ANY_PLATFORM"],
            threatEntryTypes: ["URL"],
            threatEntries: [{ url }],
          },
        }),
      }
    );
    // nothing sending means safebrowser api could not find a issue with it
    if (!res.ok) return null;
    const data = await res.json();
    if (data.matches && data.matches.length > 0) {
      const m = data.matches[0];
      console.log("matches :::: "+m);
      return {
        engine: "Google Safe Browsing", isThreat: true, severity: "high",
        threatType: m.threatType,
        description: THREAT_DESCRIPTIONS[m.threatType] || "Security threat detected.",
      };
    }
    return null;
  } catch (e) {
    console.warn("[CyberGuard] Safe Browsing:", e.message);
    return null;
  }
}

// ════════════════════════════════════════════════════════════
//  ENGINE 2 — VirusTotal
// ════════════════════════════════════════════════════════════
async function checkVirusTotal(url) {
  if (!CONFIG.VIRUSTOTAL_API_KEY) return null;
  try {
    const submitRes = await fetch("https://www.virustotal.com/api/v3/urls", {
      method: "POST",
      headers: {
        "x-apikey": CONFIG.VIRUSTOTAL_API_KEY,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: "url=" + encodeURIComponent(url),
    });
    if (!submitRes.ok) return null;
    const submitData = await submitRes.json();
    const analysisId = submitData?.data?.id;
    if (!analysisId) return null;

    for (let i = 0; i < 8; i++) {
      await new Promise((r) => setTimeout(r, 3000));
      const reportRes = await fetch(
        `https://www.virustotal.com/api/v3/analyses/${analysisId}`,
        { headers: { "x-apikey": CONFIG.VIRUSTOTAL_API_KEY } }
      );
      if (!reportRes.ok) continue;
      const data   = await reportRes.json();
      const status = data?.data?.attributes?.status;
      const stats  = data?.data?.attributes?.stats;
      if (status === "queued" || status === "in-progress") continue;
      if (!stats) return null;
      const malicious  = stats.malicious  || 0;
      const suspicious = stats.suspicious || 0;
      const total      = malicious + suspicious + (stats.harmless || 0) + (stats.undetected || 0);
      if (malicious >= 3) {
        return { engine: "VirusTotal", isThreat: true, severity: "high", threatType: "MALWARE",
          description: `Flagged malicious by ${malicious} out of ${total} antivirus engines on VirusTotal.` };
      }
      if (malicious >= 1 || suspicious >= 5) {
        return { engine: "VirusTotal", isThreat: true, severity: "medium", threatType: "SUSPICIOUS",
          description: `Flagged as suspicious by ${suspicious} engines and malicious by ${malicious} on VirusTotal.` };
      }
      return null;
    }
    return null;
  } catch (e) {
    console.warn("[CyberGuard] VirusTotal error:", e.message);
    return null;
  }
}

// ════════════════════════════════════════════════════════════
//  ENGINE 3 — Domain Age via RDAP
// ════════════════════════════════════════════════════════════
async function checkDomainAge(domain) {
  const bare = domain.replace(/^www\./, "");
  if (POPULAR_DOMAINS.includes(bare)) return null;
  try {
    const res = await fetch(`https://rdap.org/domain/${bare}`, { headers: { Accept: "application/json" } });
    if (!res.ok) return null;
    const data     = await res.json();
    const regEntry = (data.events || []).find((e) => e.eventAction === "registration");
    if (!regEntry) return null;
    const ageDays  = Math.floor((Date.now() - new Date(regEntry.eventDate).getTime()) / 86400000);
    if (ageDays >= 0 && ageDays <= CONFIG.DOMAIN_AGE_THRESHOLD_DAYS) {
      return {
        engine: "Domain Age (RDAP)", isThreat: true, severity: "medium", threatType: "NEW_DOMAIN",
        description: `Domain registered only ${ageDays} day${ageDays !== 1 ? "s" : ""} ago. Newly registered domains are a strong phishing indicator.`,
      };
    }
    return null;
  } catch (e) {
    console.warn("[CyberGuard] Domain age:", e.message);
    return null;
  }
}

// ════════════════════════════════════════════════════════════
//  ENGINE 4 — Typosquatting Detector
// ════════════════════════════════════════════════════════════
function levenshtein(a, b) {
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

function checkTyposquatting(domain) {
  const bare = domain.replace(/^www\./, "").toLowerCase();
  if (POPULAR_DOMAINS.includes(bare)) return null;
  if (POPULAR_DOMAINS.some((d) => bare.endsWith("." + d))) return null;
  const parts       = bare.split(".");
  const registrable = parts.length >= 2 ? parts.slice(-2).join(".") : bare;
  let closest = null, closestDist = Infinity;
  for (const pop of POPULAR_DOMAINS) {
    const d = levenshtein(registrable, pop);
    if (d > 0 && d <= CONFIG.TYPO_EDIT_DISTANCE && d < closestDist) { closestDist = d; closest = pop; }
  }
  if (!closest) return null;
  return {
    engine: "Typosquatting Detector", isThreat: true, severity: "high", threatType: "TYPOSQUATTING",
    description: `"${bare}" is only ${closestDist} character${closestDist > 1 ? "s" : ""} from "${closest}". Classic brand impersonation attack.`,
  };
}

// ════════════════════════════════════════════════════════════
//  ENGINE 5 — Suspicious URL Pattern Analysis
// ════════════════════════════════════════════════════════════
function checkSuspiciousPatterns(url) {
  const hits = SUSPICIOUS_PATTERNS.filter((r) => r.pattern.test(url));
  if (hits.length === 0) return null;
  hits.sort((a, b) => (a.severity === "high" ? -1 : 1));
  return {
    engine: "URL Pattern Analysis", isThreat: true,
    severity: hits[0].severity, threatType: "SUSPICIOUS_URL",
    description: hits.map((h) => h.reason).join(" | "),
  };
}

// ════════════════════════════════════════════════════════════
//  ENGINE 6 — Certificate Transparency via crt.sh
// ════════════════════════════════════════════════════════════
async function checkCertificateTransparency(domain) {
  const bare = domain.replace(/^www\./, "");
  if (POPULAR_DOMAINS.includes(bare)) return null;
  try {
    const res   = await fetch(`https://crt.sh/?q=${encodeURIComponent(bare)}&output=json`, { headers: { Accept: "application/json" } });
    if (!res.ok) return null;
    const certs = await res.json();
    if (!Array.isArray(certs) || certs.length === 0) {
      return { engine: "Certificate Transparency (crt.sh)", isThreat: true, severity: "medium",
        threatType: "NO_CERT_HISTORY",
        description: "No SSL certificate history found in CT logs. Legitimate websites almost always have a prior cert record." };
    }
    const dates = certs.map((c) => new Date(c.not_before || c.entry_timestamp)).filter((d) => !isNaN(d)).sort((a, b) => a - b);
    if (dates.length > 0) {
      const ageHours = (Date.now() - dates[0].getTime()) / 3600000;
      if (ageHours < 24) {
        return { engine: "Certificate Transparency (crt.sh)", isThreat: true, severity: "medium",
          threatType: "BRAND_NEW_CERT",
          description: `First SSL certificate issued only ${Math.floor(ageHours)}h ago. Phishing sites typically obtain certs right before launch.` };
      }
    }
    return null;
  } catch (e) {
    console.warn("[CyberGuard] CT check:", e.message);
    return null;
  }
}

// ════════════════════════════════════════════════════════════
//  MASTER SCAN
// ════════════════════════════════════════════════════════════
async function runAllEngines(url) {
  let domain;
  try { domain = new URL(url).hostname; } catch { return []; }
  const local  = [checkTyposquatting(domain), checkSuspiciousPatterns(url)].filter(Boolean);
  const remote = (await Promise.allSettled([
    checkSafeBrowsing(url), checkDomainAge(domain),
    checkCertificateTransparency(domain), checkVirusTotal(url),
  ])).map((r) => r.status === "fulfilled" ? r.value : null).filter(Boolean);
  const all = [...local, ...remote];
  console.log(`[CyberGuard] ${domain} — ${all.length} finding(s):`, all.map((f) => f.engine));
  return all;
}

// ════════════════════════════════════════════════════════════
//  UI INJECTORS
// ════════════════════════════════════════════════════════════
function injectSecurityWarning(tabId, warningData) {
  chrome.scripting.executeScript({
    target: { tabId },
    func: (data) => {
      document.getElementById("cg-overlay")?.remove();
      const overlay = document.createElement("div");
      overlay.id = "cg-overlay";
      overlay.style.cssText = `all:initial;position:fixed!important;inset:0!important;background:rgba(10,0,0,0.96)!important;z-index:2147483647!important;display:flex!important;align-items:center!important;justify-content:center!important;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif!important;overflow-y:auto!important;padding:20px!important`;
      const engineRows = (data.findings || []).map((f) => `
        <div style="display:flex;gap:10px;align-items:flex-start;padding:9px 0;border-bottom:1px solid rgba(255,50,50,0.1);">
          <span style="font-size:10px;font-weight:700;padding:2px 7px;border-radius:10px;flex-shrink:0;white-space:nowrap;
            background:${f.severity === "high" ? "rgba(239,68,68,0.25)" : "rgba(245,158,11,0.2)"};
            color:${f.severity === "high" ? "#ff6b6b" : "#fbbf24"};">${f.severity.toUpperCase()}</span>
          <div>
            <div style="color:#e2e8f0;font-size:12px;font-weight:600;">${f.engine}</div>
            <div style="color:#94a3b8;font-size:11px;margin-top:2px;line-height:1.5;">${f.description}</div>
          </div>
        </div>`).join("");
      overlay.innerHTML = `
        <div style="background:#100808;border:1.5px solid rgba(239,68,68,0.5);border-radius:18px;padding:36px;max-width:580px;width:100%;text-align:center;">
          <div style="font-size:48px;margin-bottom:12px;">🚨</div>
          <h1 style="color:#ff4444;font-size:19px;font-weight:800;margin:0 0 8px;">${data.title}</h1>
          <p style="color:#94a3b8;font-size:13px;margin:0 0 6px;line-height:1.6;">Confidence score: <strong style="color:#ff6b6b;">${data.score}/100</strong></p>
          <div style="background:#0d0505;border:1px solid rgba(239,68,68,0.2);border-radius:10px;padding:14px 16px;margin:16px 0;text-align:left;">
            <div style="color:#ff6666;font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:0.8px;margin-bottom:10px;">Detection report — ${data.domain}</div>
            ${engineRows || `<div style="color:#94a3b8;font-size:12px;">${data.description}</div>`}
          </div>
          <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;">
            <button id="cg-back" style="background:#22c55e;color:#fff;border:none;padding:12px 26px;border-radius:8px;font-size:13px;font-weight:700;cursor:pointer;">← Go back to safety</button>
            <button id="cg-proceed" style="background:transparent;color:#64748b;border:1px solid rgba(100,116,139,0.3);padding:12px 26px;border-radius:8px;font-size:13px;cursor:pointer;">I understand the risk</button>
          </div>
          <p style="color:#334155;font-size:11px;margin-top:16px;">Protected by CyberGuard Pro v4.0</p>
        </div>`;
      document.body.appendChild(overlay);
      document.getElementById("cg-back").onclick    = () => { window.history.back(); overlay.remove(); };
      document.getElementById("cg-proceed").onclick = () => overlay.remove();
    },
    args: [warningData],
  }).catch(() => {});
}

function injectSoftWarning(tabId, data) {
  chrome.scripting.executeScript({
    target: { tabId },
    func: (d) => {
      document.getElementById("cg-soft-banner")?.remove();
      const banner = document.createElement("div");
      banner.id = "cg-soft-banner";
      banner.style.cssText = `all:initial;position:fixed!important;bottom:0!important;left:0!important;width:100%!important;background:#1c1400!important;border-top:2px solid #b45309!important;color:#fef3c7!important;padding:12px 20px!important;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif!important;font-size:13px!important;z-index:2147483647!important;display:flex!important;align-items:center!important;justify-content:space-between!important;gap:16px!important;box-sizing:border-box!important`;
      const engineList = d.findings.map((f) => f.engine).join(", ");
      banner.innerHTML = `
        <div style="display:flex;align-items:center;gap:12px;flex:1;min-width:0;">
          <span style="font-size:18px;flex-shrink:0;">⚠️</span>
          <div>
            <div style="font-weight:700;font-size:13px;color:#fde68a;">Low-confidence warning — ${d.domain}</div>
            <div style="font-size:11px;color:#d97706;margin-top:2px;">Confidence score: ${d.score}/100 · Flagged by: ${engineList}</div>
            <div style="font-size:11px;color:#b45309;margin-top:2px;">${d.description}</div>
          </div>
        </div>
        <div style="display:flex;gap:8px;flex-shrink:0;">
          <button id="cg-soft-back" style="background:#b45309;color:#fff;border:none;padding:6px 14px;border-radius:6px;font-size:12px;cursor:pointer;font-weight:600;">Go back</button>
          <button id="cg-soft-ok" style="background:rgba(245,158,11,0.2);color:#fde68a;border:1px solid rgba(245,158,11,0.4);padding:6px 14px;border-radius:6px;font-size:12px;cursor:pointer;font-weight:600;">Proceed carefully</button>
          <button id="cg-soft-x" style="background:none;color:#92400e;border:none;font-size:18px;cursor:pointer;padding:0 4px;line-height:1;">×</button>
        </div>`;
      document.body?.appendChild(banner);
      document.getElementById("cg-soft-back").onclick = () => { window.history.back(); banner.remove(); };
      document.getElementById("cg-soft-ok").onclick   = () => banner.remove();
      document.getElementById("cg-soft-x").onclick    = () => banner.remove();
      setTimeout(() => banner.isConnected && banner.remove(), 20000);
    },
    args: [data],
  }).catch(() => {});
}

function injectTipBanner(tabId, tip) {
  chrome.scripting.executeScript({
    target: { tabId },
    func: (t) => {
      document.getElementById("cg-tip")?.remove();
      const box = document.createElement("div");
      box.id = "cg-tip";
      box.style.cssText = `all:initial;position:fixed!important;bottom:24px!important;right:24px!important;width:320px!important;background:#0f172a!important;border:1px solid #334155!important;border-left:3px solid #6366f1!important;color:#e2e8f0!important;padding:16px!important;border-radius:12px!important;box-shadow:0 8px 32px rgba(0,0,0,0.5)!important;z-index:2147483647!important;font-family:-apple-system,sans-serif!important;font-size:13px!important;line-height:1.5!important`;
      const style = document.createElement("style");
      style.textContent = `@keyframes cgIn{from{transform:translateX(110%);opacity:0}to{transform:translateX(0);opacity:1}}#cg-tip{animation:cgIn 0.4s ease-out!important}`;
      document.head?.appendChild(style);
      // Server tips may not have a url — show Learn More only if present
      const learnMore = t.url
        ? `<a href="${t.url}" target="_blank" style="color:#818cf8;font-size:12px;text-decoration:none;">Learn more →</a>`
        : '';
      box.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:8px;">
          <span style="color:#818cf8;font-size:11px;font-weight:600;">💡 ${t.category || 'Security Tip'}</span>
          <button onclick="this.closest('#cg-tip').remove()" style="background:none;border:none;color:#64748b;font-size:16px;cursor:pointer;padding:0;line-height:1;">×</button>
        </div>
        <p style="margin:0 0 12px;color:#cbd5e1;">${t.message}</p>
        ${learnMore}`;
      document.body.appendChild(box);
      setTimeout(() => box.isConnected && box.remove(), 10000);
    },
    args: [tip],
  }).catch(() => {});
}

function injectHttpWarning(tabId, domain) {
  chrome.scripting.executeScript({
    target: { tabId },
    func: (d) => {
      document.getElementById("cg-http-banner")?.remove();
      const b = document.createElement("div");
      b.id = "cg-http-banner";
      b.style.cssText = `all:initial;position:fixed!important;top:0!important;left:0!important;width:100%!important;background:#92400e!important;color:#fef3c7!important;padding:10px 16px!important;font-family:-apple-system,sans-serif!important;font-size:13px!important;z-index:2147483647!important;display:flex!important;align-items:center!important;justify-content:space-between!important;box-shadow:0 2px 8px rgba(0,0,0,0.4)!important`;
      b.innerHTML = `<span>⚠️ <strong>Insecure connection</strong> — ${d} uses HTTP. Your data is unencrypted and visible on this network.</span>
        <button onclick="this.closest('#cg-http-banner').remove()" style="background:rgba(255,255,255,0.2);border:none;color:#fef3c7;padding:4px 10px;border-radius:4px;cursor:pointer;font-size:12px;margin-left:12px;">Dismiss</button>`;
      document.body?.prepend(b);
    },
    args: [domain],
  }).catch(() => {});
}

// ════════════════════════════════════════════════════════════
//  MAIN NAVIGATION LISTENER
// ════════════════════════════════════════════════════════════
chrome.webNavigation.onCompleted.addListener(async (details) => {
  if (details.frameId !== 0) return;
  const url = details.url;
  if (!url.startsWith("http")) return;

  let domain;
  try { domain = new URL(url).hostname; } catch { return; }

  // Always warn on HTTP
  if (url.startsWith("http://")) {
    injectHttpWarning(details.tabId, domain);
    chrome.action.setBadgeText({ text: "!", tabId: details.tabId });
    chrome.action.setBadgeBackgroundColor({ color: "#f59e0b" });
    await incrementStat("http");
    await logThreat({ type: "HTTP", domain, url, severity: "medium", engine: "HTTP Check" });
  }

  const findings = await runAllEngines(url);

  if (findings.length === 0) {
    if (!url.startsWith("http://")) {
      chrome.action.setBadgeText({ text: "✓", tabId: details.tabId });
      chrome.action.setBadgeBackgroundColor({ color: "#22c55e" });
    }
    await incrementStat("safe");
    await trackScanResult({ isThreat: false, domain, url, score: 0, findings: [] });
    return;
  }

  const { score, level } = scoreFindings(findings);
  const severity = highestSeverity(findings);
  console.log(`[CyberGuard] ${domain} score=${score} level=${level}`);

  if (level === "silent") {
    chrome.action.setBadgeText({ text: "✓", tabId: details.tabId });
    chrome.action.setBadgeBackgroundColor({ color: "#22c55e" });
    await incrementStat("safe");
    await trackScanResult({ isThreat: false, domain, url, score, findings });

  } else if (level === "soft") {
    injectSoftWarning(details.tabId, { domain, score, findings, description: findings[0].description });
    chrome.action.setBadgeText({ text: "?", tabId: details.tabId });
    chrome.action.setBadgeBackgroundColor({ color: "#f59e0b" });
    await incrementStat("threats");
    await logThreat({ type: findings[0].threatType, engine: findings.map((f) => f.engine).join(", "), domain, url, description: findings[0].description, severity: "medium", score, level, findings });
    await trackScanResult({ isThreat: true, domain, url, score, findings });

  } else {
    injectSecurityWarning(details.tabId, {
      title: severity === "high" ? "DANGEROUS WEBSITE DETECTED" : "SUSPICIOUS WEBSITE WARNING",
      domain, description: findings[0].description,
      threatType: findings[0].threatType, findings, score,
    });
    chrome.notifications.create({
      type: "basic", iconUrl: "icons/icon128.png",
      title: severity === "high" ? "🚨 Threat Blocked" : "⚠️ Suspicious Site",
      message: `${domain} — score ${score}/100. ${findings.length} engine${findings.length > 1 ? "s" : ""} flagged this site.`,
      priority: severity === "high" ? 2 : 1,
      requireInteraction: severity === "high",
    });
    chrome.action.setBadgeText({ text: "!", tabId: details.tabId });
    chrome.action.setBadgeBackgroundColor({ color: "#ef4444" });
    await incrementStat("threats");
    await logThreat({ type: findings[0].threatType, engine: findings.map((f) => f.engine).join(", "), domain, url, description: findings[0].description, severity, score, level, findings });
    await trackScanResult({ isThreat: true, domain, url, score, findings });
  }

}, { url: [{ schemes: ["http", "https"] }] });

// ════════════════════════════════════════════════════════════
//  MESSAGE HANDLER
// ════════════════════════════════════════════════════════════
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  (async () => {
    if (request.action === "showTip") {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      if (tab) await showTipOnPage(tab.id); // uses server tips with fallback
      await showRandomTip();
      sendResponse({ success: true });

    } else if (request.action === "testThreat") {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      if (tab) {
        injectSecurityWarning(tab.id, {
          title: "TEST — MULTI-ENGINE DETECTION",
          domain: "totally-not-paypa1-secure.xyz",
          threatType: "MULTI", score: 95,
          description: "This shows what a real multi-engine threat report looks like.",
          findings: [
            { engine: "Typosquatting Detector",            severity: "high",   description: '"paypa1.xyz" is 2 chars from "paypal.com". Classic brand impersonation.' },
            { engine: "URL Pattern Analysis",              severity: "high",   description: "High-risk TLD (.xyz) combined with a brand keyword." },
            { engine: "Domain Age (RDAP)",                 severity: "medium", description: "Domain registered only 3 days ago." },
            { engine: "Certificate Transparency (crt.sh)", severity: "medium", description: "SSL cert issued 4 hours ago — matches phishing launch pattern." },
          ],
        });
      }
      sendResponse({ success: true });

    } else if (request.action === "checkCurrentSite") {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      if (!tab?.url?.startsWith("http")) { sendResponse({ error: "Cannot check this page" }); return; }
      const findings = await runAllEngines(tab.url);
      const { score, level } = findings.length > 0 ? scoreFindings(findings) : { score: 0, level: "silent" };
      let domain;
      try { domain = new URL(tab.url).hostname; } catch { domain = tab.url; }
      sendResponse({
        domain, isHttp: tab.url.startsWith("http://"),
        isThreat: level !== "silent" && findings.length > 0,
        findings, score, level,
        severity: findings.length > 0 ? highestSeverity(findings) : "none",
        url: tab.url,
      });

    } else if (request.action === "getStats") {
      const { stats = {}, threatLog = [] } = await getStorage(["stats", "threatLog"]);
      sendResponse({ stats, threatLog });

    } else if (request.action === "clearData") {
      await setStorage({ stats: { safe: 0, threats: 0, http: 0, scanned: 0 }, threatLog: [] });
      urlCache.clear();
      sendResponse({ success: true });

    } else if (request.action === "getUserInfo") {
      const { extensionUser } = await getStorage(["extensionUser"]);
      sendResponse({ user: extensionUser || null });

    } else if (request.action === "signOut") {
      await setStorage({ extensionUserEmail: null, extensionUser: null });
      cachedUserEmail = null;
      chrome.identity.clearAllCachedAuthTokens(() => {});
      sendResponse({ success: true });

    } else if (request.action === "reIdentify") {
      cachedUserEmail = null;
      await setStorage({ extensionUserEmail: null, extensionUser: null });
      await initUser();
      const { extensionUser } = await getStorage(["extensionUser"]);
      sendResponse({ user: extensionUser || null });
    }
  })();
  return true;
});