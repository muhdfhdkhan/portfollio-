# Design Spec: Fahad Khan Portfolio

## 1. Design idea

**"Every layer, one pair of hands."** The hero uses an interactive exploded-PC scene, while selected work moves as a horizontal film reel controlled by vertical scroll. Style stays editorial and minimal: big type, thin rules, numbered sections, and generous space.

## 2. Colour tokens

| Token | Light | Dark |
|---|---|---|
| `--bg` | #F1ECE1 (warm paper) | #0C0D0C |
| `--bg-2` | #E7E0D1 | #151716 |
| `--card` | #FBF8F1 | #181B19 |
| `--ink` | #15130F | #EDEAE2 |
| `--mute` | #6B665A | #8F9A93 |
| `--line` | rgba(21,19,15,.14) | rgba(237,234,226,.14) |
| `--accent` | #E8512B | #FF6A3D |

Layer colours (both themes, with alpha): Data #2F6F5E · Logic #3A5BA0 · API #8A5CC2 · Interface #E8512B · Infra #C9A227.
Contrast: body text at least 4.5:1 in both themes.

## 3. Typography (no web fonts, for speed)

- Display and body: system UI stack (`ui-sans-serif, system-ui, "Segoe UI", Roboto, Helvetica, Arial`)
- Labels, counters, tags: monospace stack (`ui-monospace, "SF Mono", Menlo, Consolas`)
- Hero name: clamp(3.2rem, 11vw, 9rem), weight 700, tight tracking (-0.04em)
- Section titles: clamp(2rem, 5vw, 3.6rem)
- Body: 1rem / 1.65; small label 0.75rem uppercase with 0.12em spacing
- Optional later: self-hosted variable font (subset, under 30 KB)

## 4. Layout

- Max width 1200 px, side gutter 20 px mobile / 40 px desktop, 12-column grid on desktop
- Section spacing: 96 px desktop / 64 px mobile
- Breakpoints: 480, 768, 1024, 1280
- Thin horizontal rules separate sections; index labels "(01) About" in mono

## 5. Sections in detail

### Preloader
Full-screen background. Five horizontal bars (the layers) slide in and stack with small gaps; label "Opening layers" and counter 000 → 100 in mono. When the page is fully loaded: bars split up and down (top two up, bottom two down, middle fades), revealing the hero. Respects reduced-motion (simple fade).

### Navbar
Sticky, blurred background. Left: "FK" mark. Centre/right: About, Projects, Stack, Contact, Certification. Right edge: theme toggle (sun/moon) and **CV** pill button (accent border, fills on hover). Under the logo on desktop: "● Available · 14:32 PKT". Mobile: menu button opens a full-width sheet; CV button stays visible.

### Hero
Two columns on desktop, stacked on mobile.
- Left: eyebrow "Full Stack Developer · Pakistan", portrait immediately to the left of the two-line name, Founder & CEO / National Tech Forge, passion line, and two actions.
- Right: four detailed compute layers, including I/O and memory, a CPU socket, a processor board and a heatsink with a nine-blade fan.
- The stack auto-rotates, floats, and spins its fan. Drag rotates the scene. The portrait stays part of the name lockup at every breakpoint.
- Low-power and unsupported-WebGL devices use a lightweight React Native fallback.

### About
Left: index "(01) About", three highlighted stats in large type with accent underline: **2+** Years experience · **25+** Projects · **3.89** CGPA. Right: short bio, then two-column Education and Experience as timelines (year in mono, title, place). Timeline rows rise in with a short stagger as they enter the viewport.

### Projects
Index "(02) Selected work". All 16 projects appear in one horizontal film reel. On desktop, vertical page scroll drives the reel from right to left; a cue sheet lets visitors jump to a project. On mobile and under reduced motion, the reel becomes a touch-scrollable row. Each frame carries a project-specific mark — PHP, Python, React, mobile or category icons — as both a caption icon and a large tinted watermark, and the board core takes that mark's colour.

### Stack
Index "(03) The stack". Five rows matching the five layers, each with a coloured dot and chip list. Closing line: "Also building desktop apps in Python and .NET."

### Contact
Index "(04) Contact". Large email link (click to copy), phone/WhatsApp, row of social buttons: LinkedIn, GitHub, WhatsApp, Instagram, CV.

### Certification
Horizontal certificate gallery with snap scrolling, previous/next controls and a frame counter. Cards show an issuer icon, issuer in mono and the certificate title. 1 card on mobile, 2 on tablet and 3 on wide screens.

### Footer
Thin rule, "© 2026 Copyright by Fahad Khan", "Back to top ↑".

## 6. Layer and scroll motion

- The hero scene is a transparent Three.js render, dynamically loaded on web. It has four separated PCBs, I/O ports, RAM, CPU socket, processor package, heatsink fins, copper pipes and a nine-blade rotor.
- A persistent exploded-stack rail sits in a reserved right gutter at 1000px and wider, translating and tilting with page scroll. Its active layer follows the section and the current project's stack group, and the hard-drive platter keeps spinning. Below 1000px the rail is hidden so it never covers content.
- The hero scene shifts, tilts and fades as it leaves the first screen. Drag rotates the board; animation pauses when offscreen or the tab is hidden.
- Fan rotors spin continuously while a hard-drive platter rotates on the storage layer. All animation is visual only.
- Motion's `scroll()` maps the main scroll container to the horizontal project reel. Transform updates stay on Motion values instead of React state.
- Unsupported WebGL, low-power and reduced-motion cases fall back to lightweight board layers or a touch-scrollable project row.

## 7. Theme behaviour

`data-theme` attribute on `<html>`; first visit follows `prefers-color-scheme`; toggle saves choice; an inline script in `<head>` sets the theme before paint so there is no flash. Theme change transitions colours over 250 ms. 3D plates and preloader colours also switch.

## 8. Motion

- The hero Three.js scene and the page-edge layer rail respond to page scroll.
- Motion maps vertical scroll progress to the project reel's horizontal position; cue-sheet buttons jump to individual frames.
- Theme and control transitions remain subtle; no continuous background loops.
- `prefers-reduced-motion` pauses the 3D fans and parallax, and changes the project reel to a horizontal swipe row.

## 9. CV page

Opens as a full-screen overlay (`#cv`) with toolbar: Close, Download PDF. A4 page (210 × 297 mm), two-column: left sidebar with photo, contact, skills, certifications; right with summary, experience, education, selected projects. Uses a print-safe light version (always light for print). Print stylesheet hides everything except the CV; filename `Fahad-Khan-CV.pdf`.

## 10. Photo treatment

Original is a formal portrait on white. In the hero, crop it to head and shoulders in a compact frame immediately to the left of the name. Reuse the image in the CV; provide the same descriptive alt text in both places.

## 11. Accessibility

Focus-visible rings (2 px accent), skip-to-content link, semantic landmarks, button labels, colour not the only signal, minimum tap target 44 px.

## 12. Iconography and assets

Inline SVG icons only (sun, moon, arrow, social). No icon fonts. Favicon: "FK" in an accent square. OG image 1200×630 with photo and the layer stack.

## 13. HTML preview

`portfolio-preview.html` is a single-file working preview of this design: preloader, hero with 3D stack, themes, all sections, and the CV overlay. Put the photo at `assets/fahad.jpg` next to it to see the portrait; otherwise it shows "FK" initials.
