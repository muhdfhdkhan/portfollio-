import './global.css';
import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  AccessibilityInfo,
  Animated,
  Appearance,
  Image,
  Linking,
  Platform,
  Pressable,
  ScrollView,
  type ScrollViewInstance,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { FontAwesome5 } from '@expo/vector-icons';
import { certifications, education, experience, profile, projects, socialProfiles, stack } from './content';
import HardwareStack from './HardwareStack';
import HeroBackdrop from './HeroBackdrop';
import MobileDock from './MobileDock';
import ProjectGallery from './ProjectGallery';
import CertificateGallery from './CertificateGallery';
import Timeline from './Timeline';
import StackList from './StackList';

type Theme = 'light' | 'dark';
type SectionId = 'about' | 'projects' | 'stack' | 'contact' | 'certs';

const portrait = require('./assets/fahad-cutout.webp');
const sections: { id: SectionId; label: string }[] = [
  { id: 'about', label: 'About' },
  { id: 'projects', label: 'Projects' },
  { id: 'stack', label: 'Stack' },
  { id: 'contact', label: 'Contact' },
  { id: 'certs', label: 'Certification' },
];
const dockItems: { id: SectionId; label: string; icon: string }[] = [
  { id: 'about', label: 'About', icon: 'user' },
  { id: 'projects', label: 'Projects', icon: 'layer-group' },
  { id: 'stack', label: 'Stack', icon: 'code' },
  { id: 'contact', label: 'Contact', icon: 'paper-plane' },
  { id: 'certs', label: 'Certs', icon: 'certificate' },
];

const palettes = {
  dark: {
    bg: '#0c0d0c', bg2: '#151716', card: '#181b19', ink: '#edeae2', mute: '#a2aaa4',
    line: 'rgba(237,234,226,0.15)', accent: '#ff6a3d', accentSoft: 'rgba(255,106,61,0.14)',
    glass: 'rgba(255,255,255,0.055)', glassLine: 'rgba(255,255,255,0.14)',
  },
  light: {
    bg: '#f1ece1', bg2: '#e7e0d1', card: '#fbf8f1', ink: '#15130f', mute: '#625e55',
    line: 'rgba(21,19,15,0.16)', accent: '#d94722', accentSoft: 'rgba(217,71,34,0.12)',
    glass: 'rgba(255,255,255,0.5)', glassLine: 'rgba(255,255,255,0.86)',
  },
};

/** Official brand marks + brand colours for the social links in Contact. */
const socialIcons: Record<string, { icon: string; color: string }> = {
  LinkedIn: { icon: 'linkedin-in', color: '#0a66c2' },
  GitHub: { icon: 'github', color: '#24292f' },
  WhatsApp: { icon: 'whatsapp', color: '#1da851' },
  Instagram: { icon: 'instagram', color: '#d62976' },
};

