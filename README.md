# Live TV streaming speed calculator

Free, open-source calculator that estimates the broadband speed and monthly data you need to stream **live TV on several screens at once** (SD, HD, Full HD, 4K; H.264 or HEVC), taking Wi-Fi/powerline losses and other household use (video calls, phones, gaming) into account.

**Use it:** open `index.html` or the GitHub Pages link of this repository (runs entirely in your browser; no cookies, no data sent).

## Quick answers: speed for live football and live TV
Recommended download speed for **live** channels on several screens at once (TV on Ethernet or good 5 GHz Wi-Fi, nothing else using the line). Computed with the calculator: per-stream bitrate × 1.5 live headroom, +30 % margin, rounded up to 5 Mbps.

| Screens live at once | HD 720p (H.264) | Full HD 1080p (H.264) | 4K (HEVC) |
|---|---|---|---|
| 1 | 10 Mbps | 15 Mbps | 30 Mbps |
| 2 | 20 Mbps | 25 Mbps | 60 Mbps |
| 3 | 25 Mbps | 40 Mbps | 90 Mbps |
| 4 | 35 Mbps | 50 Mbps | 120 Mbps |

Data for one 2-hour match per screen: about 3.6 GB (HD), 5.4 GB (Full HD), 13.5 GB (4K). Over 2.4 GHz Wi-Fi only about a third of the line speed may reach the TV. Netflix publishes 15 Mbps for on-demand 4K; live TV needs more because it is encoded in real time. Planning estimates, last checked 19 December 2026.

**En français :** [repères de débit par nombre d'écrans](https://marshall-domains.github.io/live-tv-speed-calculator/fr/) (`fr/index.html`).

## Why live TV needs more than Netflix
Live channels are encoded in real time, so they use more bitrate than on-demand services for the same picture (Netflix publishes HD 3, Full HD 5, 4K 15 Mbps). Live players also keep only a few seconds of buffer, so the calculator adds 50 % headroom per stream.

## Assumptions
All values are in `calc.js` (`RATE`, `HEADROOM`, `LINK`, `OTHER`). They are planning estimates, not guarantees: your provider, codec and network decide the real numbers. Corrections welcome via issues.

## Files
- `index.html`: the page · `calc.js`: the logic (no dependencies) · `calc.css`: styles

## Disclosure
Made by the team behind [britishiptvsub.com](https://britishiptvsub.com/?utm_source=github&utm_medium=tool&utm_campaign=speed-calculator), which sells IPTV subscriptions in the UK. The full guide with explanations is on [britishiptvsub.com/iptv-speed-calculator](https://britishiptvsub.com/iptv-speed-calculator/?utm_source=github&utm_medium=tool&utm_campaign=speed-calculator). Live TV in the UK needs a TV Licence ([GOV.UK](https://www.gov.uk/tv-licence)).

## Licence
MIT
