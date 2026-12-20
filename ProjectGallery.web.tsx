import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion, useMotionValue, useMotionValueEvent, useReducedMotion, useSpring, useTransform, type MotionValue } from 'motion/react';
import { scroll as bindScroll } from 'motion';
import { FontAwesome5 } from '@expo/vector-icons';
import type { ProjectGalleryProps, ProjectItem } from './ProjectGallery.types';
import { projectMark } from './project-marks';
import { githubProfile } from './content';
import ProjectArt from './ProjectArt';

const pad = (value: number) => String(value).padStart(2, '0');
const slugify = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

function resolveScroller(explicit?: HTMLElement | null): HTMLElement | null {
  if (explicit) return explicit;
  const root = document.getElementById('root');
  if (!root) return null;
  return Array.from(root.querySelectorAll<HTMLElement>('*')).find((element) => {
    const style = window.getComputedStyle(element);
    return (style.overflowY === 'auto' || style.overflowY === 'scroll') && element.clientHeight > 0;
  }) ?? null;
}

export default function ProjectGallery(props: ProjectGalleryProps) {
  const reducedMotion = useReducedMotion() ?? false;
  const [wideViewport, setWideViewport] = useState(() => window.matchMedia('(min-width: 640px)').matches);

  useEffect(() => {
    const media = window.matchMedia('(min-width: 640px)');
    const update = () => setWideViewport(media.matches);
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);

  // Desktop with motion: sticky, scroll-driven horizontal film reel.
  if (wideViewport && !reducedMotion) {
    return <ScrollDrivenGallery {...props} />;
  }
  // Phones always scroll top-to-bottom; reduced-motion desktops get a card grid.
  return <StaticGallery {...props} reducedMotion={reducedMotion} mode={wideViewport ? 'reduced-motion' : 'mobile'} />;
}

function ScrollDrivenGallery({ projects, theme, viewportHeight, scrollElement: parentScroller, onActiveProject }: ProjectGalleryProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const scrollProgress = useMotionValue(0);
  const [scrollContainer, setScrollContainer] = useState<HTMLElement | null>(parentScroller);
  const [travel, setTravel] = useState(0);
  const [sidePad, setSidePad] = useState(0);
  const [activeIndex, setActiveIndex] = useState(0);
  const activeIndexRef = useRef(0);
  const onActiveProjectRef = useRef(onActiveProject);
  onActiveProjectRef.current = onActiveProject;
  const steppedProgress = useTransform(scrollProgress, (progress) => {
    if (projects.length < 2) return 0;
    return Math.round(progress * (projects.length - 1)) / (projects.length - 1);
  });
  const rawX = useTransform(steppedProgress, [0, 1], [0, -travel]);
  const trackX = useSpring(rawX, { stiffness: 260, damping: 34, mass: 0.8 });

  useEffect(() => {
    if (scrollContainer) return;
    const root = document.getElementById('root');
    if (!root) return;
    const syncScroller = () => {
      const candidate = parentScroller ?? resolveScroller();
      if (candidate) setScrollContainer(candidate);
    };
    syncScroller();
    const observer = new MutationObserver(syncScroller);
    observer.observe(root, { attributes: true, childList: true, subtree: true });
    return () => observer.disconnect();
  }, [parentScroller, scrollContainer]);

  useEffect(() => {
    const target = sectionRef.current;
    if (!scrollContainer || !target) return;
    return bindScroll((progress) => scrollProgress.set(progress), {
      container: scrollContainer,
      target,
      offset: ['start start', 'end end'],
    });
  }, [scrollContainer, scrollProgress, travel]);

  useEffect(() => {
    const measure = () => {
      const track = trackRef.current;
      const viewport = viewportRef.current;
      if (!track || !viewport) return;
      const cards = track.querySelectorAll<HTMLElement>('.project-film__frame');
      const cardWidth = cards[0]?.offsetWidth ?? 0;
      const gap = parseFloat(window.getComputedStyle(track).columnGap || '0') || 0;
      const nextTravel = Math.max(0, (projects.length - 1) * (cardWidth + gap));
      const nextPad = Math.max(0, (viewport.clientWidth - cardWidth) / 2);
      setTravel((current) => Math.abs(current - nextTravel) < 0.5 ? current : nextTravel);
      setSidePad((current) => Math.abs(current - nextPad) < 0.5 ? current : nextPad);
    };

    measure();
    const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : undefined;
    if (viewportRef.current) observer?.observe(viewportRef.current);
    if (trackRef.current) observer?.observe(trackRef.current);
    window.addEventListener('resize', measure, { passive: true });
    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [projects.length]);

  useMotionValueEvent(scrollProgress, 'change', (progress) => {
    if (projects.length < 2) return;
    const next = Math.round(progress * (projects.length - 1));
    if (activeIndexRef.current !== next) {
      activeIndexRef.current = next;
      setActiveIndex(next);
      onActiveProjectRef.current?.(next);
    }
  });

  const jumpToFrame = (index: number) => {
    if (!sectionRef.current) return;
    const section = sectionRef.current;
    const containerTop = scrollContainer?.getBoundingClientRect().top ?? 0;
    const sectionTop = (scrollContainer?.scrollTop ?? 0) + section.getBoundingClientRect().top - containerTop;
    const fraction = projects.length > 1 ? index / (projects.length - 1) : 0;
    scrollContainer?.scrollTo({ top: sectionTop + travel * fraction, behavior: 'smooth' });
  };

  return (
    <GalleryMarkup
      projects={projects}
      theme={theme}
      activeIndex={activeIndex}
      jumpToFrame={jumpToFrame}
      sectionRef={sectionRef}
      viewportRef={viewportRef}
      trackRef={trackRef}
      trackX={trackX}
      sidePad={sidePad}
      sectionHeight={scrollContainer ? travel + (scrollContainer.clientHeight || viewportHeight) : undefined}
      animated={!!scrollContainer}
      reducedMotion={false}
      mode={scrollContainer ? 'scroll' : 'touch'}
      vertical={false}
      scroller={scrollContainer ?? parentScroller ?? null}
    />
  );
}

function StaticGallery({ projects, theme, reducedMotion, mode, scrollElement, onActiveProject }: ProjectGalleryProps & { reducedMotion: boolean; mode: 'mobile' | 'reduced-motion' }) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [scroller, setScroller] = useState<HTMLElement | null>(scrollElement ?? null);
  const onActiveProjectRef = useRef(onActiveProject);
  onActiveProjectRef.current = onActiveProject;

  useEffect(() => {
    if (scroller) return;
    const candidate = resolveScroller();
    if (candidate) setScroller(candidate);
  }, [scroller]);

  useEffect(() => {
    const track = trackRef.current;
    if (!track || typeof IntersectionObserver === 'undefined') return;
    const ratios = new Map<number, number>();
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        const id = Number((entry.target as HTMLElement).id.replace('film-frame-', ''));
        if (Number.isFinite(id)) ratios.set(id, entry.isIntersecting ? entry.intersectionRatio : 0);
      });
      let best = -1;
      let bestRatio = 0;
      ratios.forEach((ratio, id) => {
        if (ratio > bestRatio) {
          bestRatio = ratio;
          best = id;
        }
      });
      if (best < 0 || bestRatio <= 0) return;
      setActiveIndex((previous) => {
        if (previous === best) return previous;
        onActiveProjectRef.current?.(best);
        return best;
      });
    }, { root: scroller, rootMargin: '-14% 0px -36% 0px', threshold: [0.05, 0.2, 0.4, 0.6, 0.8, 1] });
    track.querySelectorAll<HTMLElement>('[id^="film-frame-"]').forEach((frame) => observer.observe(frame));
    return () => observer.disconnect();
  }, [projects.length, scroller]);

  const jumpToFrame = (index: number) => {
    const frame = document.getElementById(`film-frame-${index}`);
    frame?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'center' });
    setActiveIndex(index);
    onActiveProjectRef.current?.(index);
  };

  return (
    <GalleryMarkup
      projects={projects}
      theme={theme}
      activeIndex={activeIndex}
      jumpToFrame={jumpToFrame}
      sectionRef={sectionRef}
      viewportRef={viewportRef}
      trackRef={trackRef}
      reducedMotion={reducedMotion}
      animated={false}
      mode={mode}
      vertical
      scroller={scroller}
    />
  );
}

