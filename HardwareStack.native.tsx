import React from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import { useEffect, useRef } from 'react';
import type { HardwareStackProps } from './HardwareStack.types';

const layers = [
  { name: 'I/O + MEMORY', x: -18, y: 29 },
  { name: 'CPU SOCKET', x: -8, y: 13 },
  { name: 'CPU / LOGIC', x: 4, y: -3 },
  { name: 'COOLING / FAN', x: 16, y: -19 },
];

export default function HardwareStack({ reduceMotion, focus, theme }: HardwareStackProps) {
  const orange = theme === 'dark'
    ? ['#ff6a3d', '#e85a30', '#cf4b26', '#ff8a5c']
    : ['#d94722', '#c53f1d', '#b03718', '#e25a2b'];
  return (
    <View style={styles.scene} accessibilityRole="image" accessibilityLabel="Exploded computer stack with I/O board, CPU socket, processor and cooling fan">
      <View style={styles.shadow} />
      {layers.map((layer, index) => <View key={layer.name} style={[styles.board, focus === index && styles.boardFocused, {
        borderColor: orange[index],
        transform: [
          { perspective: 700 }, { rotateX: '52deg' }, { rotateZ: '-24deg' },
          { translateX: layer.x }, { translateY: layer.y },
        ],
        zIndex: index + 1,
      }]}>
        <View style={[styles.trace, styles.traceA, { backgroundColor: orange[index] }]} />
        <View style={[styles.trace, styles.traceB, { backgroundColor: orange[index] }]} />
        <View style={[styles.chip, { borderColor: orange[index] }]}><View style={[styles.core, { backgroundColor: orange[index] }]} /></View>
        <View style={styles.ramRow}>{[0, 1, 2, 3].map((slot) => <View key={slot} style={[styles.ram, { backgroundColor: orange[index] }]} />)}</View>
        {index === 3 && <Fan reduced={reduceMotion} />}
        {index === 0 && <Drive reduced={reduceMotion} />}
        <View style={styles.label}><Text style={[styles.labelText, { color: orange[index] }]}>{layer.name}</Text><Text style={styles.labelNumber}>0{index + 1}</Text></View>
      </View>)}
    </View>
  );
}

function Fan({ reduced }: { reduced: boolean }) {
  const rotation = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (reduced) return;
    const spin = Animated.loop(Animated.timing(rotation, { toValue: 1, duration: 920, easing: Easing.linear, useNativeDriver: true }));
    spin.start();
    return () => spin.stop();
  }, [reduced, rotation]);

  const spin = rotation.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });
  return <Animated.View style={[styles.fan, !reduced && { transform: [{ rotateZ: spin }] }]}>
    <View style={styles.fanRing} />
    {[0, 1, 2, 3].map((blade) => <View key={blade} style={[styles.blade, { transform: [{ rotateZ: `${blade * 90}deg` }] }]} />)}
    <View style={styles.fanHub} />
    {reduced && <View style={styles.fanStaticMark} />}
  </Animated.View>;
}

function Drive({ reduced }: { reduced: boolean }) {
  const rotation = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (reduced) return;
    const spin = Animated.loop(Animated.timing(rotation, { toValue: 1, duration: 4200, easing: Easing.linear, useNativeDriver: true }));
    spin.start();
    return () => spin.stop();
  }, [reduced, rotation]);
  const spin = rotation.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });
  return <View style={styles.driveBay}>
    <Animated.View style={[styles.drivePlatter, !reduced && { transform: [{ rotateZ: spin }] }]} />
    <View style={styles.driveHub} />
  </View>;
}

const styles = StyleSheet.create({
  scene: { width: '100%', height: '100%', alignItems: 'center', justifyContent: 'center' },
  shadow: { position: 'absolute', top: '69%', width: '56%', height: 24, borderRadius: 100, backgroundColor: 'rgba(21,19,15,0.28)', filter: 'blur(12px)' },
  board: { position: 'absolute', width: '66%', height: '40%', borderWidth: 1, backgroundColor: 'rgba(32,19,15,0.94)', shadowColor: '#2a1208', shadowOpacity: 0.26, shadowRadius: 10, shadowOffset: { width: 0, height: 8 } },
  boardFocused: { borderWidth: 2, borderColor: '#ff6a3d', shadowOpacity: 0.55, shadowRadius: 15 },
  trace: { position: 'absolute', height: 1, opacity: 0.8 },
  traceA: { top: '29%', left: '12%', width: '64%', transform: [{ rotateZ: '-12deg' }] },
  traceB: { right: '10%', bottom: '26%', width: '46%', transform: [{ rotateZ: '17deg' }] },
  chip: { position: 'absolute', top: '30%', left: '41%', width: 34, height: 28, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  core: { width: '55%', height: '55%', opacity: 0.8 },
  ramRow: { position: 'absolute', top: '15%', left: '12%', flexDirection: 'row', gap: 3 },
  ram: { width: 4, height: 18, opacity: 0.65 },
  label: { position: 'absolute', left: 10, right: 10, bottom: 8, flexDirection: 'row', justifyContent: 'space-between' },
  labelText: { fontSize: 7, fontWeight: '700', letterSpacing: 1.1 },
  labelNumber: { color: '#a2aaa4', fontSize: 7 },
  fan: { position: 'absolute', width: 52, height: 52, top: '25%', right: '18%', alignItems: 'center', justifyContent: 'center' },
  fanRing: { position: 'absolute', inset: 0, borderWidth: 2, borderColor: '#aeb8bf', borderRadius: 28 },
  blade: { position: 'absolute', top: 4, left: '50%', marginLeft: -4, width: 8, height: 18, borderRadius: 8, backgroundColor: '#bac3c8' },
  fanHub: { width: 13, height: 13, borderRadius: 7, backgroundColor: '#d2d8d9', borderWidth: 2, borderColor: '#58686e' },
  fanStaticMark: { position: 'absolute', width: 1, height: 42, backgroundColor: 'rgba(255,255,255,0.24)', transform: [{ rotateZ: '45deg' }] },
  driveBay: { position: 'absolute', width: 48, height: 34, right: '16%', bottom: '20%', borderWidth: 1, borderColor: '#9aa4b0', backgroundColor: '#15191e', alignItems: 'center', justifyContent: 'center' },
  drivePlatter: { width: 23, height: 23, borderRadius: 12, borderWidth: 2, borderColor: '#aeb8bf' },
  driveHub: { position: 'absolute', width: 6, height: 6, borderRadius: 3, backgroundColor: '#d94722' },
});
