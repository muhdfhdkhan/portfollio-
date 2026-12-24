import React from 'react';
import { FontAwesome5 } from '@expo/vector-icons';
import type { MobileDockProps } from './MobileDock.types';

/**
 * Floating crystal-liquid bottom navigation for phones and narrow screens.
 * A sliding glass lens marks the section currently in view.
 */
export default function MobileDock({ items, active, theme, onSelect }: MobileDockProps) {
  const activeIndex = items.findIndex((item) => item.id === active);
  return (
    <nav
      id="mobile-dock"
      data-theme={theme}
      aria-label="Section navigation"
      style={{ ['--dock-count' as string]: items.length }}
    >
      <span className="mobile-dock__liquid" aria-hidden="true" />
      <span
        className="mobile-dock__lens"
        aria-hidden="true"
        style={{ transform: `translateX(${Math.max(0, activeIndex) * 100}%)`, opacity: activeIndex < 0 ? 0 : 1 }}
      />
      {items.map((item) => {
        const isActive = item.id === active;
        return (
          <button
            key={item.id}
            type="button"
            className={`mobile-dock__item${isActive ? ' is-active' : ''}`}
            onClick={() => onSelect(item.id)}
            aria-label={`Jump to ${item.label}`}
            aria-current={isActive ? 'true' : undefined}
          >
            <span className="mobile-dock__icon" aria-hidden="true">
              <FontAwesome5 name={item.icon as never} size={15} solid color="currentColor" />
            </span>
            <span className="mobile-dock__label">{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
}
