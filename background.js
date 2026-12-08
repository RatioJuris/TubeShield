"use strict";

const AD_RULE_BASE = 1000;
const CUSTOM_RULE_BASE = 100000;
const MAX_SITE_RULES = 2000;
const MAX_AD_RULES = 5000;
const MAX_REMOTE_DOMAINS = 4000;

const EXPLICIT_AD_NETWORK_DOMAINS = [
  "exoclick.com",
  "exosrv.com",
  "exdynsrv.com",
  "realsrv.com",
  "trafficjunky.net",
  "trafficjunky.com",
  "tjstatic.com",
  "ads.trafficjunky.net",
  "juicyads.com",
  "juicyads.me",
  "juicyads.net",
  "jads.co",
  "poweredby.jads.co",
  "jsmcrptjmp.com",
  "jsmcrpu.com",
  "jsmpus.com",
  "trafficstars.com",
  "ts-static.com",
  "tsyndicate.com",
  "twinred.com",
  "twinrdsrv.com",
  "ero-advertising.com",
  "eroadvertising.com",
  "plugrush.com",
  "pr-static.com",
  "popads.net",
  "c1.popads.net",
  "c2.popads.net",
  "popcash.net",
  "dcba.popcash.net",
  "adsterra.com",
  "adsterratech.com",
  "highperformanceformat.com",
  "topcreativeformat.com",
  "propellerads.com",
  "propellerclick.com",
  "onclkds.com",
  "pushame.com",
  "hilltopads.com",
  "hilltopads.net",
  "clickadu.com",
  "clickadupartners.com",
  "ad-maven.com",
  "admaven.com",
  "dolohen.com",
  "kadam.net",
  "kadam.ru",
  "magsrv.com",
  "adcash.com",
  "a-ads.com",
  "bidvertiser.com",
  "trkcliq.com"
];

const DEFAULT_REMOTE_BLOCKLISTS = [
  "https://pgl.yoyo.org/adservers/serverlist.php?hostformat=nohtml&showintro=0&mimetype=plaintext"
];

const AD_BLOCK_FILTERS = [
  "doubleclick.net/",
  "googlesyndication.com/",
  "googleadservices.com/",
  "adservice.google.com/",
  "pagead2.googlesyndication.com/",
  "tpc.googlesyndication.com/",
  "securepubads.g.doubleclick.net/",
  "pubads.g.doubleclick.net/",
  "imasdk.googleapis.com/",
  "ad-delivery.net/",
  "adnxs.com/",
  "adsrvr.org/",
  "advertising.com/",
  "amazon-adsystem.com/",
  "moatads.com/",
  "2mdn.net/",
  "adform.net/",
  "adition.com/",
  "adnxs-simple.com/",
  "adroll.com/",
  "adsafeprotected.com/",
  "adserver.com/",
  "adsystem.com/",
  "adtechus.com/",
  "advertising.yahoo.com/",
  "adzerk.net/",
  "bidswitch.net/",
  "casalemedia.com/",
  "contextweb.com/",
  "criteo.com/",
  "criteo.net/",
  "demdex.net/",
  "dotomi.com/",
  "doubleverify.com/",
  "eyeota.net/",
  "indexww.com/",
  "innovid.com/",
  "lijit.com/",
  "mathtag.com/",
  "media.net/",
  "omtrdc.net/",
  "openx.net/",
  "outbrain.com/",
  "pubmatic.com/",
  "quantserve.com/",
  "rubiconproject.com/",
  "scorecardresearch.com/",
  "serving-sys.com/",
  "sharethrough.com/",
  "smartadserver.com/",
  "spotxchange.com/",
  "springserve.com/",
  "stickyadstv.com/",
  "taboola.com/",
  "tapad.com/",
  "teads.tv/",
  "tremorhub.com/",
  "turn.com/",
  "undertone.com/",
  "vidazoo.com/",
  "yieldmo.com/",
  "propellerads.com/",
  "propeller-tracking.com/",
  "propellerclick.com/",
  "onclkds.com/",
  "exoclick.com/",
  "exosrv.com/",
  "exdynsrv.com/",
  "realsrv.com/",
  "trafficjunky.net/",
  "trafficjunky.com/",
  "tjstatic.com/",
  "juicyads.com/",
  "juicyads.me/",
  "juicyads.net/",
  "jads.co/",
  "poweredby.jads.co/",
  "jsmcrptjmp.com/",
  "jsmcrpu.com/",
  "jsmpus.com/",
  "trafficstars.com/",
  "ts-static.com/",
  "tsyndicate.com/",
  "twinred.com/",
  "twinrdsrv.com/",
  "magsrv.com/",
  "onclicka.com/",
  "onclickads.net/",
  "pushame.com/",
  "pushance.com/",
  "hilltopads.net/",
  "hilltopads.com/",
  "adcash.com/",
  "adsterra.com/",
  "adsterratech.com/",
  "highperformanceformat.com/",
  "topcreativeformat.com/",
  "a-ads.com/",
  "clickadu.com/",
  "clickadupartners.com/",
  "ad-maven.com/",
  "admaven.com/",
  "dolohen.com/",
  "kadam.net/",
  "kadam.ru/",
  "bidvertiser.com/",
  "ero-advertising.com/",
  "eroadvertising.com/",
  "plugrush.com/",
  "pr-static.com/",
  "trkcliq.com/",
  "popads.net/",
  "popcash.net/",
  "livejasmin.com/ads",
  "stripchat.com/api/front/models",
  "twitch.tv/ads/",
  "ttvnw.net/v1/playlist/*adformat",
  "dailymotion.com/ad/",
  "vimeo.com/ads/"
];