type GalleryMarkupProps = {
  projects: ProjectItem[];
  theme: 'light' | 'dark';
  activeIndex: number;
  jumpToFrame: (index: number) => void;
  sectionRef: React.RefObject<HTMLElement | null>;
  viewportRef: React.RefObject<HTMLDivElement | null>;
  trackRef: React.RefObject<HTMLDivElement | null>;
  trackX?: MotionValue<number>;
  sidePad?: number;
  sectionHeight?: number;
  animated: boolean;
  reducedMotion: boolean;
  mode: string;
  vertical: boolean;
  scroller: HTMLElement | null;
};

function GalleryMarkup({
  projects, theme, activeIndex, jumpToFrame, sectionRef, viewportRef, trackRef,
  trackX, sidePad, sectionHeight, animated, reducedMotion, mode, vertical, scroller,
}: GalleryMarkupProps) {
  const currentProject = projects[activeIndex];
  const cueRef = useRef<HTMLElement | null>(null);
  const triggerRef = useRef<HTMLElement | null>(null);
  const [caseIndex, setCaseIndex] = useState<number | null>(null);

  useEffect(() => {
    const cue = cueRef.current;
    const button = cue?.querySelectorAll('button')[activeIndex] as HTMLElement | undefined;
    if (!cue || !button) return;
    const cueRect = cue.getBoundingClientRect();
    const buttonRect = button.getBoundingClientRect();
    const left = cue.scrollLeft + (buttonRect.left - cueRect.left) - (cue.clientWidth - buttonRect.width) / 2;
    cue.scrollTo({ left: Math.max(0, left) });
  }, [activeIndex]);

  // The opened case is portalled to <body> so it floats above the whole page.
  const openCase = useCallback((index: number, trigger?: HTMLElement | null) => {
    triggerRef.current = trigger ?? (document.activeElement instanceof HTMLElement ? document.activeElement : null);
    setCaseIndex(index);
  }, []);
  const closeCase = useCallback(() => {
    const trigger = triggerRef.current;
    triggerRef.current = null;
    // Focus immediately so it is restored even if the overlay unmounts later,
    // then double-check on the next frame once React has removed the portal.
    trigger?.focus?.();
    setCaseIndex(null);
    if (trigger) {
      window.requestAnimationFrame(() => {
        if (document.activeElement !== trigger) trigger.focus?.();
      });
    }
  }, []);
  const stepCase = useCallback((delta: number) => {
    setCaseIndex((current) => {
      if (current === null || projects.length === 0) return current;
      return (current + delta + projects.length) % projects.length;
    });
  }, [projects.length]);

  const openedProject = caseIndex !== null ? projects[caseIndex] : undefined;
  const overlay = openedProject && caseIndex !== null ? (
    <ProjectCase
      projects={projects}
      index={caseIndex}
      theme={theme}
      scroller={scroller}
      onClose={closeCase}
      onStep={stepCase}
    />
  ) : null;

  return (
    <section
      ref={sectionRef}
      className={`project-film ${animated ? 'project-film--scroll' : 'project-film--static'}${vertical ? ' project-film--vertical' : ''}`}
      data-theme={theme}
      data-mode={mode}
      style={sectionHeight ? { height: sectionHeight } : undefined}
      aria-label="Selected projects gallery"
    >
      <div className="project-film__stage" ref={viewportRef}>
        <div className="project-film__header">
          <div className="project-film__header-main">
            <span className="project-film__kicker">(02) Selected work</span>
            <h3 className="project-film__active-title">{currentProject?.name ?? 'Selected work'}</h3>
          </div>
          <div className="project-film__header-meta">
            <span className="project-film__count">{pad(projects.length)} Projects</span>
            <span className="project-film__counter">{pad(activeIndex + 1)} <i>/</i> {pad(projects.length)}</span>
          </div>
        </div>

        <div className="project-film__viewport" aria-label="Project reel">
          <motion.div ref={trackRef} className="project-film__track" style={trackX ? { x: trackX, paddingLeft: sidePad, paddingRight: sidePad } : undefined}>
            {projects.map((project, index) => (
              <FilmFrame
                key={project.name}
                project={project}
                index={index}
                total={projects.length}
                activeIndex={activeIndex}
                reducedMotion={reducedMotion || vertical}
                onOpenCase={openCase}
              />
            ))}
          </motion.div>
        </div>

        <nav ref={cueRef} className="project-film__cue-sheet" aria-label="Choose a project">
          {projects.map((project, index) => (
            <button
              key={project.name}
              type="button"
              className={index === activeIndex ? 'is-active' : ''}
              aria-label={`Go to ${project.name}`}
              aria-current={index === activeIndex ? 'step' : undefined}
              onClick={() => jumpToFrame(index)}
            >
              <span>{pad(index + 1)}</span>
            </button>
          ))}
        </nav>
      </div>

      {overlay && typeof document !== 'undefined' ? createPortal(overlay, document.body) : overlay}
    </section>
  );
}

