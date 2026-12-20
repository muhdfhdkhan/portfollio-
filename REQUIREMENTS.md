# Requirements: Fahad Khan Portfolio

## 1. Functional requirements

### 1.1 Preloader
- FR-1: On first load show a full-screen preloader with five stacked layers and the text "Opening layers".
- FR-2: Show a progress counter 000-100 that follows real loading (fonts none, photo, scripts), never stuck.
- FR-3: When the whole portfolio is loaded, animate the layers apart and reveal the page.
- FR-4: Maximum visible time 2.5 s on repeat visit it is shortened; if loading fails after 6 s, force reveal.
- FR-5: With reduced-motion, use a plain fade.

### 1.2 Navigation
- FR-6: Sticky navbar with links About, Projects, Stack, Contact, Certification.
- FR-7: CV button on the far right of the navbar.
- FR-8: Theme toggle in the navbar.
- FR-9: Smooth scroll to sections, active link highlight while scrolling.
- FR-10: Mobile menu (button, full-width sheet, closes on link tap or Escape).
- FR-11: Show "Available" status and live Pakistan time.

### 1.3 Hero
- FR-12: Display "Full Stack Developer · Pakistan".
- FR-13: Display name "Fahad Khan" as the largest text.
- FR-14: Display "Founder & CEO, National Tech Forge" in small text under the name.
- FR-15: Display a short passion line about building every layer, database to last pixel.
- FR-16: Display Fahad's photo in the hero.
- FR-17: Display an animated 3D layer stack with pointer-tilt on devices with a pointer.
- FR-18: Buttons: View projects, Download CV.

### 1.4 Theme
- FR-19: Support light and dark themes across all sections, the 3D stack, preloader and CV overlay.
- FR-20: Default to system preference; remember user choice.
- FR-21: Apply theme before first paint (no flash).

### 1.5 About
- FR-22: Show highlighted stats: 2+ Years Experience, 25+ Projects, 3.89 CGPA (values editable in one content file).
- FR-23: Show a short bio summarising full stack skills and delivery.
- FR-24: Show Education: BS Computer Science GC University Faisalabad 2024-2028; Intermediate BISE Faisalabad 2022-2024; Matriculation BISE Faisalabad 2020-2022.
- FR-25: Show Experience: NTF Founder & CEO 2024-present; NFC IEFR Internship 2025-present; Freelancing 2023-2024.

### 1.6 Projects
- FR-26: List 16 projects: Factory ERP, Langar App, DHABAOS, Workforge Pro, Static Web for free hosting and domains, Hospital Management System, HIDO, Tailor ERP, APEX FIT Management Software, NFC Department Coordinator Software, DATAforge, Kinematic RMS, University Gate Management System, Patches and Motifs e-commerce, Spider Developer LMS, Barber Shop Management System.
- FR-27: Each project shows number, name, one-line description and tags.
- FR-28: Show first 8 with a "Show all" control; remaining load without page reload.
- FR-29: Optional per-project link and screenshot fields (hidden when empty).

### 1.7 Stack
- FR-30: Show five groups: Interface, API, Logic, Data, Infra, with the items given in the brief.
- FR-31: Show a note that desktop apps are also built with Python and .NET.

### 1.8 Contact and social
- FR-32: Show email fahad.devpro@gmail.com (mailto link, copy button) and phone +92 319 7794764 (tel link).
- FR-33: Show buttons for LinkedIn, GitHub, WhatsApp (wa.me link), Instagram and CV.

### 1.9 Certification
- FR-34: Show six certificates: Artificial Intelligence (Huawei & NAVTAC), MERN Stack Developer (DigiSkill), AI Prompt Engineering (Google), AI-Assisted Software Developer (DataCamp), Mobile Game and App Developer (DigiSkill), Pentest Cyber Specialist (NITSEP).

### 1.10 CV
- FR-35: Clicking the CV button opens a CV page (overlay or `/cv`) with a CV built in HTML.
- FR-36: CV includes photo, name, title, contact, summary, education, experience, skills, selected projects, certifications.
- FR-37: A "Download PDF" button saves an A4 PDF named `Fahad-Khan-CV.pdf` (print-to-PDF or generated file).
- FR-38: CV page can be closed with a button or Escape and is shareable by URL.

### 1.11 Footer
- FR-39: Footer shows "Copyright by Fahad Khan" with the current year and a back-to-top link.

