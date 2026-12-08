# TubeShield

<p align="center">
  <a href="https://chromewebstore.google.com/detail/tubeshield/mdalbhgcgmblklfgpjmpbchbgidfkclm">
    <img src="docs/assets/promo-small-440x280.png" alt="TubeShield" width="440">
  </a>
</p>

**TubeShield by RatioJuris**

Version 2026.12.08.02 - Manifest V3 browser extension. Licensed under [GPL-3.0-or-later](LICENSE).

## Features

- Network-level blocking for common ad/stream-ad domains across all sites (scripts, images, XHR/fetch, media, frames, fonts, ping).
- Cosmetic ad hiding for common ad containers/iframes across all sites (not limited to video sites).
- YouTube-specific handling: mutes/hides the player during ads and clicks skip when available.
- Clickbait / forced-redirect protection: blocks common no-gesture `window.open` popups, suspicious cross-origin redirects, and clickjacking overlay patterns.
- "Block this site" popup action to add the current site to the whole-site block list (useful for explicit/sensitive sites you do not want to type into the address bar).
- Editable blocked-sites list (accepts full URLs; domain is extracted).
- Programmed video-site defaults.
- Whole-site blocking can be enabled or disabled separately.
- Popup statistics for locally detected ad hides/blocks and configured site rules.
- Dedicated Options page.
- Restore Default Settings.
- Reset Statistics.
- Local-only settings and statistics using `chrome.storage`.
- Dynamic site/ad-blocking rules using `declarativeNetRequest`.

## How blocking works

- **Network blocking (all sites):** dynamic `declarativeNetRequest` rules block common ad endpoints as subresources. This covers many banner/video/stream ad deliveries on public and private sites.
- **Cosmetic hiding (all sites):** a content script hides common ad containers and obvious ad iframes.
- **YouTube handling:** a YouTube-only content script hides/mutes the player during ad intervals and clicks skip when available. Network ad-request blocking is intentionally NOT applied on YouTube domains because blocking YouTube ad delivery can stall playback (infinite loading). This does not guarantee removal of every YouTube ad format, but avoids breaking playback.
- **Clickbait/forced redirects:** a MAIN-world guard blocks common popup/redirect tricks when there is no recent user gesture or when the target is suspicious; an isolated-world guard neutralizes common full-page clickjacking overlays. Legitimate user-initiated navigations are allowed.

## Limitations (important)

- Not every ad or forced navigation can be blocked on every site. Some sites serve ads from first-party domains or use same-origin redirect flows that cannot be safely distinguished from legitimate navigation without breaking the site.
- "Private" sites are supported when the browser can load the extension on them (normal tabs). The extension cannot run on browser-internal pages (`chrome://`, `edge://`, etc.).
- Whole-site blocking only applies to entries in the blocked-sites list when that feature is enabled.

## Default blocked sites

The Options page starts with:

    youtube.com
    vimeo.com
    dailymotion.com
    twitch.tv

These entries are whole-site blocking entries, but the blocked-sites feature is disabled by default. If enabled, entries in the list are blocked as top-level navigation/frame requests.

## Permissions

TubeShield uses only the permissions required by its implementation:

- `storage` - stores user preferences and local statistics.
- `declarativeNetRequest` - applies dynamic rules for ad blocking and the optional user-configured blocked-sites list.
- `activeTab` - allows the popup "Block this site" action to read the current tab URL when invoked.
- Host permission for `<all_urls>` - required for all-site cosmetic blocking and forced-redirect/clickjacking protection.

TubeShield does not use `declarativeNetRequestFeedback` in the production build.

## Install for development

1. Extract the ZIP.
2. Open `edge://extensions/` or `chrome://extensions/`.
3. Enable **Developer mode**.
4. Select **Load unpacked**.
5. Select the extracted extension directory containing `manifest.json`.

## Store listings

- [Chrome Web Store](https://chromewebstore.google.com/detail/tubeshield/mdalbhgcgmblklfgpjmpbchbgidfkclm)
- [Microsoft Edge Add-ons](https://microsoftedge.microsoft.com/addons/detail/tubeshield/ioobkmbkklooimjmkanbeconldikdoeg)

Both official listings currently publish v1.0.0. The v2026.12.08.02 source and release ZIP are in this repository.

## Project

- [Repository](https://github.com/RatioJuris/TubeShield)
- [Homepage](https://ratiojuris.github.io/TubeShield/)

## Legal

- [License](LICENSE) - GNU General Public License v3.0 or later (`GPL-3.0-or-later`)
- [Privacy Policy](https://ratiojuris.github.io/TubeShield/privacy.html)
- [Terms of Service](https://ratiojuris.github.io/TubeShield/terms.html)
- [Contact](https://ratiojuris.github.io/TubeShield/contact.html)

## Project maintenance rules

- No comments in source code (JS/HTML/CSS/JSON/etc.). Use clear naming/structure.
- No stale files, dead code, unused assets, debug leftovers, or temp artifacts.
- Before finishing: remove unneeded code/files and confirm every file referenced by `manifest.json` and docs exists.
- Run relevant syntax/manifest checks for changed files.

## Branding

TubeShield by RatioJuris.




