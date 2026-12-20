# Project Brief: Fahad Khan Portfolio

Version 1.0 · 5 December 2026 · Owner: Fahad Khan

## 1. Overview

A minimal, hand-built personal portfolio for Fahad Khan, Full Stack Developer and Founder & CEO of National Tech Forge (NTF), Faisalabad, Pakistan. The site shows his work through a 3D "stack of layers" hero, supports dark and light themes, opens with a "layers opening" preloader, and offers a CV page that is generated on the site and downloadable as PDF. His photo appears in the hero and on the CV.

**Reference for style and structure:** abdulhannan.runs-on.dev (preloader, numbered sections, 3D layer stack, CV page, availability and clock in the nav).
**Reference for data:** the existing portfolio (mfahadev.netlify.app / fahaddev.me) plus the details Fahad supplied in chat.

## 2. Goals

1. Win trust fast from Upwork clients, local businesses and recruiters.
2. Show breadth: one developer who builds every layer, database to pixel.
3. Feel premium yet stay light: runs smoothly on low-end phones and slow connections.
4. Give a one-click, print-quality CV that matches the site.

## 3. Audience

- Upwork and international freelance clients
- Pakistani businesses needing ERP, POS and management software
- Recruiters and internship supervisors
- Peers and university contacts

## 4. Content (major)

### 4.1 Navbar
Logo mark "FK" · About · Projects · Stack · Contact · Certification · theme toggle · **CV** button (far right). Small status line: "Available" and live Pakistan time (as on the reference).

### 4.2 Hero
- Eyebrow: Full Stack Developer · Pakistan
- Name: **Fahad Khan**
- Small text: Founder & CEO, National Tech Forge
- Passion line (draft options, pick one):
  - "Raw ideas in. Working systems out, from the first table to the final tap." (preview default)
  - "From schema to screen, I ship the whole system."
  - "One pair of hands for the database, the API and every pixel."
- Fahad's photo (portrait, framed)
- 3D animated stack of five layers (Data, Logic, API, Interface, Infra) that rotates and tilts with the pointer

### 4.3 About
- Highlighted stats: **2+ years** experience · **25+ projects** · **3.89 CGPA**
- Short bio (shortened from his long text, see section 7 for the open number conflict)
- Education: BS Computer Science, GC University Faisalabad (2024-2028) · Intermediate, BISE Faisalabad (2022-2024) · Matriculation, BISE Faisalabad (2020-2022)
- Experience: NTF, Founder & CEO (2024 - present) · NFC IEFR, Internship (Sep 2025 - present) · Freelancing (2023-2024)

### 4.4 Projects (16)
Factory ERP · Langar App · DHABAOS · Workforge Pro (biometric attendance, cloud and local) · Static Web for free hosting and domains · Hospital Management System · HIDO (AI text humanizer) · Tailor ERP · APEX FIT Management Software · NFC Department Coordinator Software · DATAforge (CSV/Excel/Word analysis) · Kinematic RMS · University Gate Management System · Patches and Motifs e-commerce · Spider Developer LMS (Python and C++ teachers and students) · Barber Shop Management System

Each row: number, name, short one-line description, tags. Optional later: case-study page with screenshots.

### 4.5 Stack
| Group | Items |
|---|---|
| Interface | React, JavaScript, HTML/CSS, Tailwind CSS, Framer Motion, PHP |
| API | Node.js, FastAPI, REST APIs, PHP auth, Laravel |
| Logic | Python, PHP, Django, Java, C++, Flask, Oracle |
| Data | MongoDB, MySQL, PostgreSQL, Firebase, NoSQL, Supabase |
| Infra | Git, Vercel, Netlify, AWS, shared hosting |

Extra note: also builds **desktop apps in Python and .NET**.

### 4.6 Contact
Email fahad.devpro@gmail.com · Phone/WhatsApp +92 319 7794764 · links: LinkedIn, GitHub, WhatsApp, Instagram, CV.

### 4.7 Certification
Artificial Intelligence (Huawei & NAVTAC) · MERN Stack Developer (DigiSkill) · AI Prompt Engineering (Google) · AI-Assisted Software Developer (DataCamp) · Mobile Game and App Developer (DigiSkill) · Pentest Cyber Specialist (NITSEP)

### 4.8 Footer
"Copyright by Fahad Khan" with the year, and a back-to-top link.

## 5. Special behaviours

| Feature | Behaviour |
|---|---|
| Preloader | Five layers stack up with the text "Opening layers" and a 000-100 counter; when the whole page is loaded the layers split apart and reveal the site. Max about 2.5 s, skipped quickly on repeat visits. |
| Theme | Light and dark, follows system setting first, remembers manual choice, no flash on load. |
| 3D | Lightweight CSS 3D (no heavy library) in the preview; optional Three.js build later. Falls back to a static image on low-end devices or reduced-motion. |
| CV | CV button opens a CV page built in the site (with photo), A4 layout, "Download PDF" button. |
| Photo | Used in hero and on CV. |

## 6. Minor details

- Favicon "FK", Open Graph image with photo and stack, theme-color meta per theme
- Smooth anchor scroll, active nav highlight, keyboard focus styles
- Clock shows Pakistan time (PKT)
- Section index labels like (01) About, (02) Selected work, as in the reference
- Copy-to-clipboard on email
- 404 page and robots/sitemap
- Photo optimised to WebP, under 80 KB hero size, with JPG fallback
- Alt text on photo, ARIA labels on theme toggle and menu

## 7. Open items to confirm

1. **Years/projects mismatch:** stats say 2+ years and 25+ projects, but the long bio says 3+ years and 50+ projects. The preview uses the stats numbers and a bio without numbers. Confirm which is right.
2. **Name:** the current site uses "Muhammad Fahad Khan"; this brief uses "Fahad Khan" as requested.
3. **Social URLs:** LinkedIn, GitHub and Instagram links were not given; placeholders are in the preview.
4. **Project links/screenshots:** none supplied; optional.
5. **Domain:** mfahadev.netlify.app now, custom domain later?
6. **Photo file:** the attached photo must be saved as `assets/fahad.jpg` (a cropped, WebP version is generated at build time).

## 8. Deliverables in this package

`PROJECT_BRIEF.md` · `DESIGN.md` · `MVP.md` · `REQUIREMENTS.md` · `portfolio-preview.html`

## 9. Suggested tech

Static site: HTML, CSS, vanilla JS (or Vite + React if preferred), hosted on Netlify or Vercel. No backend needed; contact via mailto and WhatsApp. PDF CV generated from the on-site CV page via print stylesheet, with a pre-built static PDF as a fallback.

## 10. Success metrics

Lighthouse 95+ on mobile (performance, accessibility, SEO), total first-load under 300 KB excluding photo, LCP under 2.5 s on 4G, CV downloads and WhatsApp clicks tracked.
