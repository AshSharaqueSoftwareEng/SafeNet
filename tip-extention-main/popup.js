// ── CyberGuard Pro — popup.js ────────────────────────────────

const BACKEND_URL = "https://server-lfiy.onrender.com";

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
  { message: "Always check for HTTPS and a valid certificate before entering any credentials.", url: "https://www.ssl.com/faqs/what-is-https/", category: "Web Safety" },
  { message: "Review app permissions regularly — revoke access that isn't necessary.", url: "https://staysafeonline.org/resource/managing-your-apps/", category: "Privacy" },
  { message: "Use a firewall to monitor and control incoming and outgoing network traffic.", url: "https://www.cisa.gov/news-events/news/understanding-firewalls-home-and-small-office-use", category: "Network" },
  { message: "Encrypt sensitive files before storing or sharing them.", url: "https://www.cisa.gov/encryption", category: "Privacy" },
];

let currentTipIndex = Math.floor(Math.random() * TIPS.length);
let currentTipUrl = "";

// ── Helpers ──────────────────────────────────────────────────
function msg(action, data = {}) {
  return new Promise((resolve) =>
    chrome.runtime.sendMessage({ action, ...data }, (r) => resolve(r || {}))
  );
}

function timeAgo(ts) {
  const diff = Date.now() - ts;
  const m = Math.floor(diff / 60000);
  if (m < 1) return "just now";
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
}

function flash(btn, label, cls = "success") {
  const orig = btn.innerHTML;
  btn.innerHTML = label;
  btn.classList.add(cls);
  setTimeout(() => { btn.innerHTML = orig; btn.classList.remove(cls); }, 1800);
}

// ── Tabs ─────────────────────────────────────────────────────
document.querySelectorAll(".tab").forEach((tab) => {
  tab.addEventListener("click", () => {
    document.querySelectorAll(".tab").forEach((t) => t.classList.remove("active"));
    document.querySelectorAll(".panel").forEach((p) => p.classList.remove("active"));
    tab.classList.add("active");
    document.getElementById("panel-" + tab.dataset.tab).classList.add("active");

    if (tab.dataset.tab === "log") renderLog();
    if (tab.dataset.tab === "dashboard") loadDashboard();
  });
});

// ── Dashboard ─────────────────────────────────────────────────
async function loadDashboard() {
  const { stats = {}, threatLog = [] } = await msg("getStats");
  document.getElementById("stat-safe").textContent = stats.safe ?? 0;
  document.getElementById("stat-threats").textContent = stats.threats ?? 0;
  document.getElementById("stat-http").textContent = stats.http ?? 0;
  document.getElementById("footer-scanned").textContent =
    `${stats.scanned ?? 0} sites scanned`;

  // Current site
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (tab && tab.url && tab.url.startsWith("http")) {
      const domain = new URL(tab.url).hostname;
      document.getElementById("current-domain").textContent = domain;

      const isHttp = tab.url.startsWith("http://");
      const badge = document.getElementById("current-badge");

      // Check if it's in recent threat log
      const isThreat = threatLog.some(
        (e) => e.domain === domain && e.severity === "high" && Date.now() - e.timestamp < 3600000
      );
      const isHttpWarn = threatLog.some(
        (e) => e.domain === domain && e.type === "HTTP" && Date.now() - e.timestamp < 3600000
      );

      if (isThreat) {
        badge.className = "site-badge badge-threat";
        badge.textContent = "⚠ Threat";
      } else if (isHttp || isHttpWarn) {
        badge.className = "site-badge badge-http";
        badge.textContent = "🔓 HTTP";
      } else {
        badge.className = "site-badge badge-safe";
        badge.textContent = "✓ HTTPS";
      }
    } else {
      document.getElementById("current-domain").textContent = "—";
      document.getElementById("current-badge").textContent = "N/A";
    }
  } catch {}
}

