# MVP: Fahad Khan Portfolio

## 1. MVP goal

Launch a fast, good-looking portfolio that proves Fahad's range and makes it easy to contact him or download his CV. Target: **ready in about 7 working days**, hosted on Netlify.

## 2. In scope (must have)

| # | Feature | Notes |
|---|---|---|
| 1 | Preloader "Opening layers" | Counter, layers split reveal, under 2.5 s |
| 2 | Sticky navbar | About, Projects, Stack, Contact, Certification, CV button on far right, mobile menu |
| 3 | Hero | Eyebrow, name, "Founder & CEO, National Tech Forge", passion line, photo |
| 4 | 3D layer stack | CSS 3D, auto-rotate, pointer tilt, static fallback |
| 5 | Dark and light theme | System default, toggle, saved, no flash |
| 6 | About | 3 highlight stats, short bio, education, experience |
| 7 | Projects | All 16 as a list with name, one-liner, tags |
| 8 | Stack | Five groups plus the desktop-apps (Python, .NET) note |
| 9 | Contact | Email, phone, WhatsApp, LinkedIn, GitHub, Instagram, CV |
| 10 | Certification | Six cards |
| 11 | Footer | Copyright by Fahad Khan |
| 12 | CV page | On-site CV with photo, A4, Download PDF |
| 13 | Responsive and light | Mobile first, low-end friendly |
| 14 | SEO basics | Title, description, OG image, sitemap, robots |

## 3. Out of scope (later)

- Case-study pages with screenshots and videos per project
- Blog
- Contact form with backend (mailto and WhatsApp used instead)
- Multi-language (Urdu) version
- Three.js upgraded 3D scene
- CMS or admin panel for editing projects
- Analytics dashboards beyond basic privacy-friendly counters

## 4. Build plan

| Day | Work |
|---|---|
| 1 | Setup, tokens, theme system, navbar, footer, photo optimisation |
| 2 | Preloader and hero with 3D stack |
| 3 | About, education, experience |
| 4 | Projects list and stack |
| 5 | Contact, certification, socials |
| 6 | CV page and PDF download, print styles |
| 7 | Responsive pass, low-end testing, Lighthouse, deploy, domain |

## 5. Content checklist (needed from Fahad)

- [ ] Photo file saved as `assets/fahad.jpg` (the one attached in chat)
- [ ] Confirm numbers: 2+ vs 3+ years, 25+ vs 50+ projects
- [ ] LinkedIn, GitHub and Instagram URLs
- [ ] Final passion line (pick from three options in the brief)
- [ ] One-line description per project (preview has drafts to edit)
- [ ] Optional: project links, screenshots, certificate credential URLs
- [ ] Domain choice

## 6. Acceptance criteria

1. Preloader shows "Opening layers" and disappears only after the page is loaded.
2. Theme toggle switches the whole site including the 3D stack, and persists after reload.
3. Hero shows the exact structure: Full Stack Developer · Pakistan, Fahad Khan, Founder & CEO National Tech Forge, passion line, photo.
4. All 16 projects, 5 stack groups, 6 certificates, 3 experience items and 3 education items are visible.
5. CV button opens the CV page with photo; Download PDF saves a one-page A4 PDF.
6. No horizontal scroll from 320 px to 1920 px.
7. Mobile Lighthouse: Performance 90+, Accessibility 95+, SEO 95+.
8. Works on a low-end Android (2 GB RAM) without jank: 3D stack drops to static if needed.

## 7. Risks and mitigations

| Risk | Mitigation |
|---|---|
| 3D slows low-end phones | CSS 3D only, paused off-screen, auto static fallback |
| PDF layout differs between browsers | Print stylesheet tested on Chrome, Edge, Safari; fallback static PDF file |
| Photo too heavy | WebP, 640 px, under 80 KB |
| Conflicting numbers on site | Single content file (`content.js`) so numbers are changed in one place |

## 8. Definition of done

All acceptance criteria pass, deployed on Netlify with HTTPS, links checked, CV PDF tested on phone and desktop.
