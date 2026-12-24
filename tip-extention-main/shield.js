// ── CyberGuard Pro — Draggable Shield Indicator ───────────────
(function () {
  if (document.getElementById("cgp-shield")) return; // already injected

  // ── Create shield element ─────────────────────────────────
  const shield = document.createElement("div");
  shield.id = "cgp-shield";
  shield.innerHTML = `
    <div id="cgp-shield-icon">🛡️</div>
    <div id="cgp-shield-badge">–</div>
    <div id="cgp-shield-tooltip">
      <div id="cgp-tooltip-title">CyberGuard Pro</div>
      <div id="cgp-tooltip-status">Scanning…</div>
    </div>
  `;

  const style = document.createElement("style");
  style.textContent = `
    #cgp-shield {
      position: fixed;
      bottom: 80px;
      right: 18px;
      z-index: 2147483647;
      width: 44px;
      height: 44px;
      border-radius: 50%;
      background: #1e1b4b;
      border: 2px solid rgba(99,102,241,0.5);
      box-shadow: 0 4px 20px rgba(99,102,241,0.3);
      cursor: grab;
      display: flex;
      align-items: center;
      justify-content: center;
      user-select: none;
      transition: box-shadow 0.2s, border-color 0.3s, background 0.3s;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
    }
    #cgp-shield:hover { box-shadow: 0 6px 28px rgba(99,102,241,0.5); }
    #cgp-shield.dragging { cursor: grabbing; box-shadow: 0 8px 32px rgba(99,102,241,0.6); }

    /* States */
    #cgp-shield.safe   { border-color: rgba(34,197,94,0.7);  background: #052e16; box-shadow: 0 4px 20px rgba(34,197,94,0.3); }
    #cgp-shield.threat { border-color: rgba(239,68,68,0.7);  background: #2d0a0a; box-shadow: 0 4px 20px rgba(239,68,68,0.4); animation: cgp-pulse-red 1.5s ease-in-out infinite; }
    #cgp-shield.http   { border-color: rgba(245,158,11,0.7); background: #1c0f00; box-shadow: 0 4px 20px rgba(245,158,11,0.3); }

    @keyframes cgp-pulse-red {
      0%,100% { box-shadow: 0 4px 20px rgba(239,68,68,0.4); }
      50%      { box-shadow: 0 4px 32px rgba(239,68,68,0.8); }
    }

    #cgp-shield-icon { font-size: 20px; line-height: 1; pointer-events: none; }

    #cgp-shield-badge {
      position: absolute;
      top: -5px; right: -5px;
      min-width: 16px; height: 16px;
      background: #6366f1;
      border-radius: 8px;
      font-size: 9px; font-weight: 700;
      color: #fff;
      display: flex; align-items: center; justify-content: center;
      padding: 0 3px;
      border: 1.5px solid #0a0f1e;
      pointer-events: none;
      transition: background 0.3s;
    }
    #cgp-shield.safe   #cgp-shield-badge { background: #16a34a; }
    #cgp-shield.threat #cgp-shield-badge { background: #dc2626; }
    #cgp-shield.http   #cgp-shield-badge { background: #d97706; }

    /* Tooltip */
    #cgp-shield-tooltip {
      display: none;
      position: absolute;
      right: 52px; top: 50%;
      transform: translateY(-50%);
      background: #111827;
      border: 1px solid rgba(255,255,255,0.1);
      border-radius: 8px;
      padding: 8px 12px;
      white-space: nowrap;
      pointer-events: none;
      box-shadow: 0 4px 16px rgba(0,0,0,0.5);
    }
    #cgp-shield:hover #cgp-shield-tooltip { display: block; }
    #cgp-tooltip-title { font-size: 11px; font-weight: 700; color: #e2e8f0; margin-bottom: 3px; }
    #cgp-tooltip-status { font-size: 11px; color: #94a3b8; }
  `;

  document.head.appendChild(style);
  document.body.appendChild(shield);

  // ── Drag logic ────────────────────────────────────────────
  let dragging = false, startX, startY, initRight, initBottom;

  shield.addEventListener("mousedown", (e) => {
    dragging = true;
    shield.classList.add("dragging");
    startX = e.clientX;
    startY = e.clientY;
    const rect = shield.getBoundingClientRect();
    initRight  = window.innerWidth  - rect.right;
    initBottom = window.innerHeight - rect.bottom;
    e.preventDefault();
  });

  document.addEventListener("mousemove", (e) => {
    if (!dragging) return;
    const dx = startX - e.clientX;
    const dy = startY - e.clientY;
    const newRight  = Math.max(8, Math.min(window.innerWidth  - 52, initRight  + dx));
    const newBottom = Math.max(8, Math.min(window.innerHeight - 52, initBottom + dy));
    shield.style.right  = newRight  + "px";
    shield.style.bottom = newBottom + "px";
  });

  document.addEventListener("mouseup", () => {
    if (!dragging) return;
    dragging = false;
    shield.classList.remove("dragging");
    // Persist position
    chrome.storage.local.set({ shieldRight: shield.style.right, shieldBottom: shield.style.bottom });
  });

  // ── Restore saved position ────────────────────────────────
  chrome.storage.local.get(["shieldRight", "shieldBottom"], (s) => {
    if (s.shieldRight)  shield.style.right  = s.shieldRight;
    if (s.shieldBottom) shield.style.bottom = s.shieldBottom;
  });

  // ── Update state from background ─────────────────────────
  const badge   = document.getElementById("cgp-shield-badge");
  const tooltip = document.getElementById("cgp-tooltip-status");

  function applyState(data) {
    const { safe = 0, threats = 0, http = 0 } = data.stats || {};
    shield.classList.remove("safe", "threat", "http");

    if (threats > 0) {
      shield.classList.add("threat");
      badge.textContent   = "⚠";
      tooltip.textContent = `${threats} threat${threats > 1 ? "s" : ""} detected`;
      tooltip.style.color = "#fca5a5";
    } else if (http > 0) {
      shield.classList.add("http");
      badge.textContent   = "!";
      tooltip.textContent = "Insecure connection (HTTP)";
      tooltip.style.color = "#fcd34d";
    } else {
      shield.classList.add("safe");
      badge.textContent   = "✓";
      tooltip.textContent = `${safe} safe site${safe !== 1 ? "s" : ""} scanned`;
      tooltip.style.color = "#86efac";
    }
  }

  // Ask background for current stats
  chrome.runtime.sendMessage({ action: "getStats" }, (res) => {
    if (res) applyState(res);
  });

  // Listen for real-time updates pushed from background
  chrome.runtime.onMessage.addListener((msg) => {
    if (msg.action === "statsUpdated") applyState(msg);
  });

  // Click opens the popup (workaround: sends a message background can respond to)
  shield.addEventListener("click", (e) => {
    if (Math.abs(e.clientX - startX) > 4 || Math.abs(e.clientY - startY) > 4) return; // was a drag
    chrome.runtime.sendMessage({ action: "openPopup" });
  });
})();
