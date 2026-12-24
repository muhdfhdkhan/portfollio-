import React from 'react';
import { FontAwesome5 } from '@expo/vector-icons';
import ProjectArt from './ProjectArt';
import type { HeroIllustrationProps } from './HeroIllustration';

const MARK = '#d94722';

/**
 * Editorial "cover card" illustration for the hero. It borrows the exact
 * paper, contour-art and stamp language of the project covers, so the hero
 * reads like the opening card of the same collection. Shown as a layered
 * card beside the 3D stack on desktop and as the lead visual on mobile.
 */
export default function HeroIllustration({ theme, onOpen }: HeroIllustrationProps) {
  return (
    <aside id="hero-illustration" className="project-film hero-illustration" data-theme={theme} aria-label="Portfolio card illustration">
      <div className="hero-card__frame">
        <div className="project-film__cover hero-card__cover">
          <div className="project-film__cover-meta">
            <span className="project-film__no">N°00</span>
            <span className="project-film__cover-tags">
              <span>2026</span>
              <small>Full stack developer</small>
            </span>
          </div>
          <div className="project-film__art" aria-hidden="true">
            <ProjectArt seed={23} variant="cover" color={MARK} />
          </div>
          <span className="project-film__stamp" aria-hidden="true">
            <FontAwesome5 name="terminal" size={18} color={MARK} />
          </span>
          <div className="project-film__cover-copy">
            <h4 className="project-film__title">FAHAD KHAN</h4>
            <div className="project-film__tags">
              <span>Web</span>
              <span>Mobile</span>
              <span>Desktop</span>
            </div>
          </div>
        </div>
        <div className="project-film__bar">
          <span className="project-film__bar-label"><i aria-hidden="true" />Portfolio</span>
          <button type="button" className="project-film__open" onClick={onOpen} aria-label="View selected work">
            VIEW WORK <span aria-hidden="true">→</span>
          </button>
        </div>
      </div>
    </aside>
  );
}
