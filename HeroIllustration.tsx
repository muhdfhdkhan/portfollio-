import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { FontAwesome5 } from '@expo/vector-icons';
import ProjectArt from './ProjectArt';

export type HeroIllustrationProps = {
  theme: 'light' | 'dark';
  /** Scrolls the page to the projects section. */
  onOpen: () => void;
};

/**
 * Native fallback for the hero's editorial cover card. The web version
 * (HeroIllustration.web.tsx) reuses the project-cover styling and contour art.
 */
export default function HeroIllustration({ theme, onOpen }: HeroIllustrationProps) {
  const accent = theme === 'light' ? '#c2411c' : '#d94722';
  return (
    <View style={styles.card}>
      <View style={styles.cover}>
        <View style={styles.meta}>
          <View style={styles.no}><Text style={styles.noText}>N°00</Text></View>
          <View style={styles.metaRight}>
            <Text style={styles.year}>2026</Text>
            <Text style={styles.category}>FULL STACK DEVELOPER</Text>
          </View>
        </View>
        <ProjectArt seed={23} variant="cover" color={accent} style={StyleSheet.absoluteFill as never} />
        <View style={styles.stamp}><FontAwesome5 name="terminal" size={16} color={accent} /></View>
        <View style={styles.copy}>
          <Text style={styles.title}>FAHAD KHAN</Text>
          <View style={styles.tags}>
            {['Web', 'Mobile', 'Desktop'].map((tag) => <View key={tag} style={styles.tag}><Text style={styles.tagText}>{tag}</Text></View>)}
          </View>
        </View>
      </View>
      <View style={styles.bar}>
        <Text style={styles.barLabel}>PORTFOLIO · PAKISTAN</Text>
        <Pressable onPress={onOpen} accessibilityRole="button" accessibilityLabel="View selected work" style={styles.open}>
          <Text style={styles.openText}>VIEW WORK →</Text>
        </Pressable>
      </View>
    </View>
  );
}

const ink = '#1b1915';
const paper = '#ebe4d4';

const styles = StyleSheet.create({
  card: { width: '100%', maxWidth: 320, borderRadius: 22, overflow: 'hidden', borderWidth: 1, borderColor: 'rgba(27,25,21,0.22)', backgroundColor: paper, shadowColor: '#000', shadowOpacity: 0.3, shadowRadius: 18, shadowOffset: { width: 0, height: 12 } },
  cover: { position: 'relative', minHeight: 330, padding: 15, overflow: 'hidden' },
  meta: { zIndex: 2, flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 10 },
  no: { paddingHorizontal: 9, paddingVertical: 5, borderRadius: 999, backgroundColor: ink },
  noText: { color: paper, fontSize: 9, fontWeight: '700', letterSpacing: 1 },
  metaRight: { alignItems: 'flex-end', gap: 4 },
  year: { color: ink, fontSize: 9, fontWeight: '700', letterSpacing: 1 },
  category: { color: '#625b4e', fontSize: 7, fontWeight: '600', letterSpacing: 1 },
  stamp: { position: 'absolute', top: 48, right: 14, zIndex: 2, width: 44, height: 44, borderRadius: 22, borderWidth: 1.5, borderColor: ink, backgroundColor: paper, alignItems: 'center', justifyContent: 'center' },
  copy: { zIndex: 2, marginTop: 'auto', paddingTop: 96 },
  title: { color: ink, fontFamily: 'Anton', fontSize: 32, lineHeight: 34 },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 5, marginTop: 10 },
  tag: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 999, borderWidth: 1, borderColor: 'rgba(27,25,21,0.2)' },
  tagText: { color: ink, fontSize: 8, fontWeight: '600', letterSpacing: 0.6, textTransform: 'uppercase' },
  bar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8, paddingVertical: 9, paddingLeft: 14, paddingRight: 9, borderTopWidth: 1, borderTopColor: 'rgba(27,25,21,0.2)' },
  barLabel: { color: '#625b4e', fontSize: 7, fontWeight: '600', letterSpacing: 0.9 },
  open: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 999, backgroundColor: ink },
  openText: { color: paper, fontSize: 8, fontWeight: '700', letterSpacing: 0.9 },
});
