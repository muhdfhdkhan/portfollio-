import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import type { TimelineProps, TimelineRow } from './Timeline.types';

export default function Timeline({ title, rows, theme, reduceMotion }: TimelineProps) {
  const dark = theme === 'dark';
  const colors = dark
    ? { ink: '#edeae2', mute: '#a2aaa4', line: 'rgba(237,234,226,0.15)', accent: '#ff6a3d', accentSoft: 'rgba(255,106,61,0.14)', card: '#181b19' }
    : { ink: '#15130f', mute: '#625e55', line: 'rgba(21,19,15,0.16)', accent: '#d94722', accentSoft: 'rgba(217,71,34,0.1)', card: '#fbf8f1' };
  const styles = StyleSheet.create({
    root: { flex: 1 },
    headingRow: { flexDirection: 'row', alignItems: 'center', gap: 9 },
    headingDot: { width: 8, height: 8, borderRadius: 2, backgroundColor: colors.accent, transform: [{ rotate: '45deg' }] },
    heading: { color: colors.ink, fontSize: 16, fontWeight: '700', flex: 1 },
    count: { color: colors.mute, fontSize: 9, borderWidth: 1, borderColor: colors.line, borderRadius: 999, paddingHorizontal: 7, paddingVertical: 4, overflow: 'hidden' },
    rule: { height: 1, backgroundColor: colors.line, marginTop: 12 },
    ruleAccent: { width: 42, height: 1, backgroundColor: colors.accent },
    rows: { marginTop: 16, gap: 12 },
    row: { paddingVertical: 14, paddingLeft: 20, paddingRight: 16, borderWidth: 1, borderColor: colors.line, borderRadius: 14, backgroundColor: colors.card, overflow: 'hidden' },
    bar: { position: 'absolute', left: 0, top: 0, bottom: 0, width: 3, backgroundColor: colors.accent },
    top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
    date: { color: colors.accent, fontSize: 9, letterSpacing: 0.8, fontFamily: 'monospace', backgroundColor: colors.accentSoft, borderRadius: 999, paddingHorizontal: 9, paddingVertical: 4, overflow: 'hidden' },
    num: { color: colors.mute, fontSize: 9, letterSpacing: 0.8, fontFamily: 'monospace', opacity: 0.7 },
    title: { color: colors.ink, fontSize: 14, fontWeight: '700', marginTop: 9 },
    placeRow: { flexDirection: 'row', alignItems: 'center', gap: 7, marginTop: 4 },
    placeDot: { width: 4, height: 4, borderRadius: 2, backgroundColor: colors.accent, opacity: 0.8 },
    place: { color: colors.mute, fontSize: 12 },
  });
  return <View style={styles.root}>
    <View style={styles.headingRow}>
      <View style={styles.headingDot} />
      <Text style={styles.heading}>{title}</Text>
      <Text style={styles.count}>{String(rows.length).padStart(2, '0')}</Text>
    </View>
    <View style={styles.rule}><View style={styles.ruleAccent} /></View>
    <View style={styles.rows}>
      {rows.map((row, index) => <TimelineEntry key={`${row.title}-${row.years}`} row={row} index={index} reduceMotion={reduceMotion} styles={styles} />)}
    </View>
  </View>;
}

function TimelineEntry({ row, index, reduceMotion, styles }: { row: TimelineRow; index: number; reduceMotion: boolean; styles: ReturnType<typeof StyleSheet.create> }) {
  const progress = useRef(new Animated.Value(reduceMotion ? 1 : 0)).current;
  useEffect(() => {
    if (reduceMotion) return;
    const reveal = Animated.timing(progress, { toValue: 1, duration: 520, delay: 120 + index * 90, useNativeDriver: true });
    reveal.start();
    return () => reveal.stop();
  }, [index, progress, reduceMotion]);
  return <Animated.View style={[styles.row, !reduceMotion && { opacity: progress, transform: [{ translateY: progress.interpolate({ inputRange: [0, 1], outputRange: [22, 0] }) }, { scale: progress.interpolate({ inputRange: [0, 1], outputRange: [0.97, 1] }) }] }]}>
    <View style={styles.bar} />
    <View style={styles.top}>
      <Text style={styles.date}>{row.years}</Text>
      <Text style={styles.num}>{String(index + 1).padStart(2, '0')}</Text>
    </View>
    <Text style={styles.title}>{row.title}</Text>
    <View style={styles.placeRow}><View style={styles.placeDot} /><Text style={styles.place}>{row.place}</Text></View>
  </Animated.View>;
}
