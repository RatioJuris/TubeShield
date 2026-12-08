(() => {
  "use strict";

  const selectors = [
    ".ytd-companion-slot-renderer",
    "#player-ads",
    "ytd-ad-slot-renderer",
    "ytd-in-feed-ad-layout-renderer",
    "ytd-advertisement-renderer",
    "ytd-banner-promo-renderer",
    "ytd-promoted-sparkles-web-renderer",
    "ytd-promoted-sparkles-text-search-renderer",
    "ytd-display-ad-renderer",
    "ytd-statement-banner-renderer",
    "ytd-promoted-video-renderer",
    "ytd-compact-promoted-video-renderer",
    "ytd-engagement-panel-section-list-renderer[target-id='engagement-panel-ads']",
    "ytd-player-legacy-desktop-watch-ads-renderer",
    "ytd-action-companion-ad-renderer",
    "tp-yt-paper-dialog:has(ytd-mealbar-promo-renderer)",
    "ytd-mealbar-promo-renderer",
    "masthead-ad",
    "#masthead-ad",
    ".ytp-ad-module",
    ".ytp-ad-image-overlay",
    ".ytp-ad-progress-list",
    ".video-ads",
    ".ytp-ad-overlay-container",
    ".ytp-ad-overlay-slot",
    ".ytp-ad-player-overlay-layout",
    ".ytp-ad-message-container"
  ];

  const skipSelectors = [
    ".ytp-skip-ad-button",
    ".ytp-ad-skip-button-modern",
    ".ytp-ad-skip-button",
    ".ytp-skip-ad-button__text",
    "button.ytp-ad-skip-button-modern",
    ".ytp-ad-skip-button-container button",
    ".ytp-ad-overlay-close-button"
  ];

  const HIDE_PROPERTIES = ["opacity", "clip-path", "pointer-events"];
  const COUNT_COOLDOWN_MS = 4000;
  const POD_GAP_MS = 8000;

  let enabled = true;
  let adShowing = false;
  let lastCountAt = 0;
  let lastAdEndAt = 0;
  let scheduled = false;
  let adVideo = null;
  let adVideoWasMuted = false;
  let adVideoWasRate = 1;

  const handledElements = new Set();
  const handledSkipButtons = new Set();

  function refreshSetting() {
    chrome.storage.local.get({ youtubeAdBlocking: true, cosmeticAdBlocking: true }).then(data => {
      enabled = data.youtubeAdBlocking !== false && data.cosmeticAdBlocking !== false;
      if (!enabled) cleanup();
    }).catch(() => {});
  }

  refreshSetting();

  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== "local") return;
    if (changes.youtubeAdBlocking || changes.cosmeticAdBlocking) {
      refreshSetting();
    }
  });

  document.addEventListener("volumechange", (event) => {
    if (!enabled || !adShowing || event.target !== adVideo) return;
    if (event.target.muted) return;
    event.target.muted = true;
  }, true);

  document.addEventListener("play", (event) => {
    if (!enabled) return;
    if (event.target && event.target.tagName === "VIDEO") {
      scheduleRun();
    }
  }, true);

  function softHide(element) {
    try {
      element.style.setProperty("opacity", "0", "important");
      element.style.setProperty("clip-path", "inset(100%)", "important");
      element.style.setProperty("pointer-events", "none", "important");
    } catch (_) {}
  }

  function undoSoftHide(element) {
    try {
      for (const property of HIDE_PROPERTIES) {
        element.style.removeProperty(property);
      }
    } catch (_) {}
  }

  function restoreAdVideo() {
    if (!adVideo) return;
    try {
      undoSoftHide(adVideo);
      adVideo.muted = adVideoWasMuted;
      if (Number.isFinite(adVideoWasRate) && adVideoWasRate > 0) {
      }
    } catch (_) {}
    adVideo = null;
  }

  function cleanup() {
    restoreAdVideo();
    for (const element of handledElements) {
      if (element && element.isConnected) undoSoftHide(element);
    }
    handledElements.clear();
    handledSkipButtons.clear();
    adShowing = false;
  }

  function reportAd(count) {
    const now = Date.now();
    if (now - lastCountAt < COUNT_COOLDOWN_MS) return;
    lastCountAt = now;
    try {
      chrome.runtime.sendMessage({
        type: "adBlocked",
        count: Math.max(1, Number(count) || 1)
      }).catch(() => {});
    } catch (_) {}
  }

  function isVisible(element) {
    if (!element || !element.isConnected) return false;
    let style;
    try {
      style = getComputedStyle(element);
    } catch (_) {
      return false;
    }
    return element.getClientRects().length > 0 &&
      style.display !== "none" &&
      style.visibility !== "hidden";
  }

  function safeQueryAll(root, selector) {
    try {
      return root.querySelectorAll(selector);
    } catch (_) {
      return [];
    }
  }

  function hideVisualAds() {
    let newlyHidden = 0;

    for (const element of handledElements) {
      if (!element.isConnected) handledElements.delete(element);
    }

    for (const selector of selectors) {
      const nodes = safeQueryAll(document, selector);
      for (const element of nodes) {
        if (!handledElements.has(element) && isVisible(element)) {
          handledElements.add(element);
          newlyHidden++;
        } else {
          handledElements.add(element);
        }
        softHide(element);
      }
    }

    if (newlyHidden) reportAd(newlyHidden);
  }

  function clickSkipButtons() {
    for (const selector of skipSelectors) {
      const nodes = safeQueryAll(document, selector);
      for (const button of nodes) {
        if (handledSkipButtons.has(button) || !isVisible(button)) continue;
        handledSkipButtons.add(button);
        try {
          button.click();
        } catch (_) {}
      }
    }
  }

  function fastForwardAd(video) {
    try {
      if (!video) return;
      if (!video.muted) video.muted = true;
      if (video.playbackRate < 2 && Number.isFinite(video.duration) && video.duration > 0) {
        video.playbackRate = Math.min(16, Math.max(2, video.playbackRate));
      }
    } catch (_) {}
  }

  function isAdShowing() {
    try {
      const player = document.querySelector(".html5-video-player, #movie_player, ytd-player");
      if (player && (player.classList.contains("ad-showing") || player.classList.contains("ad-interrupting"))) return true;
    } catch (_) {}
    return !!document.querySelector(".ad-showing, .ad-interrupting");
  }

  function handlePlayerAd() {
    const video = document.querySelector("video.html5-main-video, #movie_player video, video");
    const showing = isAdShowing();
    const now = Date.now();

    if (showing) {
      if (video) {
        if (adVideo !== video) {
          restoreAdVideo();
          adVideo = video;
          try { adVideoWasMuted = video.muted; } catch (_) { adVideoWasMuted = false; }
          try { adVideoWasRate = video.playbackRate; } catch (_) { adVideoWasRate = 1; }
        }

        if (!video.muted) video.muted = true;
        softHide(video);
        fastForwardAd(video);
      } else {
        restoreAdVideo();
      }

      clickSkipButtons();

      if (!adShowing && now - lastAdEndAt >= POD_GAP_MS) {
        reportAd(1);
      }
    } else if (adShowing) {
      lastAdEndAt = now;
      handledSkipButtons.clear();
      restoreAdVideo();
    }

    adShowing = showing;
  }

  function run() {
    if (!enabled) return;
    hideVisualAds();
    handlePlayerAd();
  }

  function scheduleRun() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(() => {
      scheduled = false;
      run();
    });
  }

  function init() {
    run();

    const observer = new MutationObserver(scheduleRun);
    observer.observe(document.documentElement, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["class", "id", "style", "src"]
    });

    setInterval(run, 300);

    window.addEventListener("yt-navigate-finish", run, true);
    window.addEventListener("yt-page-data-updated", run, true);
  }

  if (document.documentElement) {
    init();
  } else {
    const wait = new MutationObserver((_, observer) => {
      if (document.documentElement) {
        observer.disconnect();
        init();
      }
    });
    wait.observe(document, { childList: true, subtree: true });
  }
})();