### 1.12 Photo
- FR-40: Fahad's photo is used in the hero and on the CV, with alt text and a fallback of initials "FK" if the image fails.

## 2. Non-functional requirements

### 2.1 Responsive design
- NFR-1: Mobile-first layout working from 320 px to 2560 px wide, no horizontal scrolling.
- NFR-2: Touch targets at least 44 × 44 px; text readable without zoom.
- NFR-3: Tested on Chrome, Edge, Firefox, Safari (iOS and macOS) and Samsung Internet.
- NFR-4: Landscape and portrait phones both supported.

### 2.2 Performance and low-end devices
- NFR-5: First-load transfer under 300 KB excluding the photo; photo under 80 KB (WebP).
- NFR-6: Total JavaScript under 60 KB minified (vanilla JS, no framework in the MVP).
- NFR-7: No third-party libraries or web fonts required for first paint; system fonts only.
- NFR-8: LCP under 2.5 s, CLS under 0.05, INP under 200 ms on throttled 4G / mid-range phone.
- NFR-9: Runs smoothly on devices with 2 GB RAM and 2 CPU cores; 3D auto-degrades to static when `deviceMemory <= 2`, `hardwareConcurrency <= 2`, Save-Data on, or reduced-motion.
- NFR-10: Animations use only `transform` and `opacity`; the animation loop pauses when off-screen or tab hidden.
- NFR-11: Images lazy-loaded below the fold, with width and height set.
- NFR-12: Works offline after first visit (optional service worker with cache-first for static files).
- NFR-13: Page remains fully usable with JavaScript delayed or disabled (content is in HTML; preloader never blocks it for more than 6 s).

### 2.3 Accessibility
- NFR-14: WCAG 2.1 AA contrast in both themes.
- NFR-15: Full keyboard navigation, visible focus, skip link, semantic landmarks, labelled controls.
- NFR-16: Respect `prefers-reduced-motion` and `prefers-color-scheme`.

### 2.4 SEO and sharing
- NFR-17: Unique title and description, canonical URL, Open Graph and Twitter cards with image.
- NFR-18: JSON-LD `Person` schema, sitemap.xml, robots.txt.
- NFR-19: Lighthouse targets on mobile: Performance 90+, Accessibility 95+, Best Practices 95+, SEO 95+.

### 2.5 Security and privacy
- NFR-20: HTTPS only, security headers (CSP, X-Content-Type-Options, Referrer-Policy) via host config.
- NFR-21: External links use `rel="noopener noreferrer"`.
- NFR-22: No cookies and no tracking beyond optional privacy-friendly analytics; theme saved in local storage only.

### 2.6 Maintainability
- NFR-23: All text, numbers, projects and links in one `content` data file.
- NFR-24: Design tokens as CSS variables; no build step required for the MVP.
- NFR-25: Code is commented and readable; deployable by dragging the folder to Netlify.

### 2.7 Compatibility and reliability
- NFR-26: Supports the last 3 versions of major browsers and Android 8+ / iOS 13+.
- NFR-27: Graceful fallback for missing `backdrop-filter`, `clamp()` and CSS 3D support.
- NFR-28: 99.9% uptime through static hosting on a CDN.

## 3. Constraints

- Static hosting (Netlify or Vercel), no backend in the MVP.
- Contact is by mailto, tel and WhatsApp links.
- Content language: English.

## 4. Traceability

| Request from Fahad | Covered by |
|---|---|
| Minimal portfolio with 3D | FR-17, NFR-9, DESIGN §6 |
| Dark and light theme | FR-19 to FR-21 |
| His picture on site and CV | FR-16, FR-36, FR-40 |
| Hero structure and tagline | FR-12 to FR-15 |
| About with stats and bio | FR-22, FR-23 |
| Education and experience | FR-24, FR-25 |
| Projects list | FR-26 to FR-29 |
| Stack plus desktop apps note | FR-30, FR-31 |
| Contact and socials | FR-32, FR-33 |
| Certificates | FR-34 |
| Footer copyright | FR-39 |
| Navbar with CV button right | FR-6, FR-7 |
| Preloader "layers opening" | FR-1 to FR-5 |
| CV page, downloadable PDF | FR-35 to FR-38 |
| Mobile responsive, light, low-end | NFR-1 to NFR-13 |
