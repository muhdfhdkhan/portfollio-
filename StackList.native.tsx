import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { StackListProps } from './StackList.types';

export default function StackList({ groups, theme }: StackListProps) {
  const dark = theme === 'dark';
  const colors = dark
    ? { ink: '#edeae2', mute: '#a2aaa4', line: 'rgba(237,234,226,0.15)', card: '#181b19' }
    : { ink: '#15130f', mute: '#625e55', line: 'rgba(21,19,15,0.16)', card: '#fbf8f1' };
  const s = StyleSheet.create({
    list: { borderTopWidth: 1, borderTopColor: colors.line },
    row: { paddingVertical: 18, borderBottomWidth: 1, borderBottomColor: colors.line, gap: 12 },
    name: { flexDirection: 'row', alignItems: 'center', gap: 10 },
    dot: { width: 9, height: 9, borderRadius: 5 },
    label: { color: colors.ink, fontSize: 13, fontWeight: '600' },
    index: { color: colors.mute, fontSize: 8, letterSpacing: 1, marginLeft: 'auto' },
    chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 },
    chip: { paddingHorizontal: 11, paddingVertical: 7, borderWidth: 1, borderColor: colors.line, borderRadius: 20, backgroundColor: colors.card },
    chipText: { color: colors.ink, fontSize: 10 },
  });
  return <View style={s.list}>
    {groups.map((group, groupIndex) => <View key={group.name} style={s.row}>
      <View style={s.name}>
        <View style={[s.dot, { backgroundColor: group.color }]} />
        <Text style={s.label}>{group.name}</Text>
        <Text style={s.index}>0{groupIndex + 1}</Text>
      </View>
      <View style={s.chips}>{group.items.map((item) => <View key={item} style={s.chip}><Text style={s.chipText}>{item}</Text></View>)}</View>
    </View>)}
  </View>;
}
