import React, { useEffect, useRef, useState } from 'react';
import type { TimelineProps } from './Timeline.types';

type Phase = 'armed' | 'shown';

type RunningAnimation = { revert?: () => void };

/**
 * Education / experience cards.
 * The anime.js chunk is only fetched when the section approaches the viewport,
 * and the reveal animates transform + opacity only, so the page stays light on
 * low-end devices. Hover polish is plain CSS.
 */
export default function Timeline({ title, rows, theme, reduceMotion }: TimelineProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [phase, setPhase] = useState<Phase>(() => (reduceMotion ? 'shown' : 'armed'));

  useEffect(() => {
    if (reduceMotion) {
      setPhase('shown');
      return;
    }
    const section = sectionRef.current;
    if (!section || typeof IntersectionObserver === 'undefined') {
      setPhase('shown');
      return;
    }

    let cancelled = false;
    let timer: number | undefined;
    const running: RunningAnimation[] = [];

    const play = async () => {
      try {
        const { animate } = await import('animejs/animation');
        if (cancelled) return;
        const cards = section.querySelectorAll<HTMLElement>('[data-anime="card"]');
        const bars = section.querySelectorAll<HTMLElement>('[data-anime="bar"]');
        const head = section.querySelectorAll<HTMLElement>('[data-anime="head"]');
        const rule = section.querySelectorAll<HTMLElement>('[data-anime="rule"]');
        const stagger = (_target?: unknown, index = 0) => index * 90;

        running.push(animate(head, {
          opacity: [0, 1],
          translateX: [-10, 0],
          duration: 480,
          ease: 'outCubic',
        }));
        running.push(animate(rule, {
          scaleX: [0, 1],
          duration: 620,
          delay: 80,
          ease: 'outCubic',
        }));
        running.push(animate(cards, {
          opacity: [0, 1],
          translateY: [26, 0],
          scale: [0.97, 1],
          duration: 720,
          delay: (target, index) => 150 + (stagger(target, index) ?? 0),
          ease: 'outCubic',
        }));
        running.push(animate(bars, {
          scaleY: [0, 1],
          duration: 520,
          delay: (target, index) => 190 + (stagger(target, index) ?? 0),
          ease: 'outCubic',
        }));

        const total = 720 + 150 + Math.max(0, rows.length - 1) * 90 + 40;
        timer = window.setTimeout(() => {
          if (!cancelled) setPhase('shown');
        }, total);
      } catch {
        if (!cancelled) setPhase('shown');
      }
    };

    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        observer.disconnect();
        void play();
      }
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });

    observer.observe(section);

    return () => {
      cancelled = true;
      observer.disconnect();
      if (timer !== undefined) window.clearTimeout(timer);
      running.forEach((animation) => animation.revert?.());
    };
  }, [reduceMotion, rows.length]);

  return (
    <section
      ref={sectionRef}
      className="portfolio-timeline"
      data-theme={theme}
      data-anim={phase}
      aria-label={title}
    >
      <header className="portfolio-timeline__head" data-anime="head">
        <h3>{title}</h3>
        <span className="portfolio-timeline__count">{String(rows.length).padStart(2, '0')}</span>
      </header>
      <span className="portfolio-timeline__rule" data-anime="rule" aria-hidden="true" />
      <div className="portfolio-timeline__rows">
        {rows.map((row, index) => (
          <article key={`${row.title}-${row.years}`} className="portfolio-timeline__card" data-anime="card">
            <span className="portfolio-timeline__bar" data-anime="bar" aria-hidden="true" />
            <div className="portfolio-timeline__card-top">
              <span className="portfolio-timeline__date">{row.years}</span>
              <span className="portfolio-timeline__num">{String(index + 1).padStart(2, '0')}</span>
            </div>
            <strong className="portfolio-timeline__title">{row.title}</strong>
            <span className="portfolio-timeline__place">{row.place}</span>
          </article>
        ))}
      </div>
    </section>
  );
}