export default function App() {
  const { width, height } = useWindowDimensions();
  const wide = width >= 850;
  const railDocked = width >= 1000;
  const heroSplit = width >= 850;
  const aboutWide = width >= 1180;
  const tablet = width >= 620;
  const [theme, setTheme] = useState<Theme>(() => {
    if (Platform.OS === 'web') {
      try {
        const saved = window.localStorage.getItem('fk-theme');
        if (saved === 'light' || saved === 'dark') return saved;
      } catch { /* Use the system preference when storage is unavailable. */ }
    }
    return Appearance.getColorScheme() === 'light' ? 'light' : 'dark';
  });
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<SectionId | null>(null);
  const [cvOpen, setCvOpen] = useState(() => Platform.OS === 'web' && window.location.hash === '#cv');
  const [copied, setCopied] = useState(false);
  const [clock, setClock] = useState('--:--');
  const [loading, setLoading] = useState(true);
  const [reduceMotion, setReduceMotion] = useState(() => {
    if (Platform.OS !== 'web') return false;
    try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch { return false; }
  });
  const [hardwareFocus, setHardwareFocus] = useState(2);
  const scrollRef = useRef<ScrollViewInstance>(null);
  const scrollY = useRef(new Animated.Value(0)).current;
  const [webScrollElement, setWebScrollElement] = useState<HTMLElement | null>(null);
  const sectionOffsets = useRef<Partial<Record<SectionId, number>>>({});
  const colors = palettes[theme];
  const styles = useMemo(() => makeStyles(colors, width, wide, tablet, theme, height), [colors, width, wide, tablet, theme, height]);
  const syncWebScrollElement = () => {
    if (Platform.OS !== 'web') return;
    const node: unknown = scrollRef.current?.getScrollableNode();
    const scrollElement = node && typeof node === 'object' && 'scrollTop' in node
      ? node as HTMLElement
      : getWebScroller();
    if (scrollElement) setWebScrollElement(scrollElement);
  };
  const onScroll = useMemo(() => reduceMotion ? undefined : Animated.event(
    [{ nativeEvent: { contentOffset: { y: scrollY } } }],
    { useNativeDriver: true },
  ), [reduceMotion, scrollY]);
  const heroLayerScrollStyle = {
    transform: [
      { translateY: reduceMotion ? 0 : scrollY.interpolate({ inputRange: [0, 520], outputRange: [0, 70], extrapolate: 'clamp' }) },
      { rotateZ: reduceMotion ? '0deg' : scrollY.interpolate({ inputRange: [0, 520], outputRange: ['0deg', '8deg'], extrapolate: 'clamp' }) },
      { scale: reduceMotion ? 1 : scrollY.interpolate({ inputRange: [0, 520], outputRange: [1, 0.88], extrapolate: 'clamp' }) },
    ],
    opacity: reduceMotion ? 1 : scrollY.interpolate({ inputRange: [0, 400, 520], outputRange: [1, 0.86, 0.62], extrapolate: 'clamp' }),
  };
  const railScrollStyle = {
    transform: [
      { translateY: reduceMotion ? 0 : scrollY.interpolate({ inputRange: [0, 12000], outputRange: [0, 74], extrapolate: 'clamp' }) },
      { rotate: reduceMotion ? '0deg' : scrollY.interpolate({ inputRange: [0, 12000], outputRange: ['-18deg', '26deg'], extrapolate: 'clamp' }) },
    ],
  };

  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setReduceMotion).catch(() => undefined);
    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduceMotion);
    const updateClock = () => {
      setClock(new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Asia/Karachi', hour: '2-digit', minute: '2-digit',
      }).format(new Date()));
    };
    updateClock();
    const clockTimer = setInterval(updateClock, 30_000);
    return () => {
      clearInterval(clockTimer);
      subscription.remove();
    };
  }, []);

  useEffect(() => {
    if (Platform.OS !== 'web' || (!cvOpen && !menuOpen)) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        closeCv();
        setMenuOpen(false);
      }
    };
    const handlePopState = () => setCvOpen(window.location.hash === '#cv');
    document.addEventListener('keydown', handleKeyDown);
    window.addEventListener('popstate', handlePopState);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('popstate', handlePopState);
    };
  }, [cvOpen, menuOpen]);

  useEffect(() => {
    if (Platform.OS !== 'web') return;
    document.documentElement.style.backgroundColor = colors.bg;
    document.documentElement.style.colorScheme = theme;
    document.title = 'Fahad Khan | Full Stack Developer';
  }, [colors.bg, theme]);

  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const frame = window.requestAnimationFrame(syncWebScrollElement);
    return () => window.cancelAnimationFrame(frame);
  }, []);

  // Hero portrait + uppercase name block in from below once the intro clears.
  // The anime.js chunk is fetched on demand so the first paint stays light.
  useLayoutEffect(() => {
    if (Platform.OS !== 'web') return;
    const root = document.documentElement;
    if (reduceMotion) return;
    root.classList.add('hero-intro-pending');
    return () => root.classList.remove('hero-intro-pending');
  }, [reduceMotion]);

  useEffect(() => {
    if (Platform.OS !== 'web' || reduceMotion || loading) return;
    const root = document.documentElement;
    let cancelled = false;
    const running: { revert?: () => void }[] = [];
    const reveal = () => {
      const portraits = document.querySelectorAll<HTMLElement>('#hero-portrait');
      const lines = document.querySelectorAll<HTMLElement>('#hero-name-first, #hero-name-last');
      const extra = document.querySelectorAll<HTMLElement>('#hero-eyebrow, #hero-statement, #hero-actions');
      if (portraits.length === 0 && lines.length === 0) return;
      import('animejs/animation').then(({ animate }) => {
        if (cancelled) return;
        root.classList.remove('hero-intro-pending');
        running.push(animate(portraits, {
          opacity: [0, 1],
          translateY: [26, 0],
          scale: [0.93, 1],
          rotate: [-3, 0],
          duration: 900,
          ease: 'outExpo',
        }));
        running.push(animate(lines, {
          opacity: [0, 1],
          translateY: ['112%', '0%'],
          duration: 980,
          delay: (_target?: unknown, index = 0) => 110 + index * 95,
          ease: 'outExpo',
        }));
        running.push(animate(extra, {
          opacity: [0, 1],
          translateY: [10, 0],
          duration: 700,
          delay: (_target?: unknown, index = 0) => 380 + index * 70,
          ease: 'outCubic',
        }));
      }).catch(() => {
        root.classList.remove('hero-intro-pending');
      });
    };
    // Wait two frames so the section has painted before the first animation frame.
    const frame = window.requestAnimationFrame(() => window.requestAnimationFrame(reveal));
    return () => {
      cancelled = true;
      window.cancelAnimationFrame(frame);
      root.classList.remove('hero-intro-pending');
      running.forEach((animation) => animation.revert?.());
    };
  }, [loading, reduceMotion]);

  useEffect(() => {
    if (Platform.OS !== 'web' || !('IntersectionObserver' in window)) return;
    const scroller = webScrollElement ?? getWebScroller();
    if (!scroller) return;
    const focusBySection: Partial<Record<SectionId, number>> = {
      about: 2,
      projects: 2,
      stack: 1,
      contact: 0,
      certs: 0,
    };
    const observer = new IntersectionObserver((entries) => {
      const current = entries.filter((entry) => entry.isIntersecting).sort((a, b) => {
        const center = scroller.getBoundingClientRect().top + scroller.clientHeight * 0.4;
        return Math.abs(a.boundingClientRect.top - center) - Math.abs(b.boundingClientRect.top - center);
      })[0];
      if (!current) return;
      const id = (current.target as HTMLElement).id as SectionId;
      const focus = focusBySection[id];
      if (focus !== undefined) setHardwareFocus(focus);
    }, {
      root: scroller,
      rootMargin: `-${Math.round(scroller.clientHeight * 0.24)}px 0px -${Math.round(scroller.clientHeight * 0.48)}px 0px`,
      threshold: 0,
    });
    sections.forEach((section) => {
      const element = document.getElementById(section.id);
      if (element) observer.observe(element);
    });
    return () => observer.disconnect();
  }, [webScrollElement]);

  // Track which section owns the reading position so the desktop links and
  // the mobile crystal dock can highlight the current chapter.
  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const scroller = webScrollElement ?? getWebScroller();
    if (!scroller) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const probe = scroller.getBoundingClientRect().top + scroller.clientHeight * 0.42;
      let current: SectionId | null = null;
      sections.forEach((section) => {
        const element = document.getElementById(section.id);
        if (element && element.getBoundingClientRect().top <= probe) current = section.id;
      });
      setActiveSection(current);
    };
    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    update();
    scroller.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      scroller.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [webScrollElement]);

  const toggleTheme = () => {
    const next: Theme = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    if (Platform.OS === 'web') {
      try { window.localStorage.setItem('fk-theme', next); } catch { /* Ignore unavailable storage. */ }
    }
  };

  // Keep document-level theme hooks (CSS variables, browser chrome colour) in
  // sync when the visitor toggles the theme after the inline boot script ran.
  useEffect(() => {
    if (Platform.OS !== 'web') return;
    document.documentElement.dataset.theme = theme;
    const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    if (meta) meta.content = theme === 'dark' ? '#0c0d0c' : '#f1ece1';
  }, [theme]);

  const goTo = (id: SectionId) => {
    setMenuOpen(false);
    setActiveSection(id);
    if (Platform.OS === 'web') {
      const target = document.getElementById(id);
      const scroller = getWebScroller();
      if (target && scroller) {
        const headerHeight = document.getElementById('site-header')?.getBoundingClientRect().height ?? 88;
        const top = scroller.scrollTop + target.getBoundingClientRect().top - scroller.getBoundingClientRect().top - headerHeight;
        scrollWebScroller(scroller, top, !reduceMotion);
      }
    } else {
      scrollRef.current?.scrollTo({
        y: Math.max(0, (sectionOffsets.current[id] ?? 0) - 88),
        animated: !reduceMotion,
      });
    }
  };

  const scrollToTop = () => {
    setActiveSection(null);
    if (Platform.OS === 'web') scrollWebScroller(getWebScroller(), 0, !reduceMotion);
    else scrollRef.current?.scrollTo({ y: 0, animated: !reduceMotion });
  };

  const setProjectLayer = useCallback((index: number) => {
    const tags = projects[index]?.tags.map((tag) => tag.toLowerCase()) ?? [];
    if (tags.some((tag) => ['mysql', 'mongodb', 'postgresql', 'supabase', 'firebase', 'data', 'analytics'].includes(tag))) {
      setHardwareFocus(0);
    } else if (tags.some((tag) => ['python', 'api', 'ai', 'django'].includes(tag))) {
      setHardwareFocus(2);
    } else if (tags.some((tag) => ['react', 'html', 'mobile', 'expo', 'e-commerce'].includes(tag))) {
      setHardwareFocus(3);
    } else {
      setHardwareFocus(1);
    }
  }, []);

  const openCv = () => {
    if (Platform.OS === 'web' && window.location.hash !== '#cv') {
      window.history.pushState({ cv: true }, '', `${window.location.pathname}${window.location.search}#cv`);
    }
    setCvOpen(true);
  };

  const closeCv = () => {
    setCvOpen(false);
    if (Platform.OS === 'web' && window.location.hash === '#cv') {
      window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}`);
    }
  };

  const openLink = (url: string) => {
    if (!url) return;
    Linking.openURL(url).catch(() => undefined);
  };

  const copyEmail = async () => {
    if (Platform.OS !== 'web') {
      openLink(`mailto:${profile.email}`);
      return;
    }
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      openLink(`mailto:${profile.email}`);
    }
  };

  const downloadCv = () => {
    if (Platform.OS === 'web') {
      const previousTitle = document.title;
      document.title = 'Fahad-Khan-CV';
      window.print();
      window.setTimeout(() => { document.title = previousTitle; }, 500);
    }
  };

  const sectionLayout = (id: SectionId) => (event: { nativeEvent: { layout: { y: number } } }) => {
    sectionOffsets.current[id] = event.nativeEvent.layout.y;
  };

  const renderNavLinks = (mobile = false) => (
    <View style={mobile ? styles.mobileLinks : styles.navLinks}>
      {sections.map((section) => {
        const isActive = activeSection === section.id;
        return (
          <Pressable
            key={section.id}
            onPress={() => goTo(section.id)}
            accessibilityRole="link"
            accessibilityState={{ selected: isActive }}
            {...(Platform.OS === 'web' ? { 'aria-current': isActive ? 'location' : undefined, 'aria-selected': isActive } : {})}
            style={styles.navLink}
          >
            <Text style={[styles.navLinkText, isActive && styles.navLinkTextActive]}>{section.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );

  return (
    <View style={[styles.root, { backgroundColor: colors.bg }]}>
      <StatusBar style={theme === 'dark' ? 'light' : 'dark'} />
      <Animated.ScrollView
        ref={scrollRef}
        stickyHeaderIndices={[0]}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        onLayout={syncWebScrollElement}
        onScroll={onScroll}
        scrollEventThrottle={16}
      >
        <View nativeID="site-header" style={[styles.headerShell, { backgroundColor: colors.bg }]}>
          <View style={styles.header}>
            <Pressable onPress={scrollToTop} accessibilityRole="link" accessibilityLabel="Fahad Khan, home" style={styles.brand}>
              <View style={styles.brandMark}><Text style={styles.brandMarkText}>FK</Text></View>
              {wide && <View>
                <Text style={styles.brandName}>FAHAD KHAN</Text>
                <Text style={styles.availability}>●  AVAILABLE · {clock} PKT</Text>
              </View>}
            </Pressable>
            {wide && renderNavLinks()}
            <View style={styles.headerActions}>
              <Pressable onPress={toggleTheme} accessibilityRole="button" accessibilityLabel={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`} style={styles.iconButton}>
                <Text style={styles.iconButtonText}>{theme === 'dark' ? '☼' : '◐'}</Text>
              </Pressable>
              {!wide && Platform.OS !== 'web' && <Pressable onPress={() => setMenuOpen((value) => !value)} accessibilityRole="button" accessibilityLabel={menuOpen ? 'Close menu' : 'Open menu'} accessibilityState={{ expanded: menuOpen }} style={styles.iconButton}>
                <Text style={styles.menuGlyph}>{menuOpen ? '×' : '☰'}</Text>
              </Pressable>}
              <Pressable onPress={openCv} style={styles.cvNavButton} accessibilityRole="button" accessibilityLabel="Open CV"><Text style={styles.cvNavText}>CV</Text></Pressable>
            </View>
          </View>
          {!wide && Platform.OS !== 'web' && menuOpen && <View style={styles.mobileMenu}>{renderNavLinks(true)}</View>}
        </View>

        <View nativeID="site-content" style={[styles.content, railDocked && styles.contentWithRail]}>
          <View nativeID="hero" style={[styles.hero, heroSplit && styles.heroWide]}>
            <HeroBackdrop />
            <View style={styles.heroCopy}>
              <Text nativeID="hero-eyebrow" style={styles.eyebrow}>FULL STACK DEVELOPER · PAKISTAN</Text>
              <View nativeID="hero-identity" style={styles.heroIdentity}>
                <View style={styles.heroPortraitWrap}>
                  <View style={styles.heroPortraitBackdrop} />
                  <View nativeID="hero-portrait" style={styles.identityPortraitFrame}>
                    <Image source={portrait} style={styles.identityPortrait} resizeMode="cover" accessibilityLabel="Fahad Khan, Full Stack Developer" />
                  </View>
                </View>
                <View style={styles.heroIdentityCopy}>
                  <View style={styles.heroNameMask}>
                    <View nativeID="hero-name-first" style={styles.heroNameLine}>
                      <Text style={styles.heroTitle}>FAHAD</Text>
                    </View>
                  </View>
                  <View style={styles.heroNameMask}>
                    <View nativeID="hero-name-last" style={styles.heroNameLine}>
                      <Text style={[styles.heroTitle, styles.heroTitleAccent]}>KHAN</Text>
                    </View>
                  </View>
                </View>
              </View>
              <Text nativeID="hero-statement" style={styles.heroStatement}><Text style={styles.roleInline}>FOUNDER & CEO, NATIONAL TECH FORGE.</Text>{'\n'}Raw ideas in. Working systems out. <Text style={styles.heroMuted}>From the first table to the final tap.</Text></Text>
              <View nativeID="hero-actions" style={styles.heroActions}>
                <Pressable onPress={() => goTo('projects')} style={styles.primaryButton}><Text style={styles.primaryButtonText}>Projects</Text></Pressable>
                <Pressable onPress={openCv} style={styles.secondaryButton}><Text style={styles.secondaryButtonText}>CV</Text></Pressable>
              </View>
            </View>
            <View nativeID="hero-visual" style={styles.heroVisual}>
              <View nativeID="hero-stack" style={styles.heroStack}>
                <View style={styles.visualKicker}><Text style={styles.kickerText}>ONE PAIR OF HANDS</Text><Text style={styles.kickerRule} /></View>
                <Animated.View nativeID="hero-layer-stage" style={[styles.layerStage, heroLayerScrollStyle]}>
                  <HardwareStack reduceMotion={reduceMotion} focus={hardwareFocus} theme={theme} />
                </Animated.View>
              </View>
            </View>
          </View>

          <View nativeID="about" onLayout={sectionLayout('about')} style={styles.section}>
            <SectionIndex number="01" label="About" styles={styles} />
            <View style={[styles.aboutGrid, aboutWide && styles.aboutGridWide]}>
              <View style={styles.aboutMain}>
                <Text style={styles.sectionTitle}>Built by one pair of <Text style={styles.accentText}>hands.</Text></Text>
                <View style={styles.statsRow}>
                  <Stat value={profile.years} label="Years experience" styles={styles} />
                  <Stat value={profile.projectsCount} label="Projects" styles={styles} />
                  <Stat value={profile.cgpa} label="CGPA" styles={styles} />
                </View>
                <Text style={styles.bio}>I design the database, write the API and polish the interface. I build web apps, dashboards, mobile apps and ERP systems with a focus on <Text style={styles.bioStrong}>performance and user experience</Text>. I also build desktop apps in Python and .NET.</Text>
              </View>
              <View style={[styles.timelineColumns, tablet && styles.timelineColumnsWide]}>
                <Timeline title="Education" rows={education} theme={theme} reduceMotion={reduceMotion} />
                <Timeline title="Experience" rows={experience} theme={theme} reduceMotion={reduceMotion} />
              </View>
            </View>
          </View>

          <View nativeID="projects" onLayout={sectionLayout('projects')} style={styles.section}>
            <SectionIndex number="02" label="Selected work" styles={styles} />
            <View style={[styles.projectHeading, wide && styles.projectHeadingWide]}>
              <Text style={[styles.sectionTitle, styles.projectTitle]}>Systems that <Text style={styles.accentText}>run</Text> businesses.</Text>
              <Text style={styles.sectionAside}>A selection of practical tools, built around how people actually work.</Text>
            </View>
            <ProjectGallery projects={projects} theme={theme} viewportHeight={height} scrollElement={webScrollElement} onActiveProject={setProjectLayer} />
          </View>

          <View nativeID="stack" onLayout={sectionLayout('stack')} style={styles.section}>
            <SectionIndex number="03" label="The stack" styles={styles} />
            <View style={[styles.stackHeading, wide && styles.stackHeadingWide]}>
              <Text style={[styles.sectionTitle, styles.stackTitle]}>Every layer. <Text style={styles.accentText}>One developer.</Text></Text>
              <Text style={styles.sectionAside}>The tools change. The goal stays the same: useful, dependable software.</Text>
            </View>
            <StackList groups={stack} theme={theme} reduceMotion={reduceMotion} />
            <View style={styles.desktopNote}><Text style={styles.noteMark}>+</Text><Text style={styles.noteText}><Text style={styles.noteStrong}>Also building desktop apps</Text> in Python and .NET, with the same care as the web.</Text></View>
          </View>

          <View nativeID="contact" onLayout={sectionLayout('contact')} style={styles.section}>
            <SectionIndex number="04" label="Contact" styles={styles} />
            <View style={[styles.contactLayout, wide && styles.contactLayoutWide]}>
              <View style={styles.contactIntro}>
                <Text style={styles.sectionTitle}>Let's build the <Text style={styles.accentText}>whole thing.</Text></Text>
                <Text style={styles.contactBody}>Have a product idea, a workflow to improve, or a team looking for a full-stack developer? Tell me what you’re working on.</Text>
              </View>
              <View style={styles.contactDetails}>
                <Pressable nativeID="contact-email" onPress={() => openLink(`mailto:${profile.email}`)} accessibilityRole="link"><Text style={styles.email}>{profile.email}</Text></Pressable>
                <View style={styles.contactMeta}>
                  <Pressable onPress={() => openLink(`tel:${profile.phoneLink}`)} style={styles.contactMetaItem} accessibilityRole="link">
                    <FontAwesome5 name="phone" size={11} color={colors.accent} />
                    <Text style={styles.contactMetaText}>{profile.phone}</Text>
                  </Pressable>
                  <View style={styles.contactMetaItem}>
                    <FontAwesome5 name="map-marker-alt" size={11} color={colors.accent} />
                    <Text style={styles.contactMetaText}>{profile.location}</Text>
                  </View>
                </View>
                <View nativeID="contact-links" style={styles.socialRow}>
                  {socialProfiles.filter((item) => item.url && socialIcons[item.label]).map((item) => {
                    const brand = socialIcons[item.label];
                    return (
                      <Pressable
                        key={item.label}
                        nativeID={`contact-link-${item.label.toLowerCase()}`}
                        onPress={() => openLink(item.url)}
                        accessibilityRole="link"
                        accessibilityLabel={`${item.label}: ${item.handle}`}
                        style={({ pressed }) => [styles.socialButton, pressed && styles.socialButtonPressed]}
                      >
                        <View style={[styles.socialBadge, { backgroundColor: brand.color }]}>
                          <FontAwesome5 name={brand.icon as never} brand size={16} color="#ffffff" />
                        </View>
                        <View style={styles.socialCopy}>
                          <Text style={styles.socialText}>{item.label}</Text>
                          <Text style={styles.socialHandle} numberOfLines={1}>{item.handle}</Text>
                        </View>
                        <Text style={styles.socialArrow}>↗</Text>
                      </Pressable>
                    );
                  })}
                  <Pressable
                    nativeID="contact-link-cv"
                    onPress={openCv}
                    accessibilityRole="button"
                    accessibilityLabel="Open CV"
                    style={({ pressed }) => [styles.socialButton, pressed && styles.socialButtonPressed]}
                  >
                    <View style={[styles.socialBadge, { backgroundColor: colors.accentSoft }]}>
                      <FontAwesome5 name="file-alt" size={15} color={colors.accent} />
                    </View>
                    <View style={styles.socialCopy}>
                      <Text style={styles.socialText}>Curriculum Vitae</Text>
                      <Text style={styles.socialHandle} numberOfLines={1}>View or download CV</Text>
                    </View>
                    <Text style={styles.socialArrow}>↗</Text>
                  </Pressable>
                  <Pressable
                    nativeID="contact-link-copy"
                    onPress={copyEmail}
                    accessibilityRole="button"
                    accessibilityLabel="Copy email address"
                    style={({ pressed }) => [styles.socialButton, pressed && styles.socialButtonPressed]}
                  >
                    <View style={[styles.socialBadge, { backgroundColor: colors.accentSoft }]}>
                      <FontAwesome5 name={copied ? 'check' : 'copy'} size={14} color={colors.accent} />
                    </View>
                    <View style={styles.socialCopy}>
                      <Text style={styles.socialText}>{copied ? 'Email copied' : 'Copy email'}</Text>
                      <Text style={styles.socialHandle} numberOfLines={1}>{profile.email}</Text>
                    </View>
                    <Text style={styles.socialArrow}>{copied ? '✓' : '＋'}</Text>
                  </Pressable>
                </View>
                <Text style={styles.socialHint}>Connect on LinkedIn or GitHub, or send a message on WhatsApp — every link opens in a new tab.</Text>
              </View>
            </View>
          </View>

          <View nativeID="certs" onLayout={sectionLayout('certs')} style={styles.section}>
            <SectionIndex number="05" label="Certification" styles={styles} />
            <View style={[styles.certHeading, wide && styles.certHeadingWide]}>
              <Text style={[styles.sectionTitle, styles.certTitle]}>Always <Text style={styles.accentText}>learning.</Text></Text>
              <Text style={styles.sectionAside}>A few milestones along the way.</Text>
            </View>
            <CertificateGallery certificates={certifications} theme={theme} reduceMotion={reduceMotion} />
          </View>

          <View style={styles.footer}>
            <View style={styles.footerCopy}>
              <Text style={styles.footerText}>© {new Date().getFullYear()} Fahad Khan · Handcrafted Portfolio</Text>
              <Text style={styles.footerSub}>Designed and built by hand · Released under the MIT License</Text>
            </View>
            <View style={styles.footerActions}>
              <Pressable nativeID="footer-license" onPress={() => openLink('LICENSE.txt')} accessibilityRole="link" accessibilityLabel="Read the MIT License" style={styles.footerChip}>
                <Text style={styles.footerChipText}>MIT License</Text>
              </Pressable>
              <Pressable onPress={scrollToTop} accessibilityRole="button" style={styles.footerChip}>
                <Text style={styles.footerChipText}>Back to top ↑</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Animated.ScrollView>

      {!wide && <MobileDock items={dockItems} active={activeSection} theme={theme} onSelect={(id) => goTo(id as SectionId)} />}

      <Animated.View nativeID="global-layer-rail" style={[styles.globalLayerRail, railScrollStyle]} pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        {[0, 1, 2, 3].map((index) => <View key={index} nativeID={`rail-board-${index}`} style={[styles.railPlate, hardwareFocus === index && styles.railPlateActive, { transform: [{ translateY: -index * 10 }, { translateX: index * 7 }, { rotateZ: '-26deg' }], zIndex: index + 1 }]} />)}
        <View style={[styles.railCpu, hardwareFocus === 2 && styles.railPlateActive]}><Text style={styles.railCpuLabel}>CPU</Text></View>
        <View style={styles.railDrive}>
          <Animated.View nativeID="rail-hdd-platter" style={styles.railDrivePlatter}><View style={styles.railDriveHub} /></Animated.View>
        </View>
        <View nativeID="rail-data-trace" style={styles.railTrace} />
      </Animated.View>

      {cvOpen && <View style={styles.cvOverlay}>
        <View style={styles.cvToolbar}>
          <Text style={styles.cvToolbarLabel}>CV · Fahad-Khan-CV.pdf</Text>
          <View style={styles.cvToolbarActions}>
            <Pressable onPress={downloadCv} style={styles.cvDownload}><Text style={styles.cvToolbarButtonText}>Download PDF</Text></Pressable>
            <Pressable onPress={closeCv} style={styles.cvClose}><Text style={styles.cvToolbarButtonText}>Close ×</Text></Pressable>
          </View>
        </View>
        <ScrollView contentContainerStyle={styles.cvScroll}>
          <View nativeID="cv-print" style={styles.cvPage}>
            <View style={styles.cvSidebar}>
              <Image source={portrait} style={styles.cvPortrait} resizeMode="cover" accessibilityLabel="Fahad Khan" />
              <CvLabel>CONTACT</CvLabel>
              <Text style={styles.cvSideCopy}>{profile.email}{'\n'}{profile.phone}{'\n'}{profile.location}{'\n'}linkedin.com/in/muhdfhdkhan{'\n'}github.com/muhdfhdkhan</Text>
              <CvLabel>SKILLS</CvLabel>
              <Text style={styles.cvSideCopy}>React · JavaScript · Tailwind CSS{'\n'}Node.js · FastAPI · Laravel · REST{'\n'}Python · PHP · Django · Flask · Java · C++{'\n'}MongoDB · MySQL · PostgreSQL · Firebase · Supabase · Oracle{'\n'}Git · Vercel · Netlify · AWS{'\n'}Desktop apps: Python, .NET</Text>
              <CvLabel>CERTIFICATION</CvLabel>
              <Text style={styles.cvSideCopy}>{certifications.map((certificate) => `• ${certificate.title} · ${certificate.issuer}`).join('\n')}</Text>
            </View>
            <View style={styles.cvMain}>
              <Text style={styles.cvName}>Fahad Khan</Text>
              <Text style={styles.cvRole}>Full Stack Developer · Founder & CEO, National Tech Forge</Text>
              <CvLabel main>SUMMARY</CvLabel>
              <Text style={styles.cvBody}>Full Stack Developer building scalable web, mobile and desktop systems from database design to polished interfaces. Delivers ERP, POS, management and AI applications with clean, maintainable code.</Text>
              <CvLabel main>EXPERIENCE</CvLabel>
              {experience.map((item) => <CvItem key={item.title} title={`${item.title}, ${item.place}`} years={item.years} />)}
              <CvLabel main>EDUCATION</CvLabel>
              {education.map((item) => <CvItem key={item.title} title={`${item.title}, ${item.place}`} years={item.years} />)}
              <CvLabel main>SELECTED PROJECTS</CvLabel>
              {projects.slice(0, 7).map((project) => <Text key={project.name} style={styles.cvProject}><Text style={styles.cvProjectStrong}>{project.name}</Text> · {project.description}</Text>)}
            </View>
          </View>
        </ScrollView>
      </View>}

      {loading && <Preloader duration={reduceMotion ? 220 : 2000} reduceMotion={reduceMotion} onDone={() => setLoading(false)} styles={styles} backgroundColor={colors.bg} />}
    </View>
  );
}

