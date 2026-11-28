# Project ICELAND — Lucas Fratti

Sponsorship site for Lucas Fratti's 2027 solo sea-kayak circumnavigation of Iceland.
Static site (no build step) — deployed on Vercel.

```
index.html          page markup (Iceland map paths are inline SVG)
assets/style.css    styles + self-hosted fonts
assets/main.js      animations, route map, brand visualizer
assets/js/          GSAP 3.12.5 + ScrollTrigger (vendored)
assets/img/         photos from @lucasfratti.journey
assets/fonts/       Anton, Inter, Instrument Serif (woff2)
```

## To edit

- **Sponsorship email** — set `CONTACT_EMAIL` at the top of `assets/main.js`. While it's empty, the email line stays hidden and the CTAs go to Instagram DM.
- **Route stages** — the `STAGES` array in `assets/main.js`.
- **Films** — the `data-reel` IDs in the Films section of `index.html` (Instagram reel shortcodes).

Map geometry: Natural Earth (public domain) via `world-atlas`.
