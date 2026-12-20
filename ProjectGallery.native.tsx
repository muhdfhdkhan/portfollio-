import React, { useState } from 'react';
import { Linking, Modal, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { FontAwesome5 } from '@expo/vector-icons';
import type { ProjectGalleryProps, ProjectItem } from './ProjectGallery.types';
import { projectMark } from './project-marks';
import { githubProfile } from './content';
import ProjectArt from './ProjectArt';

const pad = (value: number) => String(value).padStart(2, '0');

export default function ProjectGallery({ projects, theme, onActiveProject }: ProjectGalleryProps) {
  const { width } = useWindowDimensions();
  const [caseIndex, setCaseIndex] = useState<number | null>(null);
  const dark = theme === 'dark';
  const colors = dark
    ? { ink: '#edeae2', mute: '#a2aaa4', card: '#181b19', paper: '#eae3d3', paperInk: '#1a1814', paperMute: '#5f594d', line: 'rgba(237,234,226,0.15)', accent: '#ff6a3d' }
    : { ink: '#15130f', mute: '#625e55', card: '#fbf8f1', paper: '#f3ede0', paperInk: '#171511', paperMute: '#655e50', line: 'rgba(21,19,15,0.16)', accent: '#d94722' };
  const wide = width >= 640;
  const s = StyleSheet.create({
    root: { width: '100%', gap: 16 },
    header: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', gap: 16, paddingBottom: 12, borderBottomWidth: 1, borderBottomColor: colors.line },
    kicker: { color: colors.mute, fontSize: 9, letterSpacing: 1.4, textTransform: 'uppercase', fontWeight: '600' },
    activeTitle: { color: colors.ink, fontSize: wide ? 24 : 20, fontWeight: '800', marginTop: 5, textTransform: 'uppercase' },
    counter: { color: colors.ink, fontSize: 11, fontFamily: 'monospace' },
    list: { flexDirection: 'row', flexWrap: 'wrap', gap: 22, justifyContent: 'center' },
    frame: { width: wide ? (width >= 1080 ? '31%' : '47%') : '100%', maxWidth: 440, borderRadius: 22, overflow: 'hidden', borderWidth: 1, borderColor: colors.line, backgroundColor: colors.paper },
    cover: { height: wide ? 380 : Math.min(430, Math.max(360, width * 1.02)), padding: 16, overflow: 'hidden' },
    coverMeta: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', zIndex: 2 },
    numberPill: { alignSelf: 'flex-start', paddingHorizontal: 9, paddingVertical: 5, borderRadius: 999, backgroundColor: colors.paperInk },
    numberText: { color: colors.paper, fontSize: 10, fontWeight: '700', fontFamily: 'monospace' },
    coverTags: { alignItems: 'flex-end' },
    year: { color: colors.paperInk, fontSize: 9, fontWeight: '700', letterSpacing: 1, fontFamily: 'monospace' },
    category: { color: colors.paperMute, fontSize: 8, letterSpacing: 1, marginTop: 4, textTransform: 'uppercase', fontFamily: 'monospace' },
    stamp: { position: 'absolute', top: 56, right: 16, width: 50, height: 50, borderRadius: 25, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.paper, borderWidth: 1.5, borderColor: colors.paperInk, transform: [{ rotate: '-5deg' }], zIndex: 2 },
    coverCopy: { marginTop: 'auto', zIndex: 2 },
    title: { color: colors.paperInk, fontSize: width < 380 ? 34 : 42, lineHeight: width < 380 ? 35 : 43, fontWeight: '900', letterSpacing: -1.2, textTransform: 'uppercase' },
    tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 5, marginTop: 12 },
    tag: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 999, borderWidth: 1, borderColor: 'rgba(26,24,20,0.22)', color: colors.paperInk, fontSize: 8, letterSpacing: 0.7, textTransform: 'uppercase', fontFamily: 'monospace' },
    bar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10, paddingHorizontal: 14, paddingVertical: 10, borderTopWidth: 1, borderTopColor: 'rgba(26,24,20,0.18)' },
    barLabel: { color: colors.paperMute, fontSize: 8, letterSpacing: 0.9, textTransform: 'uppercase', fontFamily: 'monospace', flexShrink: 1 },
    open: { paddingHorizontal: 14, paddingVertical: 9, borderRadius: 999, backgroundColor: colors.paperInk },
    openText: { color: colors.paper, fontSize: 9, fontWeight: '700', letterSpacing: 1, fontFamily: 'monospace' },
    backdrop: { flex: 1, backgroundColor: 'rgba(5,7,6,0.72)', justifyContent: 'center', padding: wide ? 28 : 10 },
    panel: { maxHeight: '94%', borderRadius: 26, overflow: 'hidden', borderWidth: 1, borderColor: 'rgba(255,255,255,0.18)', backgroundColor: '#131615', padding: 18 },
    caseTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 10 },
    caseKicker: { color: '#ff8a63', fontSize: 9, fontWeight: '700', letterSpacing: 1.4, fontFamily: 'monospace' },
    close: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 999, borderWidth: 1, borderColor: 'rgba(255,255,255,0.22)', backgroundColor: 'rgba(255,255,255,0.08)' },
    closeText: { color: '#f1ece1', fontSize: 9, fontWeight: '700', letterSpacing: 1, fontFamily: 'monospace' },
    caseScroll: { marginTop: 14 },
    caseContent: { gap: 16, paddingBottom: 8, flexDirection: wide ? 'row' : 'column' },
    caseCopy: { flex: 1, gap: 12 },
    caseVisual: { width: wide ? 260 : '100%', height: wide ? 340 : 230, borderRadius: 20, overflow: 'hidden', backgroundColor: '#1b201e', borderWidth: 1, borderColor: 'rgba(255,255,255,0.14)', alignItems: 'center', justifyContent: 'center' },
    caseVisualIcon: { position: 'absolute', top: 16, left: 16, width: 54, height: 54, borderRadius: 27, alignItems: 'center', justifyContent: 'center' },
    caseTitle: { color: '#f3eee3', fontSize: 38, lineHeight: 39, fontWeight: '900', letterSpacing: -1.2, textTransform: 'uppercase' },
    caseDesc: { color: '#b3b9b3', fontSize: 13, lineHeight: 21 },
    caseMeta: { flexDirection: 'row', gap: 18, paddingVertical: 10, borderTopWidth: 1, borderBottomWidth: 1, borderColor: 'rgba(255,255,255,0.12)' },
    caseMetaLabel: { color: '#8b938d', fontSize: 8, letterSpacing: 1.2, fontFamily: 'monospace' },
    caseMetaValue: { color: '#f1ece1', fontSize: 11, marginTop: 4, fontWeight: '600' },
    caseTags: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
    caseTag: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 999, borderWidth: 1, borderColor: 'rgba(255,255,255,0.18)', backgroundColor: 'rgba(255,255,255,0.07)' },
    caseTagText: { color: '#e6e1d6', fontSize: 9, fontFamily: 'monospace', textTransform: 'uppercase', letterSpacing: 0.6 },
    source: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 18, paddingVertical: 12, borderRadius: 999, backgroundColor: '#efe9dc' },
    sourceText: { color: '#151411', fontSize: 11, fontWeight: '800', letterSpacing: 1.1, fontFamily: 'monospace' },
    sourceUrl: { color: '#8b938d', fontSize: 9, fontFamily: 'monospace' },
  });

  const opened = caseIndex !== null ? projects[caseIndex] : undefined;
  const openedMark = opened ? projectMark(opened) : null;

  return (
    <View style={s.root}>
      <View style={s.header}>
        <View style={{ flex: 1 }}>
          <Text style={s.kicker}>(02) Selected work</Text>
          <Text style={s.activeTitle}>{projects[caseIndex ?? 0]?.name ?? 'Selected work'}</Text>
        </View>
        <Text style={s.counter}>{pad(projects.length)} PROJECTS</Text>
      </View>

      <View style={s.list}>
        {projects.map((project, index) => {
          const mark = projectMark(project);
          return (
            <View key={project.name} style={s.frame}>
              <View style={s.cover}>
                <ProjectArt seed={index + 1} variant="cover" color={mark.color} style={StyleSheet.absoluteFill} />
                <View style={s.coverMeta}>
                  <View style={s.numberPill}><Text style={s.numberText}>N°{pad(index + 1)}</Text></View>
                  <View style={s.coverTags}>
                    <Text style={s.year}>{project.year}</Text>
                    <Text style={s.category}>{project.category}</Text>
                  </View>
                </View>
                <View style={[s.stamp, { borderColor: mark.color }]}>
                  <FontAwesome5 name={mark.icon as never} brand={mark.brand} size={20} color={mark.color} />
                </View>
                <View style={s.coverCopy}>
                  <Text style={s.title}>{project.name}</Text>
                  <View style={s.tags}>{project.tags.map((tag) => <Text key={tag} style={s.tag}>{tag}</Text>)}</View>
                </View>
              </View>
              <View style={s.bar}>
                <Text style={s.barLabel} numberOfLines={1}>{mark.label}</Text>
                <Pressable
                  onPress={() => {
                    setCaseIndex(index);
                    onActiveProject?.(index);
                  }}
                  accessibilityRole="button"
                  accessibilityLabel={`Open case: ${project.name}`}
                  style={s.open}
                >
                  <Text style={s.openText}>OPEN CASE →</Text>
                </Pressable>
              </View>
            </View>
          );
        })}
      </View>

      <Modal visible={!!opened} transparent animationType="fade" onRequestClose={() => setCaseIndex(null)}>
        {opened && openedMark && caseIndex !== null && (
          <View style={s.backdrop}>
            <View style={s.panel}>
              <View style={s.caseTop}>
                <Text style={s.caseKicker}>CASE FILE · N°{pad(caseIndex + 1)} · {opened.category.toUpperCase()}</Text>
                <Pressable onPress={() => setCaseIndex(null)} style={s.close} accessibilityRole="button" accessibilityLabel="Close case">
                  <Text style={s.closeText}>CLOSE ✕</Text>
                </Pressable>
              </View>
              <ScrollView style={s.caseScroll} contentContainerStyle={s.caseContent} showsVerticalScrollIndicator={false}>
                <View style={s.caseCopy}>
                  <Text style={s.caseTitle}>{opened.name}</Text>
                  <Text style={s.caseDesc}>{opened.description}</Text>
                  <View style={s.caseMeta}>
                    <View style={{ flex: 1 }}><Text style={s.caseMetaLabel}>YEAR</Text><Text style={s.caseMetaValue}>{opened.year}</Text></View>
                    <View style={{ flex: 1.4 }}><Text style={s.caseMetaLabel}>ROLE</Text><Text style={s.caseMetaValue}>{opened.role}</Text></View>
                    <View style={{ flex: 1.4 }}><Text style={s.caseMetaLabel}>TOOLS</Text><Text style={s.caseMetaValue}>{opened.tags.join(' / ')}</Text></View>
                  </View>
                  <View style={s.caseTags}>{opened.tags.map((tag) => <View key={tag} style={s.caseTag}><Text style={s.caseTagText}>{tag}</Text></View>)}</View>
                  <Pressable
                    onPress={() => { Linking.openURL(opened.source).catch(() => undefined); }}
                    accessibilityRole="link"
                    accessibilityLabel={`Open source for ${opened.name}`}
                    style={s.source}
                  >
                    <Text style={s.sourceText}>SOURCE ↗</Text>
                  </Pressable>
                  <Text style={s.sourceUrl}>
                    {opened.source === githubProfile ? 'GitHub profile (fallback)' : opened.source.replace(/^https?:\/\//, '')}
                  </Text>
                </View>
                <View style={s.caseVisual}>
                  <ProjectArt seed={caseIndex + 1} variant="case" color={openedMark.color} style={StyleSheet.absoluteFill} />
                  <View style={[s.caseVisualIcon, { backgroundColor: openedMark.color }]}>
                    <FontAwesome5 name={openedMark.icon as never} brand={openedMark.brand} size={24} color="#fff" />
                  </View>
                </View>
              </ScrollView>
            </View>
          </View>
        )}
      </Modal>
    </View>
  );
}
