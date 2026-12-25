# Changelog

All notable changes to **Fahad Khan — Portfolio** are documented in this file.
This project follows [Semantic Versioning](https://semver.org/) and
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/) conventions.

## [Unreleased]

## [1.1.0] - 2026-12-25

### Changed
- Replaced the bordered hero illustration card with an unbounded, theme-aware contour-line backdrop (`HeroBackdrop`) spanning the full hero section: layered topographic line clusters, glowing core, dotted paper texture and soft colour washes. (`963e9f0`)
- Switched the hero wordmark (`FAHAD` / `KHAN`) to the Anton display face used on project covers, with responsive sizing across desktop, tablet and mobile breakpoints.
- Theme toggle now syncs `data-theme` on the document root and the `theme-color` meta tag, so backdrop CSS variables update immediately.
- Updated `README.md` to describe the new hero backdrop, Anton wordmark and file layout.

### Removed
- Removed the `HeroIllustration` web/native components, hero-card markup and all related card styles and intro selectors.

### Fixed
- Moved the low-power `HardwareStack` fallback shadow directly beneath the PCB stack as a soft blurred ellipse, removing the stray grey pill visible in light theme.
- Hardened the theme-aware backdrop and reduced-motion behaviour (`prefers-reduced-motion: reduce` stops wash drift).

## [1.0.0] - 2026-12-24

### Added
- Handcrafted Expo / React Native Web portfolio with editorial project cases, generated contour project covers, case-study overlay, skills, certificates, timeline and contact sections.
- Interactive Three.js exploded hardware stack with native/low-power fallback and persistent layer rail.
- anime.js hero portrait/name intro and About education/experience cards.
- Crystal-liquid mobile dock with accent lens that follows the active section.
- MIT license badge and handcrafted footer credit.

### Fixed
- Web navigation and anchor scrolling, including the mobile hero action buttons. (`076bac8`)
- Added the original hero cover-card illustration and the crystal-liquid mobile dock. (`076bac8`)
