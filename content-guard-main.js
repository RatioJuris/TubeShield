(() => {
  "use strict";

  const state = {
    enabled: true,
    blockPopups: true,
    lastUserGestureAt: 0,
    blocked: 0,
    reportTimer: null
  };

  const GESTURE_WINDOW_MS = 1500;
  const SUSPICIOUS_TLDS = /(?:\.|^)(xyz|top|click|cfd|sbs|cam|buzz|quest|monster|lol|icu|live|work|support|site|online|space)(?:\/|$)/i;

  function markGesture() {
    state.lastUserGestureAt = Date.now();
  }

  ["pointerdown", "mousedown", "touchstart", "keydown", "click"].forEach((evt) => {
    window.addEventListener(evt, markGesture, { capture: true, passive: true });
  });

  function hasRecentGesture() {
    return Date.now() - state.lastUserGestureAt <= GESTURE_WINDOW_MS;
  }

  function sameOrigin(url) {
    try {
      const u = new URL(url, location.href);
      return u.origin === location.origin;
    } catch (_) {
      return false;
    }
  }

  function isSuspiciousUrl(url) {
    if (!url) return false;
    let u;
    try {
      u = new URL(url, location.href);
    } catch (_) {
      return true;
    }
    if (u.protocol === "javascript:" || u.protocol === "data:") return true;
    const full = u.href.toLowerCase();
    if (SUSPICIOUS_TLDS.test(full)) return true;
    if (/[?&](redirect|redir|url|target|dest|destination|click|adurl)=https?:/i.test(full)) return true;
    return false;
  }

  function shouldBlockNavigation(targetUrl, kind) {
    if (!state.enabled || !state.blockPopups) return false;
    const url = String(targetUrl || "");
    if (!url) return false;

    if (sameOrigin(url)) return false;

    if (hasRecentGesture() && !isSuspiciousUrl(url)) return false;

    if (!hasRecentGesture()) return true;
    if (isSuspiciousUrl(url)) return true;

    if (kind === "popup") return !hasRecentGesture() || isSuspiciousUrl(url);
    return false;
  }

  function reportBlocked() {
    state.blocked++;
    if (state.reportTimer) return;
    state.reportTimer = setTimeout(() => {
      const count = state.blocked;
      state.blocked = 0;
      state.reportTimer = null;
      try {
        window.postMessage({ __tubeshield__: true, type: "popupBlocked", count }, "*");
      } catch (_) {}
    }, 500);
  }

  function wrapWindowOpen() {
    const original = window.open;
    if (typeof original !== "function") return;
    window.open = function (...args) {
      const target = args[0];
      if (shouldBlockNavigation(target, "popup")) {
        reportBlocked();
        return null;
      }
      return original.apply(this, args);
    };
    try { window.open.__tubeshieldWrapped = true; } catch (_) {}
  }

  function wrapLocationAssign() {
    try {
      const loc = window.location;
      const origAssign = loc.assign && loc.assign.bind(loc);
      const origReplace = loc.replace && loc.replace.bind(loc);

      if (origAssign) {
        loc.assign = function (url) {
          if (shouldBlockNavigation(url, "assign")) {
            reportBlocked();
            return;
          }
          return origAssign(url);
        };
      }

      if (origReplace) {
        loc.replace = function (url) {
          if (shouldBlockNavigation(url, "replace")) {
            reportBlocked();
            return;
          }
          return origReplace(url);
        };
      }
    } catch (_) {
    }
  }

  function blockClickHijack(e) {
    if (!state.enabled || !state.blockPopups) return;
    if (hasRecentGesture()) return; // real click; let other logic decide
    const a = e.target && e.target.closest ? e.target.closest("a[href]") : null;
    if (!a) return;
    const href = a.getAttribute("href") || a.href;
    if (shouldBlockNavigation(href, "click")) {
      e.preventDefault();
      e.stopImmediatePropagation();
      reportBlocked();
    }
  }

  function initFromSettings() {
    window.addEventListener("message", (event) => {
      const d = event && event.data;
      if (!d || d.__tubeshield__ !== true) return;
      if (d.type === "settings") {
        state.enabled = d.enabled !== false;
        state.blockPopups = d.blockPopups !== false;
      }
    });
  }

  function init() {
    initFromSettings();
    wrapWindowOpen();
    wrapLocationAssign();
    document.addEventListener("click", blockClickHijack, { capture: true });
  }

  init();
})();