// ── Threat Log ────────────────────────────────────────────────
async function renderLog() {
  const { threatLog = [] } = await msg("getStats");
  const list = document.getElementById("log-list");

  if (threatLog.length === 0) {
    list.innerHTML = `
      <div class="log-empty">
        <div class="log-empty-icon">✅</div>
        No threats or warnings detected yet.<br>Browse safely!
      </div>`;
    return;
  }

  const icons = { HTTP: "🔓", MALWARE: "🦠", SOCIAL_ENGINEERING: "🎣",
    POTENTIALLY_HARMFUL_APPLICATION: "⚠️", UNWANTED_SOFTWARE: "📦" };

  list.innerHTML = threatLog.slice(0, 20).map((item) => `
    <div class="log-item">
      <div class="log-icon">${icons[item.type] || "⚠️"}</div>
      <div>
        <div class="log-domain">${item.domain}</div>
        <div class="log-type">${item.type.replace(/_/g, " ")}</div>
        <div class="log-time">${timeAgo(item.timestamp)}</div>
      </div>
    </div>
  `).join("");
}

// ── Tips panel ───────────────────────────────────────────────
function renderTip() {
  const tip = TIPS[currentTipIndex];
  currentTipUrl = tip.url;
  document.getElementById("tip-cat").textContent = tip.category;
  document.getElementById("tip-text").textContent = tip.message;
  document.getElementById("tip-link").onclick = () => chrome.tabs.create({ url: tip.url });
}

document.getElementById("btn-next-tip").addEventListener("click", () => {
  currentTipIndex = (currentTipIndex + 1) % TIPS.length;
  renderTip();
});

document.getElementById("btn-show-tip").addEventListener("click", async () => {
  const btn = document.getElementById("btn-show-tip");
  await msg("showTip");
  flash(btn, "<span>✅</span> Shown on page!");
});

// ── Dashboard buttons ─────────────────────────────────────────
document.getElementById("btn-tip").addEventListener("click", async () => {
  const btn = document.getElementById("btn-tip");
  await msg("showTip");
  flash(btn, "<span>✅</span> Tip shown!");
});

document.getElementById("btn-test-threat").addEventListener("click", async () => {
  const btn = document.getElementById("btn-test-threat");
  btn.classList.add("loading");
  await msg("testThreat");
  btn.classList.remove("loading");
  flash(btn, "<span>✅</span> Alert triggered!");
  window.close();
});

// ── Scan ─────────────────────────────────────────────────────
document.getElementById("btn-scan").addEventListener("click", async () => {
  const btn = document.getElementById("btn-scan");
  const result = document.getElementById("scan-result");
  const title = document.getElementById("scan-title");
  const desc = document.getElementById("scan-desc");

  btn.classList.add("loading");
  btn.innerHTML = "<span>⏳</span> Scanning…";
  result.className = "scan-result";

  const res = await msg("checkCurrentSite");
  btn.classList.remove("loading");
  btn.innerHTML = "<span>🔍</span> Run Security Scan";

  if (res.error) {
    result.className = "scan-result visible";
    title.innerHTML = `<span style="color:var(--text-muted)">⚠ ${res.error}</span>`;
    desc.textContent = "Navigate to an http or https page to scan it.";
    return;
  }

  result.classList.add("visible");

  if (res.isThreat) {
    const isHigh = res.severity === "high";
    result.classList.add("threat");
    title.innerHTML = `<span style="color:var(--red)">${isHigh ? "🚨 Threat Detected" : "⚠️ Suspicious Site"}</span>
      <span style="font-size:11px;font-weight:400;color:var(--text-muted);margin-left:6px;">${(res.findings||[]).length} engine${(res.findings||[]).length!==1?"s":""} flagged this</span>`;

    // Render per-engine findings
    const rows = (res.findings || []).map((f) => `
      <div style="padding:8px 0;border-bottom:1px solid rgba(255,255,255,0.05);">
        <div style="display:flex;align-items:center;gap:6px;margin-bottom:3px;">
          <span style="font-size:10px;font-weight:700;padding:1px 6px;border-radius:8px;background:${f.severity==="high"?"var(--red-dim)":"var(--amber-dim)"};color:${f.severity==="high"?"var(--red)":"var(--amber)"};">${f.severity.toUpperCase()}</span>
          <span style="font-size:12px;font-weight:600;color:var(--text);">${f.engine}</span>
        </div>
        <div style="font-size:11px;color:var(--text-dim);line-height:1.5;">${f.description}</div>
      </div>`).join("");

    desc.innerHTML = rows || res.description || "Threat detected.";
  } else if (res.isHttp) {
    result.classList.add("http");
    title.innerHTML = `<span style="color:var(--amber)">🔓 Insecure Connection (HTTP)</span>`;
    desc.textContent = "This site does not use HTTPS. Data you send can be intercepted on the network.";
  } else {
    result.classList.add("safe");
    title.innerHTML = `<span style="color:var(--green)">✅ Site Appears Safe</span>`;
    desc.innerHTML = `
      <div style="display:flex;flex-direction:column;gap:4px;margin-top:4px;">
        <div style="font-size:11px;color:var(--text-dim);">✓ Google Safe Browsing — clean</div>
        <div style="font-size:11px;color:var(--text-dim);">✓ URL pattern analysis — clean</div>
        <div style="font-size:11px;color:var(--text-dim);">✓ Typosquatting check — no match</div>
        <div style="font-size:11px;color:var(--text-dim);">✓ Domain age &amp; certificate checks — passed</div>
      </div>`;
  }
});