function FilmFrame({ project, index, total, activeIndex, reducedMotion, onOpenCase }: {
  project: ProjectItem;
  index: number;
  total: number;
  activeIndex: number;
  reducedMotion: boolean;
  onOpenCase: (index: number, trigger?: HTMLElement | null) => void;
}) {
  const mark = projectMark(project);
  const distance = Math.abs(index - activeIndex);
  const isActive = distance === 0;
  const titleSize = project.name.length > 28
    ? 'clamp(21px, 7.9cqw, 36px)'
    : project.name.length > 20
      ? 'clamp(24px, 9.4cqw, 43px)'
      : 'clamp(30px, 12.6cqw, 56px)';
  const frameMotion = reducedMotion ? undefined : {
    scale: isActive ? 1 : distance === 1 ? 0.9 : 0.82,
    filter: isActive ? 'blur(0px)' : `blur(${distance === 1 ? 1.6 : 3.2}px)`,
    opacity: isActive ? 1 : distance === 1 ? 0.74 : 0.44,
  };
  const number = pad(index + 1);

  return (
    <motion.article
      id={`film-frame-${index}`}
      className={`project-film__frame${isActive ? ' is-active' : ''}`}
      data-project={slugify(project.name)}
      style={{ ['--mark-color' as string]: mark.color, ['--title-size' as string]: titleSize }}
      initial={false}
      animate={frameMotion}
      whileHover={reducedMotion || !isActive ? undefined : { y: -6 }}
      transition={{ type: 'spring', stiffness: 220, damping: 26, mass: 0.7 }}
    >
      <div className="project-film__cover">
        <div className="project-film__cover-meta">
          <span className="project-film__no">N°{number}</span>
          <span className="project-film__cover-tags">
            <span>{project.year}</span>
            <small>{project.category}</small>
          </span>
        </div>
        <div className="project-film__art" aria-hidden="true">
          <ProjectArt seed={index + 1} variant="cover" color={mark.color} />
        </div>
        <span className="project-film__stamp" aria-hidden="true">
          <FontAwesome5 name={mark.icon as never} brand={mark.brand} size={21} color={mark.color} />
        </span>
        <div className="project-film__cover-copy">
          <h4 className="project-film__title">{project.name}</h4>
          <div className="project-film__tags">{project.tags.map((tag) => <span key={tag}>{tag}</span>)}</div>
        </div>
      </div>
      <div className="project-film__bar">
        <span className="project-film__bar-label"><i aria-hidden="true" />{mark.label}</span>
        <button
          type="button"
          className="project-film__open"
          onClick={(event) => onOpenCase(index, event.currentTarget)}
          aria-label={`Open case: ${project.name}`}
          aria-haspopup="dialog"
        >
          OPEN CASE <span aria-hidden="true">→</span>
        </button>
      </div>
    </motion.article>
  );
}