/**
 * Layer-opening preloader. Every page load counts to 100 over a full 2s
 * (reduced-motion visitors skip quickly), then fades out over 0.36s.
 * It lives in its own component so the countdown only re-renders this small
 * overlay instead of the whole page while the rest of the site loads.
 */
function Preloader({ duration, reduceMotion, onDone, styles, backgroundColor }: {
  duration: number;
  reduceMotion: boolean;
  onDone: () => void;
  styles: ReturnType<typeof makeStyles>;
  backgroundColor: string;
}) {
  const [progress, setProgress] = useState(0);
  const fade = useRef(new Animated.Value(1)).current;
  const doneRef = useRef(onDone);
  doneRef.current = onDone;

  useEffect(() => {
    const start = Date.now();
    let fading = false;
    const timer = setInterval(() => {
      const next = Math.min(100, Math.round(((Date.now() - start) / Math.max(1, duration)) * 100));
      setProgress(next);
      if (next >= 100 && !fading) {
        fading = true;
        clearInterval(timer);
        Animated.timing(fade, { toValue: 0, duration: reduceMotion ? 0 : 360, useNativeDriver: true })
          .start(() => doneRef.current());
      }
    }, 40);
    return () => {
      clearInterval(timer);
      fade.stopAnimation();
    };
  }, [duration, fade, reduceMotion]);

  return (
    <Animated.View style={[styles.preloader, { opacity: fade, backgroundColor }]} pointerEvents="none">
      <View style={styles.preloadContent}>
        <View style={styles.preloadStack}>{[0, 1, 2, 3, 4].map((item) => <View key={item} style={[styles.preloadLayer, { transform: [{ translateY: -item * 7 }, { rotateZ: '-16deg' }] }]} />)}</View>
        <Text style={styles.preloadNumber}>{String(progress).padStart(3, '0')}</Text>
        <Text style={styles.preloadCaption}>OPENING LAYERS</Text>
      </View>
    </Animated.View>
  );
}