// ── Clear data ────────────────────────────────────────────────
document.getElementById("btn-clear").addEventListener("click", async () => {
  if (!confirm("Clear all scan history and stats? This cannot be undone.")) return;
  await msg("clearData");
  loadDashboard();
  flash(document.getElementById("btn-clear"), "<span>✅</span> Data cleared");
});

// ── Tracking code activation ──────────────────────────────────
const overlay    = document.getElementById("activation-overlay");
const codeInput  = document.getElementById("activation-code-input");
const activateBtn = document.getElementById("btn-activate");
const activateErr = document.getElementById("activation-error");

// Auto-format: insert hyphens as the user types to match BATCH-XXXX-XXXXXX
codeInput.addEventListener("input", () => {
  let raw = codeInput.value.toUpperCase().replace(/[^A-Z0-9]/g, "");
  // Apply pattern BATCH(5) - slug(4) - random(6) = groups of 5,4,6
  let formatted = "";
  if (raw.length > 0)  formatted = raw.slice(0, 5);
  if (raw.length > 5)  formatted += "-" + raw.slice(5, 9);
  if (raw.length > 9)  formatted += "-" + raw.slice(9, 16);
  codeInput.value = formatted;
  activateErr.style.display = "none";
});

codeInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") activateBtn.click();
});

