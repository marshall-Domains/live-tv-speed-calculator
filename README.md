# Live TV streaming speed calculator

Free, open-source calculator that estimates the broadband speed and monthly data you need to stream **live TV on several screens at once** (SD, HD, Full HD, 4K; H.264 or HEVC), taking Wi-Fi/powerline losses and other household use (video calls, phones, gaming) into account.

**Use it:** open `index.html` or the GitHub Pages link of this repository (runs entirely in your browser; no cookies, no data sent).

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