function SectionIndex({ number, label, styles }: { number: string; label: string; styles: ReturnType<typeof makeStyles> }) {
  return <View style={styles.sectionIndex}><Text style={styles.indexNumber}>({number})</Text><Text style={styles.indexLabel}>{label}</Text></View>;
}

function Stat({ value, label, styles }: { value: string; label: string; styles: ReturnType<typeof makeStyles> }) {
  return <View style={styles.stat}><Text style={styles.statValue}>{value}</Text><Text style={styles.statLabel}>{label}</Text></View>;
}

function CvLabel({ children, main = false }: { children: string; main?: boolean }) {
  return <Text style={[cvStyles.label, main && cvStyles.labelMain]}>{children}</Text>;
}

function CvItem({ title, years }: { title: string; years: string }) {
  return <View style={cvStyles.item}><Text style={cvStyles.itemTitle}>{title}</Text><Text style={cvStyles.itemDate}>{years}</Text></View>;
}

const cvStyles = StyleSheet.create({
  label: { color: '#ff6a3d', fontSize: 10, fontWeight: '700', letterSpacing: 1.5, marginTop: 22, marginBottom: 8 },
  labelMain: { borderBottomWidth: 1, borderBottomColor: '#dedbd4', paddingBottom: 5, marginTop: 19 },
  item: { marginBottom: 9 },
  itemTitle: { color: '#262521', fontSize: 12, fontWeight: '700', lineHeight: 17 },
  itemDate: { color: '#67635c', fontSize: 10, marginTop: 2 },
});

