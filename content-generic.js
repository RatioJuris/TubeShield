(() => {
  "use strict";

  const SELECTORS = [
    "[id^='google_ads']",
    "[id*='google_ads']",
    "[id^='div-gpt-ad']",
    "[class^='ad-']",
    "[class$='-ad']",
    "[class*=' ad-']",
    "[class*='-ads-']",
    "[class*=' ads-']",
    "[class*='advertisement']",
    "[class*='ad-container']",
    "[class*='ad_container']",
    "[class*='ad-slot']",
    "[class*='adslot']",
    "[class*='banner-ad']",
    "[class*='sponsored']",
    "[aria-label='Advertisement']",
    "[aria-label='Advertisements']",
    "iframe[src*='doubleclick.net']",
    "iframe[src*='googlesyndication.com']",
    "iframe[src*='adservice.google']",
    "iframe[src*='amazon-adsystem.com']",
    "iframe[src*='taboola.com']",
    "iframe[src*='outbrain.com']",
    "iframe[src*='criteo']",
    "iframe[id^='google_ads_iframe']",
    "ins.adsbygoogle",
    ".adsbygoogle",
    "ytd-display-ad-renderer",
    ".video-ads",
    ".ad-banner",
    ".ad-banner-container",
    ".ad-overlay",
    ".ad-wrapper",
    ".ads-wrapper",
    ".advert",
    ".advert-banner",
    ".advertisement",
    "#ad",
    "#ads",
    "#advert",
    "#advertisement",
    "#banner-ad",
    ".dfp-ad",
    ".gpt-ad",
    ".pub_300x250",
    ".pub_300x250m",
    ".pub_728x90"
  ];

  const COUNT_COOLDOWN_MS = 5000;
  const SUSPICIOUS_TLDS = /(?:\.|^)(xyz|top|click|cfd|sbs|cam|buzz|quest|monster|lol|icu|live|work|support|site|online|space)(?:\/|$)/i;

  let enabled = true;
  let blockPopups = true;
  let scheduled = false;
  let lastCountAt = 0;
  let hiddenCount = 0;
  let popupBlockedCount = 0;
  const handled = new WeakSet();
  const neutralized = new WeakSet();

  function postSettingsToMain() {
    try {
      window.postMessage({ __tubeshield__: true, type: "settings", enabled, blockPopups }, "*");
    } catch (_) {}
  }

  function refreshSetting() {
    try {
      chrome.storage.local.get({ cosmeticAdBlocking: true, popupBlocking: true }, (data) => {
        enabled = data && data.cosmeticAdBlocking !== false;
        blockPopups = data && data.popupBlocking !== false;
        postSettingsToMain();
      });
    } catch (_) {}
  }

  refreshSetting();
  try {
    chrome.storage.onChanged.addListener((changes, area) => {
      if (area !== "local") return;
      if (changes.cosmeticAdBlocking || changes.popupBlocking) refreshSetting();
    });
  } catch (_) {}

  window.addEventListener("message", (event) => {
    if (event.source !== window) return;
    const d = event && event.data;
    if (!d || d.__tubeshield__ !== true) return;
    if (d.type === "popupBlocked") {
      const n = Number(d.count) || 0;
      if (n > 0) {
        popupBlockedCount += n;
        report(0, n);
      }
    }
  });

  function report(cosmeticCount, popupCount) {
    const now = Date.now();
    const total = (Number(cosmeticCount) || 0) + (Number(popupCount) || 0);
    if (total <= 0 || now - lastCountAt < COUNT_COOLDOWN_MS) return;
    lastCountAt = now;
    try {
      chrome.runtime.sendMessage({ type: "adBlocked", count: Math.max(1, total | 0) }).catch(() => {});
    } catch (_) {}
  }

  function safeGetStyle(el) {
    try { return getComputedStyle(el); } catch (_) { return null; }
  }

  function isHuge(el, rect) {
    const tag = (el.tagName || "").toLowerCase();
    if (tag === "html" || tag === "body" || tag === "main") return true;
    if (rect && rect.width > 1400 && rect.height > 1400) return true;
    return false;
  }

  function hide(el, reason) {
    if (!el || handled.has(el)) return;
    try {
      const rect = el.getBoundingClientRect ? el.getBoundingClientRect() : null;
      if (isHuge(el, rect) && reason !== "iframe") return;
      el.style.setProperty("display", "none", "important");
      el.style.setProperty("visibility", "hidden", "important");
      el.style.setProperty("pointer-events", "none", "important");
      handled.add(el);
      hiddenCount++;
      return true;
    } catch (_) {
      return false;
    }
  }

  function isAdIframe(el) {
    if (!el || el.tagName !== "IFRAME") return false;
    const src = (el.getAttribute("src") || "") + " " + (el.getAttribute("data-src") || "");
    return /doubleclick\.|googlesyndication\.|googleadservices\.|adservice\.google|amazon-adsystem\.|taboola\.|outbrain\.|criteo|adnxs|pubmatic|rubiconproject|moatads|adsystem|adserver|popcash|popads|propeller|exoclick|trafficjunky|juicyads/i.test(src);
  }

  function isSuspiciousUrl(url) {
    if (!url) return false;
    let u;
    try { u = new URL(url, location.href); } catch (_) { return true; }
    if (u.protocol === "javascript:" || u.protocol === "data:") return true;
    const full = u.href.toLowerCase();
    if (SUSPICIOUS_TLDS.test(full)) return true;
    if (/[?&](redirect|redir|url|target|dest|destination|click|adurl|clk)=https?:/i.test(full)) return true;
    return false;
  }

  function neutralizeOverlay(el) {
    if (!el || neutralized.has(el) || handled.has(el)) return false;
    const style = safeGetStyle(el);
    if (!style) return false;

    const pos = style.position;
    if (pos !== "fixed" && pos !== "absolute" && pos !== "sticky") return false;
    const z = parseInt(style.zIndex || "0", 10) || 0;
    if (z < 1000 && pos !== "fixed") return false;

    const rect = el.getBoundingClientRect ? el.getBoundingClientRect() : null;
    if (!rect) return false;
    const vw = Math.max(document.documentElement.clientWidth || 0, window.innerWidth || 0);
    const vh = Math.max(document.documentElement.clientHeight || 0, window.innerHeight || 0);
    if (vw <= 0 || vh <= 0) return false;

    const areaRatio = (rect.width * rect.height) / (vw * vh);
    const coversViewport = rect.width >= vw * 0.85 && rect.height >= vh * 0.6;
    const giant = areaRatio > 0.45;
    if (!coversViewport && !giant) return false;

    const bg = style.backgroundColor || "";
    const opacity = parseFloat(style.opacity || "1");
    const pointerEvents = style.pointerEvents || "";
    const transparent = bg === "rgba(0, 0, 0, 0)" || bg === "transparent" || opacity <= 0.08;
    const hasSuspiciousLink = !!el.querySelector && !!el.querySelector("a[href*='http']");
    const onclick = el.getAttribute && (el.getAttribute("onclick") || el.getAttribute("data-href") || el.getAttribute("data-url"));
    const roleDialog = (el.getAttribute && (el.getAttribute("role") === "dialog" || el.getAttribute("aria-modal") === "true"));
    if (roleDialog && !transparent) return false;

    let suspiciousLinkFound = false;
    if (hasSuspiciousLink) {
      const links = el.querySelectorAll("a[href]");
      for (const a of links) {
        const href = a.getAttribute("href") || a.href || "";
        if (href && !sameOrigin(href) && isSuspiciousUrl(href)) {
          suspiciousLinkFound = true;
          break;
        }
      }
    }

    const looksClickjack = transparent || pointerEvents !== "none" || suspiciousLinkFound || !!onclick;
    if (!looksClickjack) return false;

    try {
      el.style.setProperty("pointer-events", "none", "important");
      if (transparent || suspiciousLinkFound || !!onclick) {
        el.style.setProperty("display", "none", "important");
        el.style.setProperty("visibility", "hidden", "important");
      }
      neutralized.add(el);
      return true;
    } catch (_) {
      return false;
    }
  }

  function sameOrigin(url) {
    try { return new URL(url, location.href).origin === location.origin; } catch (_) { return false; }
  }

  function stripForcedTargetBlank() {
    const links = document.querySelectorAll("a[target='_blank'][href], a[target='_new'][href]");
    for (const a of links) {
      const href = a.getAttribute("href") || "";
      if (!href || sameOrigin(href)) continue;
      if (isSuspiciousUrl(href)) {
        a.setAttribute("rel", "noopener noreferrer");
        a.removeAttribute("target");
      }
    }
  }

  function scan() {
    if (!enabled && !blockPopups) return;
    let newly = 0;

    if (enabled) {
      for (const sel of SELECTORS) {
        let nodes;
        try { nodes = document.querySelectorAll(sel); } catch (_) { continue; }
        for (const el of nodes) {
          if (handled.has(el)) continue;
          if ((sel === "[class^='ad-']" || sel === "[class$='-ad']" || sel === "[class*=' ad-']")) {
            const r = el.getBoundingClientRect ? el.getBoundingClientRect() : null;
            if (r && r.width > 1000 && r.height > 600) continue;
          }
          if (hide(el, "selector")) newly++;
        }
      }

      const iframes = document.getElementsByTagName("iframe");
      for (const frame of iframes) {
        if (handled.has(frame)) continue;
        if (isAdIframe(frame)) {
          if (hide(frame, "iframe")) newly++;
        }
      }
    }

    if (blockPopups) {
      const candidates = document.querySelectorAll("div,section,aside,a,span");
      let checked = 0;
      for (const el of candidates) {
        if (checked++ > 2500) break; // safety cap per scan
        if (neutralizeOverlay(el)) newly++;
      }
      stripForcedTargetBlank();
    }

    if (newly > 0) report(newly, 0);
  }

  function schedule() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(() => {
      scheduled = false;
      scan();
    });
  }

  function init() {
    postSettingsToMain();
    scan();
    const obs = new MutationObserver(schedule);
    const root = document.documentElement || document.body;
    if (root) {
      obs.observe(root, { childList: true, subtree: true, attributes: true, attributeFilter: ["class", "id", "src", "style", "href", "target"] });
    }
    setInterval(scan, 1500);
  }

  if (document.documentElement || document.body) {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", init, { once: true });
    } else {
      init();
    }
  } else {
    const wait = new MutationObserver((_, o) => {
      if (document.documentElement) {
        o.disconnect();
        init();
      }
    });
    wait.observe(document, { childList: true, subtree: true });
  }
})();