const DEFAULT_BLOCKED_SITES = [
  "youtube.com",
  "vimeo.com",
  "dailymotion.com",
  "twitch.tv"
];

const DEFAULTS = {
  blockedSites: [...DEFAULT_BLOCKED_SITES],
  youtubeAdBlocking: true,
  networkAdBlocking: true,
  cosmeticAdBlocking: true,
  popupBlocking: true,
  blockSitesEnabled: false,
  remoteBlocklists: [...DEFAULT_REMOTE_BLOCKLISTS],
  remoteBlocklistEnabled: false,
  remoteDomains: [],
  remoteBlocklistsLastSync: 0,
  stats: {
    adsBlocked: 0,
    networkAdsBlocked: 0,
    lastBlockedAt: 0
  }
};

function normalizeStats(raw) {
  const ads = Number(raw && raw.adsBlocked);
  const net = Number(raw && raw.networkAdsBlocked);
  const last = Number(raw && raw.lastBlockedAt);

  return {
    adsBlocked: Number.isFinite(ads) && ads > 0 ? Math.floor(ads) : 0,
    networkAdsBlocked: Number.isFinite(net) && net > 0 ? Math.floor(net) : 0,
    lastBlockedAt: Number.isFinite(last) && last > 0 ? Math.floor(last) : 0
  };
}

function normalizeStringList(list, maxItems) {
  const out = [];
  const seen = new Set();
  for (const raw of Array.isArray(list) ? list : []) {
    const v = String(raw || "").trim();
    if (!v || seen.has(v)) continue;
    seen.add(v);
    out.push(v);
    if (out.length >= maxItems) break;
  }
  return out;
}

function snapshot(data) {
  return {
    blockedSites: Array.isArray(data.blockedSites) ? [...data.blockedSites] : [],
    youtubeAdBlocking: data.youtubeAdBlocking !== false,
    networkAdBlocking: data.networkAdBlocking !== false,
    cosmeticAdBlocking: data.cosmeticAdBlocking !== false,
    popupBlocking: data.popupBlocking !== false,
    blockSitesEnabled: data.blockSitesEnabled === true,
    remoteBlocklists: Array.isArray(data.remoteBlocklists) ? [...data.remoteBlocklists] : [],
    remoteBlocklistEnabled: data.remoteBlocklistEnabled === true,
    remoteDomainsCount: Array.isArray(data.remoteDomains) ? data.remoteDomains.length : 0,
    remoteBlocklistsLastSync: Number(data.remoteBlocklistsLastSync) || 0,
    stats: normalizeStats(data.stats),
    defaults: {
      blockedSites: [...DEFAULT_BLOCKED_SITES],
      youtubeAdBlocking: true,
      networkAdBlocking: true,
      cosmeticAdBlocking: true,
      popupBlocking: true,
      blockSitesEnabled: false,
      remoteBlocklists: [...DEFAULT_REMOTE_BLOCKLISTS],
      remoteBlocklistEnabled: false
    }
  };
}

