# Fahad Khan Portfolio

Portfolio built with **Expo + React Native Web**. The app uses React Native components and Expo's web exporter to create a static site for Netlify.

The hero's hardware stack, rotating fans and layer markers are frontend visuals. The terminal-style `sudo` lines are decorative text only; the site never executes shell commands.

The hero WebGL scene adapts the supplied `tech-stack-3d.html` animation to a React component and loads Three.js on demand. Behind the hero, an unbounded contour-line field (`HeroBackdrop.web.tsx`) echoes the project cover artwork with thin topographic lines, a glowing core, dotted paper texture and soft colour washes; it is driven by CSS variables so it adapts to dark and light themes instead of sitting in a card. The hero name is set in Anton, the same condensed display face used on the project covers. On desktop, Motion ties vertical page scroll to a horizontal project film reel and a persistent layer rail follows the active section. On narrow screens the top navigation is replaced by a floating crystal-liquid bottom dock (`MobileDock.web.tsx`) with glass blur, drifting colour blobs and an accent lens that slides to the section in view. The hero portrait/name intro and the education/experience cards in About use anime.js, loaded on demand so initial paint stays light; the cutout portrait ships as a 34 KB WebP. Mobile browsers and reduced-motion desktops get a vertical, top-to-bottom project gallery instead of the horizontal reel. Each project is an editorial paper cover with generated contour artwork; **OPEN CASE** opens a liquid-glass case sheet with a second visual, roles, tools and a **SOURCE** link. The Contact section lists social and contact actions with brand icons inside glass cards, and the footer shows the Handcrafted Portfolio credit and MIT License badge.

Web navigation scrolls the page through the browser's native `Element.prototype.scrollTo` (the ScrollView's patched `scrollTo` ignores `{ top, behavior }`) so the top nav, hero buttons, dock and **Back to top** all animate to the right section.

## License

Released under the [MIT License](LICENSE). The same text ships with the built site at `/LICENSE.txt` so the footer's **MIT License** button can open it from the deployed portfolio.

## Run locally

```bash
npm install
npm run web
```

## Build for Netlify

```bash
npm run build
```

The build is written to `dist/`. Netlify is configured in `netlify.toml` to run `npm run build` and publish that folder. You can also deploy the generated `dist/` folder manually.

## Update portfolio content

- Text, projects, education, experience, stack and certifications: `content.ts`
- Project source links: each project's `source` in `content.ts`; projects without a dedicated repository fall back to `githubProfile` (`https://github.com/muhdfhdkhan`)
- Project icons, colours and labels: `project-marks.ts`
- Project artwork: `ProjectArt.web.tsx` (seeded SVG contours) and `ProjectArt.tsx` (native fallback)
- Hero contour-line backdrop: `HeroBackdrop.web.tsx` (web) and `HeroBackdrop.tsx` (native fallback)
- Mobile crystal-liquid bottom dock: `MobileDock.web.tsx` (web) and `MobileDock.tsx` (native fallback)
- Social profile URLs (LinkedIn, GitHub, WhatsApp): `socialProfiles` in `content.ts`
- Brand icons for Contact: `socialIcons` in `App.tsx`
- Display font: `public/fonts/anton-latin.woff2` (referenced from the top of `global.css`, used by the hero name and project covers)
- Portrait: `assets/fahad.jpg` (the public copy used for social sharing is `public/assets/fahad.jpg`)
- SEO title, canonical URL, social preview and person metadata: `public/index.html`

The CV opens at `#cv`. Its **Download PDF** action opens the browser's print dialog; choose **Save as PDF** and use `Fahad-Khan-CV.pdf` as the filename.

## Checks

```bash
npm run typecheck
npm run build
npm audit --omit=dev
```
