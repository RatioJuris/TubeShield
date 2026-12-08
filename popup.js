async function loadStats() {
  const data = await chrome.runtime.sendMessage({ type: "getSettings" });

  const stats = data?.stats || {};
  const ads = Number(stats.adsBlocked || 0);
  const net = Number(stats.networkAdsBlocked || 0);

  const sites = Array.isArray(data?.blockedSites) ? data.blockedSites : [];
  const siteCount = sites.filter(value => String(value).trim()).length;

  const adsElement = document.getElementById("adsBlocked");
  const netElement = document.getElementById("netBlocked");
  const siteElement = document.getElementById("siteBlocked");
  const totalElement = document.getElementById("totalBlocked");
  const lastElement = document.getElementById("lastBlocked");

  if (adsElement) adsElement.textContent = ads.toLocaleString();
  if (netElement) netElement.textContent = net.toLocaleString();
  if (siteElement) siteElement.textContent = siteCount.toLocaleString();
  if (totalElement) totalElement.textContent = (ads + net).toLocaleString();

  const last = Number(stats.lastBlockedAt || 0);

  if (lastElement) {
    lastElement.textContent = last
      ? `Last blocked: ${new Date(last).toLocaleString()}`
      : "No blocks recorded yet.";
  }
}

function setStatus(msg) {
  const el = document.getElementById("popupStatus");
  if (el) el.textContent = msg || "";
}

async function getActiveTabUrl() {
  const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
  const tab = tabs && tabs[0];
  return tab && tab.url ? String(tab.url) : "";
}

function hostnameFromUrl(url) {
  try {
    const u = new URL(url);
    if (u.protocol !== "http:" && u.protocol !== "https:") return "";
    return u.hostname.replace(/^www\./i, "").toLowerCase();
  } catch (_) {
    return "";
  }
}

document.getElementById("options")?.addEventListener("click", () => {
  chrome.runtime.openOptionsPage();
});

document.getElementById("reset")?.addEventListener("click", async () => {
  await chrome.runtime.sendMessage({ type: "resetStats" });
  setStatus("Statistics reset.");
  await loadStats();
  setTimeout(() => setStatus(""), 1500);
});

document.getElementById("blockCurrent")?.addEventListener("click", async () => {
  try {
    const url = await getActiveTabUrl();
    const host = hostnameFromUrl(url);
    if (!host) {
      setStatus("No blockable website tab found.");
      return;
    }

    const data = await chrome.runtime.sendMessage({ type: "getSettings" });
    const existing = Array.isArray(data?.blockedSites) ? data.blockedSites : [];
    const normalized = host;
    const already = existing.some((v) => String(v).trim().toLowerCase().replace(/^www\./, "").replace(/\/$/, "") === normalized);

    if (!already) {
      existing.push(normalized);
      await chrome.storage.local.set({ blockedSites: existing, blockSitesEnabled: true });
      setStatus(`Blocked: ${normalized} (whole-site blocking enabled).`);
    } else {
      await chrome.storage.local.set({ blockSitesEnabled: true });
      setStatus(`Already listed: ${normalized}. Whole-site blocking enabled.`);
    }

    await loadStats();
  } catch (_) {
    setStatus("Could not block this site.");
  }
});

loadStats();