async function ensureDefaults() {
  const stored = await chrome.storage.local.get(null);

  const data = {
    blockedSites: Array.isArray(stored.blockedSites)
      ? stored.blockedSites
      : [...DEFAULT_BLOCKED_SITES],
    youtubeAdBlocking: typeof stored.youtubeAdBlocking === "boolean"
      ? stored.youtubeAdBlocking
      : true,
    networkAdBlocking: typeof stored.networkAdBlocking === "boolean"
      ? stored.networkAdBlocking
      : true,
    cosmeticAdBlocking: typeof stored.cosmeticAdBlocking === "boolean"
      ? stored.cosmeticAdBlocking
      : true,
    popupBlocking: typeof stored.popupBlocking === "boolean"
      ? stored.popupBlocking
      : true,
    blockSitesEnabled: typeof stored.blockSitesEnabled === "boolean"
      ? stored.blockSitesEnabled
      : false,
    remoteBlocklists: Array.isArray(stored.remoteBlocklists)
      ? normalizeStringList(stored.remoteBlocklists, 20)
      : [...DEFAULT_REMOTE_BLOCKLISTS],
    remoteBlocklistEnabled: typeof stored.remoteBlocklistEnabled === "boolean"
      ? stored.remoteBlocklistEnabled
      : false,
    remoteDomains: Array.isArray(stored.remoteDomains)
      ? normalizeStringList(stored.remoteDomains, MAX_REMOTE_DOMAINS)
      : [],
    remoteBlocklistsLastSync: Number(stored.remoteBlocklistsLastSync) || 0,
    stats: normalizeStats(stored.stats)
  };

  const previous = {
    blockedSites: stored.blockedSites,
    youtubeAdBlocking: stored.youtubeAdBlocking,
    networkAdBlocking: stored.networkAdBlocking,
    cosmeticAdBlocking: stored.cosmeticAdBlocking,
    popupBlocking: stored.popupBlocking,
    blockSitesEnabled: stored.blockSitesEnabled,
    remoteBlocklists: stored.remoteBlocklists,
    remoteBlocklistEnabled: stored.remoteBlocklistEnabled,
    remoteDomains: stored.remoteDomains,
    remoteBlocklistsLastSync: stored.remoteBlocklistsLastSync,
    stats: stored.stats
  };

  if (JSON.stringify(previous) !== JSON.stringify(data)) {
    await chrome.storage.local.set(data);
  }

  return data;
}

