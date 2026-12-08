const blockedSites = document.getElementById("blockedSites");
const youtubeAdBlocking = document.getElementById("youtubeAdBlocking");
const networkAdBlocking = document.getElementById("networkAdBlocking");
const cosmeticAdBlocking = document.getElementById("cosmeticAdBlocking");
const popupBlocking = document.getElementById("popupBlocking");
const remoteBlocklistEnabled = document.getElementById("remoteBlocklistEnabled");
const remoteBlocklists = document.getElementById("remoteBlocklists");
const syncStatus = document.getElementById("syncStatus");
const blockSitesEnabled = document.getElementById("blockSitesEnabled");
const status = document.getElementById("status");

function getSiteCount() {
  return [...new Set(
    blockedSites.value
      .split(/\r?\n/)
      .map(value => value.trim())
      .filter(Boolean)
  )].length;
}

async function load() {
  const data = await chrome.runtime.sendMessage({ type: "getSettings" });

  if (!data) return;

  blockedSites.value = (data.blockedSites || []).join("\n");
  youtubeAdBlocking.checked = data.youtubeAdBlocking !== false;
  networkAdBlocking.checked = data.networkAdBlocking !== false;
  cosmeticAdBlocking.checked = data.cosmeticAdBlocking !== false;
  popupBlocking.checked = data.popupBlocking !== false;
  if (remoteBlocklistEnabled) remoteBlocklistEnabled.checked = data.remoteBlocklistEnabled === true;
  if (remoteBlocklists) remoteBlocklists.value = (data.remoteBlocklists || (data.defaults && data.defaults.remoteBlocklists) || []).join("\n");
  blockSitesEnabled.checked = data.blockSitesEnabled === true;
  updateSyncStatus(data);

  await loadStats();
}

function updateSyncStatus(data) {
  if (!syncStatus) return;
  const count = Number(data?.remoteDomainsCount || 0);
  const ts = Number(data?.remoteBlocklistsLastSync || 0);
  const when = ts ? new Date(ts).toLocaleString() : "never";
  syncStatus.textContent = "Remote domains loaded: " + count.toLocaleString() + " | Last sync: " + when;
}

async function save() {
  const list = [...new Set(
    blockedSites.value
      .split(/\r?\n/)
      .map(value => value.trim())
      .filter(Boolean)
  )];

  const remoteList = remoteBlocklists ? [...new Set(
    remoteBlocklists.value
      .split(/\r?\n/)
      .map(value => value.trim())
      .filter(Boolean)
  )] : [];

  await chrome.storage.local.set({
    blockedSites: list,
    youtubeAdBlocking: youtubeAdBlocking.checked,
    networkAdBlocking: networkAdBlocking.checked,
    cosmeticAdBlocking: cosmeticAdBlocking.checked,
    popupBlocking: popupBlocking.checked,
    remoteBlocklistEnabled: remoteBlocklistEnabled ? remoteBlocklistEnabled.checked : false,
    remoteBlocklists: remoteList,
    blockSitesEnabled: blockSitesEnabled.checked
  });

  blockedSites.value = list.join("\n");
  if (remoteBlocklists) remoteBlocklists.value = remoteList.join("\n");

  status.textContent = "Settings saved.";
  setTimeout(() => {
    status.textContent = "";
  }, 1800);

  await loadStats();
}

async function restoreDefaults() {
  const data = await chrome.runtime.sendMessage({ type: "getSettings" });
  const defaults = data?.defaults?.blockedSites || [];
  const defaultRemote = data?.defaults?.remoteBlocklists || [];

  blockedSites.value = defaults.join("\n");
  youtubeAdBlocking.checked = true;
  networkAdBlocking.checked = true;
  cosmeticAdBlocking.checked = true;
  popupBlocking.checked = true;
  if (remoteBlocklistEnabled) remoteBlocklistEnabled.checked = false;
  if (remoteBlocklists) remoteBlocklists.value = defaultRemote.join("\n");
  blockSitesEnabled.checked = false;

  await chrome.storage.local.set({
    blockedSites: [...defaults],
    youtubeAdBlocking: true,
    networkAdBlocking: true,
    cosmeticAdBlocking: true,
    popupBlocking: true,
    remoteBlocklistEnabled: false,
    remoteBlocklists: [...defaultRemote],
    blockSitesEnabled: false
  });

  status.textContent = "Default settings restored.";
  setTimeout(() => {
    status.textContent = "";
  }, 1800);

  await loadStats();
}

async function loadStats() {
  const data = await chrome.runtime.sendMessage({ type: "getSettings" });

  const ads = Number(data?.stats?.adsBlocked || 0);
  const net = Number(data?.stats?.networkAdsBlocked || 0);
  const siteCount = getSiteCount();

  document.getElementById("ads").textContent = ads.toLocaleString();
  const netEl = document.getElementById("netads");
  if (netEl) netEl.textContent = net.toLocaleString();
  document.getElementById("sites").textContent = siteCount.toLocaleString();
  document.getElementById("total").textContent = (ads + net).toLocaleString();
}

document.getElementById("save").addEventListener("click", save);
document.getElementById("restore").addEventListener("click", restoreDefaults);

document.getElementById("resetStats").addEventListener("click", async () => {
  await chrome.runtime.sendMessage({
    type: "resetStats"
  });

  await loadStats();
});

document.getElementById("syncBlocklists")?.addEventListener("click", async () => {
  if (syncStatus) syncStatus.textContent = "Syncing blocklists...";
  await save();
  const result = await chrome.runtime.sendMessage({ type: "syncRemoteBlocklists" });
  if (result && result.ok) {
    if (syncStatus) syncStatus.textContent = "Sync complete. Remote domains loaded: " + Number(result.count || 0).toLocaleString() + ".";
  } else {
    if (syncStatus) syncStatus.textContent = "Sync failed: " + ((result && (result.error || result.reason)) || "unknown error") + ".";
  }
  await load();
});

blockedSites.addEventListener("input", loadStats);

load();