/**
 * Hero layout. The portrait and the two-line uppercase name share one row,
 * while the 3D layer stack takes the opposite column. On rail-docked screens
 * the hero bleeds into the dead band before the rail so both the portrait and
 * the stack can grow, and the hero stretches to fill the first viewport on
 * desktop instead of leaving a large gap under it.
 */
function getHeroLayout(width: number, viewportHeight: number) {
  const split = width >= 850;
  const gutter = width < 480 ? 22 : width < 850 ? 30 : 52;
  const rail = width >= 1000 ? 150 : 0;
  const header = 74;
  const contentWidth = Math.min(width, 1320);
  const contentLeft = (width - contentWidth) / 2;
  const inner = contentWidth - gutter * 2 - rail;
  const innerRight = contentLeft + contentWidth - gutter - rail;
  // Keep ~24px clear of the fixed rail (30px offset + 120px wide + gap).
  const safeRight = width - 174;
  const bleed = rail > 0 ? Math.max(0, Math.min(320, Math.round(safeRight - innerRight))) : 0;
  const usable = Math.max(240, inner + bleed);
  const columnGap = split ? (width >= 1000 ? 16 : 12) : 0;
  const copyWidth = split ? Math.round((usable - columnGap) * 0.57) : usable;
  const visualWidth = split ? usable - columnGap - copyWidth : usable;

  const portrait = split
    ? Math.round(copyWidth * 0.44)
    : width < 360 ? 104 : width < 400 ? 124 : width < 480 ? 144 : width < 700 ? 168 : 204;
  const portraitHeight = Math.round(portrait * 760 / 640);
  const gap = width < 400 ? 12 : split ? 20 : 16;
  // Anton is condensed: FAHAD is ~2.35em wide, so reserve ~2.62em per glyph
  // plus a small breathing gap and let the name run larger than a grotesque.
  const nameSize = Math.max(42, Math.min(128, Math.floor((copyWidth - (portrait + 10) - gap - 6) / 2.62)));

  const heroHeight = split ? Math.max(600, Math.min(900, viewportHeight - header)) : 0;
  const heroInnerHeight = split ? heroHeight - 84 : 0; // minus 32 top + 52 bottom padding
  const stackWidth = split ? visualWidth : Math.min(usable, 520);
  const stackHeight = split
    ? Math.max(380, heroInnerHeight)
    : Math.round(stackWidth * 0.96);

  return { split, gutter, portrait, portraitHeight, gap, nameSize, bleed, usable, copyWidth, visualWidth, columnGap, heroHeight, stackWidth, stackHeight };
}