function toUrlFilter(value) {
  let pattern = String(value || "").trim();
  if (!pattern) return "";

  try {
    if (/^[a-z][a-z0-9+.-]*:\/\//i.test(pattern)) {
      const u = new URL(pattern);
      pattern = u.hostname + (u.pathname && u.pathname !== "/" ? u.pathname : "");
    }
  } catch (_) {}

  pattern = pattern
    .replace(/^https?:\/\//i, "")
    .replace(/^www\./i, "")
    .replace(/^\|\|/, "")
    .replace(/^\*\:\/\//i, "")
    .replace(/\s+/g, "")
    .replace(/\/+$/, "");

  pattern = pattern.replace(/:(\d+)(?=\/|$)/, "");
  pattern = pattern.split(/[?#]/)[0];

  if (!pattern || /[\\]/.test(pattern)) return "";
  if (!/^(?:\*\.)?[a-z0-9*.-]+(?::\d+)?(?:\/[a-z0-9._~%/*:-]*)?$/i.test(pattern)) return "";

  if (!pattern.includes("/")) pattern += "/";
  return pattern;
}

function normalizeSiteList(list) {
  const seen = new Set();
  const filters = [];
  for (const raw of Array.isArray(list) ? list : []) {
    const filter = toUrlFilter(raw);
    if (!filter || seen.has(filter)) continue;
    seen.add(filter);
    filters.push(filter);
    if (filters.length >= MAX_SITE_RULES) break;
  }
  return filters;
}

function normalizeDomain(domain) {
  let d = String(domain || "").trim().toLowerCase();
  if (!d) return "";
  d = d.replace(/^\|\|/, "").replace(/\^$/, "").replace(/^https?:\/\//, "").replace(/^www\./, "");
  d = d.split(/[\/?#]/)[0].replace(/:\d+$/, "").replace(/\.$/, "");
  if (!d || d.includes("*") || !/^[a-z0-9.-]+$/.test(d)) return "";
  if (!d.includes(".") || d.length < 4) return "";
  return d;
}

function parseBlocklistText(text) {
  const out = [];
  const lines = String(text || "").split(/\r?\n/);
  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#") || line.startsWith("!") || line.startsWith("[") || line.startsWith("@@")) continue;

    let domain = "";

    const hostMatch = line.match(/^(?:0\.0\.0\.0|127\.0\.0\.1|::1|::)\s+([a-z0-9.-]+)\s*$/i);
    if (hostMatch) {
      domain = hostMatch[1];
    } else if (line.startsWith("||")) {
      domain = line.slice(2).split("^")[0].split("/")[0];
    } else if (!line.includes(" ") && !line.includes(":") && /^[a-z0-9.-]+$/i.test(line)) {
      domain = line;
    } else if (/^domain=/i.test(line)) {
      domain = line.replace(/^domain=/i, "");
    } else {
      continue;
    }

    const normalized = normalizeDomain(domain);
    if (normalized) out.push(normalized);
  }
  return out;
}

async function fetchRemoteBlocklists(urls) {
  const domains = [];
  const seen = new Set();
  const sources = normalizeStringList(urls, 20);
  for (const url of sources) {
    let text = "";
    try {
      const res = await fetch(url, { cache: "no-store", credentials: "omit" });
      if (!res.ok) continue;
      text = await res.text();
    } catch (_) {
      continue;
    }
    for (const d of parseBlocklistText(text)) {
      if (seen.has(d)) continue;
      seen.add(d);
      domains.push(d);
      if (domains.length >= MAX_REMOTE_DOMAINS) return domains;
    }
  }
  return domains;
}

function buildAdRules(remoteDomains) {
  const rules = [];
  let id = AD_RULE_BASE;
  const resourceTypes = [
    "script",
    "image",
    "xmlhttprequest",
    "sub_frame",
    "media",
    "font",
    "ping",
    "other"
  ];
  const excludedInitiatorDomains = [
    "youtube.com",
    "www.youtube.com",
    "m.youtube.com",
    "music.youtube.com",
    "youtube-nocookie.com",
    "www.youtube-nocookie.com"
  ];
  const seen = new Set();

  const addFilter = (filter) => {
    const f = String(filter || "").trim();
    if (!f || seen.has(f) || rules.length >= MAX_AD_RULES) return;
    seen.add(f);
    rules.push({
      id: id++,
      priority: 1,
      action: { type: "block" },
      condition: { urlFilter: `||${f}`, resourceTypes, excludedInitiatorDomains }
    });
  };

  for (const raw of AD_BLOCK_FILTERS) addFilter(raw);
  for (const d of EXPLICIT_AD_NETWORK_DOMAINS) addFilter(`${normalizeDomain(d)}/`);
  for (const d of Array.isArray(remoteDomains) ? remoteDomains : []) addFilter(`${normalizeDomain(d)}/`);

  return rules;
}

async function rebuildRules(data) {
  const settings = data || (await ensureDefaults());
  const existing = await chrome.declarativeNetRequest.getDynamicRules();

  const removeRuleIds = existing
    .filter(rule => rule.id >= AD_RULE_BASE)
    .map(rule => rule.id);

  const addRules = [];

  if (settings.networkAdBlocking !== false) {
    const remoteDomains = settings.remoteBlocklistEnabled ? (settings.remoteDomains || []) : [];
    addRules.push(...buildAdRules(remoteDomains));
  }

  if (settings.blockSitesEnabled) {
    let id = CUSTOM_RULE_BASE;
    for (const filter of normalizeSiteList(settings.blockedSites)) {
      addRules.push({
        id: id++,
        priority: 2,
        action: { type: "block" },
        condition: {
          urlFilter: `||${filter}`,
          resourceTypes: ["main_frame", "sub_frame"]
        }
      });
    }
  }

  await chrome.declarativeNetRequest.updateDynamicRules({
    removeRuleIds,
    addRules
  });
}

async function addAdStats(delta, networkDelta) {
  const data = await chrome.storage.local.get({ stats: { ...DEFAULTS.stats } });
  const stats = normalizeStats(data.stats);
  const change = Number(delta);
  const netChange = Number(networkDelta);
  const step = Number.isFinite(change) ? Math.max(0, Math.floor(change)) : 0;
  const netStep = Number.isFinite(netChange) ? Math.max(0, Math.floor(netChange)) : 0;

  stats.adsBlocked = Math.max(0, stats.adsBlocked + step);
  stats.networkAdsBlocked = Math.max(0, stats.networkAdsBlocked + netStep);
  if (step > 0 || netStep > 0) stats.lastBlockedAt = Date.now();
  await chrome.storage.local.set({ stats });
}

async function syncRemoteBlocklists(force) {
  const data = await ensureDefaults();
  const enabled = data.remoteBlocklistEnabled === true;
  const urls = Array.isArray(data.remoteBlocklists) ? data.remoteBlocklists : [];
  const last = Number(data.remoteBlocklistsLastSync) || 0;
  const stale = !last || (Date.now() - last) > 24 * 60 * 60 * 1000;
  if (!enabled || urls.length === 0) return { ok: false, reason: "disabled-or-empty", count: 0 };
  if (!force && !stale) return { ok: true, reason: "fresh", count: (data.remoteDomains || []).length };

  const remoteDomains = await fetchRemoteBlocklists(urls);
  await chrome.storage.local.set({
    remoteDomains,
    remoteBlocklistsLastSync: Date.now()
  });
  await rebuildRules();
  return { ok: true, reason: "synced", count: remoteDomains.length };
}

chrome.runtime.onInstalled.addListener(async () => {
  const data = await ensureDefaults();
  await rebuildRules(data);
  syncRemoteBlocklists(false).catch(() => {});
});

chrome.runtime.onStartup.addListener(async () => {
  const data = await ensureDefaults();
  await rebuildRules(data);
  syncRemoteBlocklists(false).catch(() => {});
});

chrome.storage.onChanged.addListener((changes, area) => {
  if (area !== "local") return;
  if (
    changes.blockedSites ||
    changes.blockSitesEnabled ||
    changes.networkAdBlocking ||
    changes.remoteBlocklistEnabled ||
    changes.remoteDomains
  ) {
    rebuildRules().catch(() => {});
  }
});

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message?.type === "adBlocked") {
    addAdStats(message.count, 0)
      .then(() => sendResponse({ ok: true }))
      .catch(() => sendResponse({ ok: false }));
    return true;
  }

  if (message?.type === "networkAdBlocked") {
    addAdStats(0, message.count)
      .then(() => sendResponse({ ok: true }))
      .catch(() => sendResponse({ ok: false }));
    return true;
  }

  if (message?.type === "getSettings") {
    ensureDefaults()
      .then(data => sendResponse(snapshot(data)))
      .catch(() => sendResponse(null));
    return true;
  }

  if (message?.type === "getStats") {
    chrome.storage.local
      .get({ stats: { ...DEFAULTS.stats } })
      .then(data => sendResponse(normalizeStats(data.stats)));
    return true;
  }

  if (message?.type === "resetStats") {
    chrome.storage.local
      .set({ stats: { ...DEFAULTS.stats } })
      .then(() => sendResponse({ ok: true }));
    return true;
  }

  if (message?.type === "syncRemoteBlocklists") {
    syncRemoteBlocklists(true)
      .then(result => sendResponse({ ok: true, ...result }))
      .catch(err => sendResponse({ ok: false, error: String(err && err.message || err) }));
    return true;
  }
});