function ProjectCase({ projects, index, theme, scroller, onClose, onStep }: {
  projects: ProjectItem[];
  index: number;
  theme: 'light' | 'dark';
  scroller: HTMLElement | null;
  onClose: () => void;
  onStep: (delta: number) => void;
}) {
  const project = projects[index];
  const mark = projectMark(project);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const closeRef = useRef<HTMLButtonElement | null>(null);
  const total = projects.length;
  const number = pad(index + 1);
  const isProfileLink = project.source === githubProfile;
  const slug = slugify(project.name);
  const words = project.name.split(' ');
  const titleSize = project.name.length > 28
    ? 'clamp(26px, 11.4cqw, 64px)'
    : project.name.length > 20
      ? 'clamp(32px, 15cqw, 80px)'
      : 'clamp(38px, 19cqw, 98px)';

  const [backdropDown, setBackdropDown] = useState(false);

  // Lock page scrolling while the case is open.
  useEffect(() => {
    const root = document.documentElement;
    const scrollerEl = scroller ?? resolveScroller();
    const previous = {
      scroller: scrollerEl?.style.overflow ?? '',
      html: root.style.overflow,
      body: document.body.style.overflow,
    };
    if (scrollerEl) scrollerEl.style.overflow = 'hidden';
    root.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
    return () => {
      if (scrollerEl) scrollerEl.style.overflow = previous.scroller;
      root.style.overflow = previous.html;
      document.body.style.overflow = previous.body;
    };
  }, [scroller]);

  // Focus starts on the close button; Escape closes and Tab stays inside the panel.
  useEffect(() => {
    const panel = panelRef.current;
    closeRef.current?.focus();
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        onClose();
        return;
      }
      if (event.key !== 'Tab' || !panel) return;
      const focusable = Array.from(panel.querySelectorAll<HTMLElement>('a[href], button:not([disabled])')).filter((element) => element.getClientRects().length > 0);
      if (focusable.length === 0) {
        event.preventDefault();
        panel.focus();
        return;
      }
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement;
      if (event.shiftKey && (active === first || active === panel)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && active === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', handleKeyDown, true);
    return () => document.removeEventListener('keydown', handleKeyDown, true);
  }, [onClose]);

  return (
    <div
      className="project-case"
      data-theme={theme}
      onMouseDown={(event) => setBackdropDown(event.target === event.currentTarget)}
      onClick={(event) => {
        // Close only when both press and release landed on the blurred backdrop.
        if (backdropDown && event.target === event.currentTarget) onClose();
      }}
    >
      <div
        ref={panelRef}
        className="project-case__panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby={`case-title-${index}`}
        tabIndex={-1}
        style={{ ['--mark-color' as string]: mark.color, ['--case-title-size' as string]: titleSize }}
      >
        <div className="project-case__glow project-case__glow--one" aria-hidden="true" />
        <div className="project-case__glow project-case__glow--two" aria-hidden="true" />

        <header className="project-case__top">
          <div className="project-case__top-id">
            <span className="project-case__kicker">CASE FILE <i>·</i> N°{number}</span>
            <span className="project-case__crumb">{number} / {pad(total)} <i>·</i> {project.category}</span>
          </div>
          <button ref={closeRef} type="button" className="project-case__close" onClick={onClose} aria-label="Close case">
            <span>CLOSE</span>
            <kbd>ESC</kbd>
            <span aria-hidden="true">✕</span>
          </button>
        </header>

        <div className="project-case__body">
          <div className="project-case__copy">
            <div className="project-case__eyebrow">
              <span className="project-case__dot" aria-hidden="true" />
              <span>{mark.label}</span>
              <i>·</i>
              <span>{project.year}</span>
            </div>
            <h3 id={`case-title-${index}`} className="project-case__title">
              {words.map((word, wordIndex) => (
                <React.Fragment key={`${word}-${wordIndex}`}>
                  {wordIndex > 0 ? ' ' : ''}
                  <span>{word}</span>
                </React.Fragment>
              ))}
            </h3>
            <p className="project-case__desc">{project.description}</p>

            <dl className="project-case__meta">
              <div>
                <dt>Year</dt>
                <dd>{project.year}</dd>
              </div>
              <div>
                <dt>Role</dt>
                <dd>{project.role}</dd>
              </div>
              <div>
                <dt>Tools</dt>
                <dd>{project.tags.join(' / ')}</dd>
              </div>
            </dl>

            <div className="project-case__tags">
              {project.tags.map((tag) => <span key={tag}>{tag}</span>)}
            </div>

            <div className="project-case__actions">
              <a
                className="project-case__source"
                href={project.source}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`View source for ${project.name} on GitHub (opens in a new tab)`}
              >
                <span>SOURCE</span>
                <span className="project-case__source-icon" aria-hidden="true">↗</span>
              </a>
              <span className="project-case__source-note">
                {isProfileLink ? 'GitHub profile · no public repo yet' : 'Repository on GitHub'}
              </span>
            </div>
            <span className="project-case__source-url">{project.source.replace(/^https?:\/\//, '')}</span>
          </div>

          <div className="project-case__visual">
            <ProjectArt seed={index + 1} variant="case" color={mark.color} />
            <div className="project-case__visual-top">
              <span>CASE N°{number}</span>
              <span>{project.year}</span>
            </div>
            <div className="project-case__visual-stamp" aria-hidden="true">
              <FontAwesome5 name={mark.icon as never} brand={mark.brand} size={28} color="#ffffff" />
            </div>
            <div className="project-case__visual-chip">
              <i aria-hidden="true" />
              {mark.label}
            </div>
            <div className="project-case__visual-cmd">
              <FontAwesome5 name="terminal" size={10} color="currentColor" />
              <span>./{slug} --open</span>
            </div>
          </div>
        </div>

        <footer className="project-case__foot">
          <span className="project-case__foot-note">HANDCRAFTED PORTFOLIO · FAHAD KHAN</span>
          <div className="project-case__pager">
            <button type="button" onClick={() => onStep(-1)} aria-label="Previous case">← PREV</button>
            <span className="project-case__pager-count">{number} / {pad(total)}</span>
            <button type="button" onClick={() => onStep(1)} aria-label="Next case">NEXT →</button>
          </div>
        </footer>
      </div>
    </div>
  );
}