function makeStyles(c: typeof palettes.dark, width: number, wide: boolean, tablet: boolean, theme: Theme, viewportHeight: number) {
  const gutter = width < 480 ? 22 : width < 850 ? 30 : 52;
  const hero = getHeroLayout(width, viewportHeight);
  return StyleSheet.create({
    root: { flex: 1, minHeight: Platform.OS === 'web' ? '100vh' as never : undefined, backgroundColor: c.bg },
    scrollContent: { flexGrow: 1, paddingBottom: Platform.OS === 'web' && !wide ? 108 : 0 },
    headerShell: { zIndex: 20, borderBottomWidth: 1, borderBottomColor: c.line },
    header: { minHeight: 74, width: '100%', maxWidth: 1320, alignSelf: 'center', paddingHorizontal: gutter, flexDirection: 'row', alignItems: 'center', gap: 22 },
    brand: { flexDirection: 'row', alignItems: 'center', gap: 11, minHeight: 48 },
    brandMark: { width: 36, height: 36, borderRadius: 10, backgroundColor: c.accent, alignItems: 'center', justifyContent: 'center' },
    brandMarkText: { color: '#fffaf4', fontSize: 12, fontWeight: '800', letterSpacing: 1 },
    brandName: { color: c.ink, fontSize: 12, fontWeight: '800', letterSpacing: 0.9 },
    availability: { color: c.mute, fontSize: 8, letterSpacing: 1, marginTop: 3 },
    navLinks: { flex: 1, flexDirection: 'row', justifyContent: 'center', gap: width < 1050 ? 13 : 25 },
    navLink: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 2 },
    navLinkText: { color: c.mute, fontSize: 12 },
    navLinkTextActive: { color: c.ink, fontWeight: '700' },
    headerActions: { flexDirection: 'row', alignItems: 'center', gap: 9, marginLeft: 'auto' },
    iconButton: { width: 42, height: 42, alignItems: 'center', justifyContent: 'center', borderRadius: 24, borderWidth: 1, borderColor: c.line },
    iconButtonText: { color: c.ink, fontSize: 20 },
    menuGlyph: { color: c.ink, fontSize: 21 },
    cvNavButton: { minHeight: 42, paddingHorizontal: 17, alignItems: 'center', justifyContent: 'center', borderRadius: 22, borderWidth: 1, borderColor: c.accent },
    cvNavText: { color: c.accent, fontSize: 12, fontWeight: '700' },
    mobileMenu: { width: '100%', paddingHorizontal: gutter, paddingBottom: 16, borderTopWidth: 1, borderTopColor: c.line },
    mobileLinks: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
    content: { width: '100%', maxWidth: 1320, alignSelf: 'center', paddingHorizontal: gutter },
    contentWithRail: { paddingRight: gutter + 150 },
    hero: { paddingTop: width < 850 ? 30 : 32, paddingBottom: width < 850 ? 48 : 52, gap: 18 },
    heroWide: { width: hero.usable, minHeight: hero.heroHeight, flexDirection: 'row', alignItems: 'center', gap: hero.columnGap },
    heroCopy: hero.split
      ? { width: hero.copyWidth, flexGrow: 0, flexShrink: 0, minWidth: 0, zIndex: 2 }
      : { width: '100%', minWidth: 0, zIndex: 2 },
    eyebrow: { color: c.mute, fontSize: 10, letterSpacing: 1.6, fontWeight: '600' },
    heroIdentity: { flexDirection: 'row', alignItems: 'center', gap: hero.gap, marginTop: 19 },
    heroPortraitWrap: { position: 'relative', flexShrink: 0, width: hero.portrait + 10, height: hero.portraitHeight + 10 },
    heroPortraitBackdrop: { position: 'absolute', left: 10, top: 10, width: hero.portrait, height: hero.portraitHeight, borderRadius: 20, backgroundColor: c.accent },
    identityPortraitFrame: { position: 'relative', zIndex: 1, width: hero.portrait, height: hero.portraitHeight, overflow: 'hidden', borderRadius: 20, borderWidth: 1, borderColor: c.accent, backgroundColor: c.bg2 },
    identityPortrait: { width: '100%', height: '100%' },
    heroIdentityCopy: { flex: 1, minWidth: 0 },
    heroNameMask: { overflow: 'hidden' },
    heroNameLine: { alignSelf: 'flex-start' },
    heroTitle: {
      color: c.ink,
      fontSize: hero.nameSize,
      lineHeight: Math.round(hero.nameSize * 1.03),
      ...(Platform.OS === 'web'
        ? { fontFamily: 'Anton, Impact, "Haettenschweiler", "Arial Narrow Bold", sans-serif', fontWeight: '400' as const, letterSpacing: Math.round(hero.nameSize * 0.006) }
        : { fontWeight: '800' as const, letterSpacing: Math.round(-hero.nameSize * 0.032) }),
    },
    heroTitleAccent: { color: c.accent },
    accentText: { color: c.accent },
    roleInline: { color: c.mute, fontSize: 9, lineHeight: 16, letterSpacing: 1, fontWeight: '600' },
    heroStatement: { color: c.ink, fontSize: width < 850 ? 17 : 21, lineHeight: width < 850 ? 24 : 29, maxWidth: 470, marginTop: 16 },
    heroMuted: { color: c.mute },
    heroActions: { flexDirection: 'row', flexWrap: 'wrap', gap: 11, marginTop: 27 },
    primaryButton: { minHeight: 49, paddingHorizontal: 21, alignItems: 'center', justifyContent: 'center', borderRadius: 28, backgroundColor: c.ink },
    primaryButtonText: { color: c.bg, fontSize: 13, fontWeight: '700' },
    secondaryButton: { minHeight: 49, paddingHorizontal: 21, alignItems: 'center', justifyContent: 'center', borderRadius: 28, borderWidth: 1, borderColor: c.line },
    secondaryButtonText: { color: c.ink, fontSize: 13, fontWeight: '600' },
    heroVisual: { position: 'relative', zIndex: 1, flex: 1, minWidth: 0, minHeight: width < 850 ? 0 : 490, justifyContent: 'center', alignItems: 'center', overflow: width < 850 ? 'visible' : 'hidden', gap: width < 850 ? 20 : 0 },
    heroStack: { position: 'relative', width: '100%', flex: 1, alignSelf: 'stretch', alignItems: 'center', justifyContent: 'center', zIndex: 2 },
    visualKicker: { position: 'absolute', top: 3, right: 0, alignItems: 'flex-end', gap: 8, zIndex: 10 },
    kickerText: { color: c.mute, fontSize: 9, letterSpacing: 1.6 },
    kickerRule: { height: 1, width: 56, backgroundColor: c.accent },
    layerStage: { width: hero.stackWidth, height: hero.stackHeight, alignItems: 'center', justifyContent: 'center' },
    section: { borderTopWidth: 1, borderTopColor: c.line, paddingTop: width < 768 ? 56 : 78, paddingBottom: width < 768 ? 64 : 94 },
    sectionIndex: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 26 },
    indexNumber: { color: c.accent, fontSize: 10, letterSpacing: 1 },
    indexLabel: { color: c.mute, fontSize: 10, letterSpacing: 1.2 },
    aboutGrid: { gap: 48 },
    aboutGridWide: { flexDirection: 'row', gap: 72 },
    aboutMain: { flex: 0.95 },
    sectionTitle: { color: c.ink, fontSize: width < 480 ? 36 : width < 850 ? 43 : 54, lineHeight: width < 850 ? 45 : 57, fontWeight: '700', letterSpacing: -2.2, maxWidth: 650 },
    statsRow: { flexDirection: 'row', gap: 18, marginTop: 34, marginBottom: 28 },
    stat: { flex: 1, borderTopWidth: 2, borderTopColor: c.accent, paddingTop: 11 },
    statValue: { color: c.ink, fontSize: width < 480 ? 26 : 34, fontWeight: '700', letterSpacing: -1.5 },
    statLabel: { color: c.mute, fontSize: width < 480 ? 9 : 11, marginTop: 4 },
    bio: { color: c.mute, fontSize: 15, lineHeight: 26, maxWidth: 530 },
    bioStrong: { color: c.ink, fontWeight: '600' },
    timelineColumns: { gap: 34 },
    timelineColumnsWide: { flex: 1, flexDirection: 'row', gap: 36, paddingTop: 8 },
    projectHeading: { marginBottom: 30, gap: 15 },
    projectHeadingWide: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', gap: 40 },
    projectTitle: { marginBottom: 0 },
    sectionAside: { color: c.mute, maxWidth: 270, fontSize: 13, lineHeight: 21 },
    tagList: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: width >= 850 ? 0 : 9, maxWidth: width >= 850 ? 270 : undefined },
    tag: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 20, borderWidth: 1, borderColor: c.line },
    tagText: { color: c.mute, fontSize: 8, letterSpacing: 0.4 },
    stackHeading: { marginBottom: 30, gap: 14 },
    stackHeadingWide: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', gap: 36 },
    stackTitle: { marginBottom: 0 },
    desktopNote: { flexDirection: 'row', alignItems: 'center', gap: 14, borderWidth: 1, borderColor: c.line, padding: 18, marginTop: 25 },
    noteMark: { color: c.accent, fontSize: 24, fontWeight: '300' },
    noteText: { color: c.mute, fontSize: 12, flex: 1, lineHeight: 19 },
    noteStrong: { color: c.ink, fontWeight: '700' },
    contactLayout: { gap: 30 },
    contactLayoutWide: { flexDirection: 'row', gap: 70 },
    contactIntro: { flex: 0.9 },
    contactBody: { color: c.mute, fontSize: 14, lineHeight: 23, marginTop: 18, maxWidth: 390 },
    contactDetails: { flex: 1.1, paddingTop: wide ? 18 : 0 },
    email: { color: c.ink, fontSize: width < 480 ? 20 : width < 850 ? 25 : 34, fontWeight: '700', letterSpacing: -1, textDecorationLine: 'underline', textDecorationColor: c.accent, textDecorationStyle: 'solid' },
    contactMeta: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 16, marginTop: 18 },
    contactMetaItem: { flexDirection: 'row', alignItems: 'center', gap: 7 },
    contactMetaText: { color: c.mute, fontSize: 12 },
    socialRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 26 },
    socialButton: { flexGrow: 1, flexBasis: width < 420 ? '100%' : 196, minHeight: 64, flexDirection: 'row', alignItems: 'center', gap: 12, paddingLeft: 12, paddingRight: 15, paddingVertical: 10, borderRadius: 18, borderWidth: 1, borderColor: c.glassLine, backgroundColor: c.glass },
    socialButtonPressed: { opacity: 0.82 },
    socialBadge: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: 'rgba(255,255,255,0.28)' },
    socialCopy: { flex: 1, minWidth: 0, gap: 3 },
    socialText: { color: c.ink, fontSize: 12, fontWeight: '700', letterSpacing: -0.1 },
    socialHandle: { color: c.mute, fontSize: 9.5, lineHeight: 13, letterSpacing: 0.1 },
    socialArrow: { color: c.mute, fontSize: 13, fontWeight: '600' },
    socialHint: { color: c.mute, fontSize: 10, lineHeight: 16, marginTop: 14 },
    certHeading: { marginBottom: 28, gap: 12 },
    certHeadingWide: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between' },
    certTitle: { marginBottom: 0 },
    footer: { borderTopWidth: 1, borderTopColor: c.line, paddingVertical: 24, flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 14 },
    footerCopy: { flexGrow: 1, flexShrink: 1, minWidth: 200, gap: 5 },
    footerText: { color: c.ink, fontSize: 11, fontWeight: '600', letterSpacing: 0.1 },
    footerSub: { color: c.mute, fontSize: 10, lineHeight: 15 },
    footerActions: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8 },
    footerChip: { minHeight: 34, paddingHorizontal: 13, borderRadius: 999, borderWidth: 1, borderColor: c.glassLine, backgroundColor: c.glass, justifyContent: 'center' },
    footerChipText: { color: c.ink, fontSize: 10, fontWeight: '600' },
    cvOverlay: { ...StyleSheet.absoluteFill, zIndex: 50, backgroundColor: '#737373' },
    cvToolbar: { minHeight: 58, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10, paddingHorizontal: 18, backgroundColor: '#131514' },
    cvToolbarLabel: { color: '#d8d5ce', fontSize: 10, letterSpacing: 1 },
    cvToolbarActions: { flexDirection: 'row', gap: 8 },
    cvDownload: { minHeight: 38, paddingHorizontal: 13, justifyContent: 'center', borderRadius: 24, backgroundColor: '#d94722' },
    cvClose: { minHeight: 38, paddingHorizontal: 13, justifyContent: 'center', borderRadius: 24, borderWidth: 1, borderColor: '#92938f' },
    cvToolbarButtonText: { color: '#fff', fontSize: 11, fontWeight: '600' },
    cvScroll: { paddingVertical: 24, paddingHorizontal: 12, alignItems: 'center' },
    cvPage: { width: '100%', maxWidth: 794, minHeight: 1123, flexDirection: width < 700 ? 'column' : 'row', backgroundColor: '#fff', shadowColor: '#000', shadowOpacity: 0.2, shadowRadius: 24, overflow: 'hidden' },
    cvSidebar: { width: width < 700 ? '100%' : 250, padding: 28, backgroundColor: '#171a19' },
    cvPortrait: { width: width < 700 ? 112 : '100%', height: width < 700 ? 140 : 250, alignSelf: width < 700 ? 'flex-start' : undefined },
    cvSideCopy: { color: '#d2d0c9', fontSize: 10, lineHeight: 17 },
    cvMain: { flex: 1, padding: width < 700 ? 25 : 36 },
    cvName: { color: '#1e201e', fontSize: 34, lineHeight: 40, fontWeight: '800', letterSpacing: -1.5 },
    cvRole: { color: '#cf4827', fontSize: 11, fontWeight: '600', marginTop: 5, lineHeight: 16 },
    cvBody: { color: '#3e3d39', fontSize: 11, lineHeight: 17 },
    cvProject: { color: '#45443f', fontSize: 9, lineHeight: 14, marginBottom: 5 },
    cvProjectStrong: { color: '#292824', fontWeight: '700' },
    preloader: { ...StyleSheet.absoluteFill, zIndex: 100, alignItems: 'center', justifyContent: 'center' },
    preloadContent: { alignItems: 'center' },
    preloadStack: { width: 88, height: 76, justifyContent: 'center', alignItems: 'center', marginBottom: 21 },
    preloadLayer: { position: 'absolute', width: 70, height: 50, borderWidth: 1, borderColor: c.accent, backgroundColor: c.accentSoft },
    preloadNumber: { color: c.ink, fontSize: 37, fontWeight: '700', letterSpacing: 2, fontVariant: ['tabular-nums'] },
    preloadCaption: { color: c.mute, fontSize: 9, letterSpacing: 2, marginTop: 5 },
    globalLayerRail: { position: 'absolute', right: 30, top: '45%', width: 120, height: 140, zIndex: 8 },
    railPlate: { position: 'absolute', top: 23, bottom: 23, left: 18, right: 18, borderWidth: 1, borderColor: theme === 'dark' ? 'rgba(255,106,61,0.45)' : 'rgba(217,71,34,0.4)', backgroundColor: c.accentSoft },
    railPlateActive: { borderWidth: 2, borderColor: c.accent, backgroundColor: c.accentSoft },
    railCpu: { position: 'absolute', left: 42, top: 43, width: 40, height: 34, borderWidth: 2, borderColor: c.accent, backgroundColor: c.card, alignItems: 'center', justifyContent: 'center', zIndex: 12 },
    railCpuLabel: { color: c.ink, fontSize: 7, fontWeight: '700', letterSpacing: 0.8 },
    railDrive: { position: 'absolute', right: 8, bottom: 14, width: 30, height: 25, borderWidth: 1, borderColor: c.mute, backgroundColor: c.bg2, alignItems: 'center', justifyContent: 'center', zIndex: 13 },
    railDrivePlatter: { width: 16, height: 16, borderRadius: 9, borderWidth: 1, borderColor: c.accent, alignItems: 'center', justifyContent: 'center' },
    railDriveHub: { width: 4, height: 4, borderRadius: 2, backgroundColor: c.accent },
    railTrace: { position: 'absolute', left: 15, top: 35, width: 82, height: 1, backgroundColor: c.accent, opacity: 0.7, transform: [{ rotateZ: '-22deg' }], zIndex: 12 },
  });
}

function getWebScroller(): HTMLElement | null {
  const root = document.getElementById('root');
  if (!root) return null;
  return Array.from(root.querySelectorAll<HTMLElement>('*')).find((element) => {
    const style = window.getComputedStyle(element);
    return style.overflowY === 'auto' || style.overflowY === 'scroll';
  }) ?? null;
}

/**
 * react-native-web patches `scrollTo` on the ScrollView DOM node with its own
 * React Native signature, which silently ignores the browser's `{ top, behavior }`
 * options. Call the native Element method directly so nav links, the hero
 * button and "back to top" really scroll the page.
 */
function scrollWebScroller(scroller: HTMLElement | null, top: number, smooth: boolean) {
  if (!scroller) return;
  const target = Math.max(0, top);
  const behavior: ScrollBehavior = smooth ? 'smooth' : 'auto';
  if (typeof Element !== 'undefined' && typeof Element.prototype.scrollTo === 'function') {
    const nativeScrollTo = Element.prototype.scrollTo as unknown as (this: Element, options: ScrollToOptions) => void;
    nativeScrollTo.call(scroller, { top: target, behavior });
  } else {
    scroller.scrollTop = target;
  }
}