activateBtn.addEventListener("click", async () => {
  const code = codeInput.value.trim();
  if (!code) {
    activateErr.textContent = "Please enter your tracking code.";
    activateErr.style.display = "block";
    return;
  }
  activateBtn.disabled = true;
  activateBtn.innerHTML = "<span>⏳</span> Activating…";
  activateErr.style.display = "none";

  try {
    const res = await fetch(`${BACKEND_URL}/api/extension/activate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code }),
    });
    const data = await res.json();

    if (!res.ok) {
      activateErr.textContent = data.message || "Invalid code. Please try again.";
      activateErr.style.display = "block";
      activateBtn.disabled = false;
      activateBtn.innerHTML = "<span>🔑</span> Activate";
      return;
    }

    // Store identity — same keys as the legacy identify flow
    await chrome.storage.local.set({
      extensionUserEmail: data.data.email,
      extensionUser: {
        email:            data.data.email,
        organizationId:   data.data.orgId,
        organizationName: data.data.orgName,
        batchId:          data.data.batchId,
        batchName:        data.data.batchName,
        activatedAt:      Date.now(),
      },
      trackingActivated: true,
    });

    overlay.style.display = "none";
    loadDashboard();
  } catch (e) {
    activateErr.textContent = "Network error — make sure you're connected.";
    activateErr.style.display = "block";
    activateBtn.disabled = false;
    activateBtn.innerHTML = "<span>🔑</span> Activate";
  }
});

document.getElementById("btn-skip-activation").addEventListener("click", async () => {
  await chrome.storage.local.set({ trackingSkipped: true });
  overlay.style.display = "none";
});

// Show overlay if user has no identity and hasn't skipped
async function maybeShowActivation() {
  const stored = await new Promise((r) => chrome.storage.local.get(["trackingActivated", "trackingSkipped", "extensionUserEmail"], r));
  if (!stored.trackingActivated && !stored.trackingSkipped && !stored.extensionUserEmail) {
    overlay.style.display = "block";
  }
}

// ── Inline tracking code section ─────────────────────────────
async function loadTrackingSection() {
  const stored = await new Promise((r) =>
    chrome.storage.local.get(["trackingActivated", "extensionUser"], r)
  );

  const activeDiv = document.getElementById("tracking-active");
  const entryDiv  = document.getElementById("tracking-entry");

  if (stored.trackingActivated && stored.extensionUser) {
    const u = stored.extensionUser;
    activeDiv.style.display = "block";
    entryDiv.style.display  = "none";
    const label = document.getElementById("tracking-org-label");
    label.textContent = u.organizationName
      ? `Connected to ${u.organizationName}${u.batchName ? " · " + u.batchName : ""}`
      : "Connected to your organisation";
  } else {
    activeDiv.style.display = "none";
    entryDiv.style.display  = "block";
  }
}

// Auto-format inline input
document.getElementById("inline-code-input").addEventListener("input", (e) => {
  let raw = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "");
  let formatted = "";
  if (raw.length > 0) formatted = raw.slice(0, 5);
  if (raw.length > 5) formatted += "-" + raw.slice(5, 9);
  if (raw.length > 9) formatted += "-" + raw.slice(9, 15);
  e.target.value = formatted;
  document.getElementById("inline-code-error").style.display = "none";
});

document.getElementById("inline-code-input").addEventListener("keydown", (e) => {
  if (e.key === "Enter") document.getElementById("btn-inline-activate").click();
});

document.getElementById("btn-inline-activate").addEventListener("click", async () => {
  const btn   = document.getElementById("btn-inline-activate");
  const input = document.getElementById("inline-code-input");
  const err   = document.getElementById("inline-code-error");
  const code  = input.value.trim();

  if (!code) { err.textContent = "Please enter your tracking code."; err.style.display = "block"; return; }

  btn.disabled = true;
  btn.innerHTML = "<span>⏳</span> Activating…";
  err.style.display = "none";

  try {
    const res  = await fetch(`${BACKEND_URL}/api/extension/activate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code }),
    });
    const data = await res.json();

    if (!res.ok) {
      err.textContent = data.message || "Invalid code. Please try again.";
      err.style.display = "block";
      btn.disabled = false;
      btn.innerHTML = "<span>🔑</span> Activate";
      return;
    }

    await chrome.storage.local.set({
      extensionUserEmail: data.data.email,
      extensionUser: {
        email:            data.data.email,
        organizationId:   data.data.orgId,
        organizationName: data.data.orgName,
        batchId:          data.data.batchId,
        batchName:        data.data.batchName,
        activatedAt:      Date.now(),
      },
      trackingActivated: true,
    });

    input.value = "";
    loadTrackingSection();
  } catch {
    err.textContent = "Network error — make sure you're connected.";
    err.style.display = "block";
    btn.disabled = false;
    btn.innerHTML = "<span>🔑</span> Activate";
  }
});

document.getElementById("btn-change-code").addEventListener("click", async () => {
  await chrome.storage.local.remove(["trackingActivated", "extensionUser", "extensionUserEmail"]);
  loadTrackingSection();
});

// ── Init ──────────────────────────────────────────────────────
loadDashboard();
renderTip();
maybeShowActivation();
loadTrackingSection();
