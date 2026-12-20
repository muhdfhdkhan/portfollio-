import React, { useRef, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  type ScrollViewInstance,
} from 'react-native';
import { FontAwesome5 } from '@expo/vector-icons';

type Certificate = { issuer: string; title: string };
type Props = { certificates: Certificate[]; theme: 'light' | 'dark'; reduceMotion: boolean };

export default function CertificateGallery({ certificates, theme, reduceMotion }: Props) {
  const { width } = useWindowDimensions();
  const scrollRef = useRef<ScrollViewInstance>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const colors = theme === 'dark'
    ? { bg: '#151716', card: '#181b19', ink: '#edeae2', mute: '#a2aaa4', line: 'rgba(237,234,226,0.16)', accent: '#ff6a3d' }
    : { bg: '#e7e0d1', card: '#fbf8f1', ink: '#15130f', mute: '#625e55', line: 'rgba(21,19,15,0.17)', accent: '#d94722' };
  const cardWidth = width < 480 ? Math.min(280, width - 58) : width < 850 ? 312 : 350;
  const stride = cardWidth + 14;
  const styles = StyleSheet.create({
    root: { width: '100%' },
    controls: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 },
    counter: { color: colors.mute, fontSize: 10, letterSpacing: 1.2, fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace' },
    arrows: { flexDirection: 'row', gap: 8 },
    arrow: { width: 42, height: 42, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: colors.line, backgroundColor: colors.card },
    arrowDisabled: { opacity: 0.42 },
    scroll: { marginHorizontal: -8 },
    track: { paddingHorizontal: 8, gap: 14 },
    card: { width: cardWidth, minHeight: 240, padding: 21, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.card, justifyContent: 'space-between' },
    cardTop: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' },
    iconPlate: { width: 54, height: 54, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: colors.line, backgroundColor: colors.bg },
    index: { color: colors.accent, fontSize: 9, letterSpacing: 1.1, fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace' },
    issuer: { color: colors.mute, fontSize: 10, letterSpacing: 1, textTransform: 'uppercase', marginTop: 20 },
    title: { color: colors.ink, fontSize: 22, lineHeight: 28, fontWeight: '700', letterSpacing: -0.8, marginTop: 8 },
    bottom: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 27, paddingTop: 12, borderTopWidth: 1, borderTopColor: colors.line },
    foot: { color: colors.mute, fontSize: 8, letterSpacing: 1.1, fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace' },
  });

  const moveTo = (index: number) => {
    const target = Math.max(0, Math.min(certificates.length - 1, index));
    setActiveIndex(target);
    scrollRef.current?.scrollTo({ x: target * stride, animated: !reduceMotion });
  };

  const updateIndex = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    setActiveIndex(Math.min(certificates.length - 1, Math.max(0, Math.round(event.nativeEvent.contentOffset.x / stride))));
  };

  const issuerIcon = (issuer: string) => {
    if (issuer.includes('Google')) return 'google';
    if (issuer.includes('Huawei')) return 'microchip';
    if (issuer.includes('DigiSkill')) return 'certificate';
    if (issuer.includes('DataCamp')) return 'database';
    return 'shield-alt';
  };

  return <View style={styles.root}>
    <View style={styles.controls}>
      <Text style={styles.counter}>FRAME {String(activeIndex + 1).padStart(2, '0')} / {String(certificates.length).padStart(2, '0')}</Text>
      <View style={styles.arrows}>
        <Pressable onPress={() => moveTo(activeIndex - 1)} disabled={activeIndex === 0} accessibilityRole="button" accessibilityLabel="Previous certificate" style={[styles.arrow, activeIndex === 0 && styles.arrowDisabled]}>
          <FontAwesome5 name="chevron-left" size={12} color={colors.ink} />
        </Pressable>
        <Pressable onPress={() => moveTo(activeIndex + 1)} disabled={activeIndex === certificates.length - 1} accessibilityRole="button" accessibilityLabel="Next certificate" style={[styles.arrow, activeIndex === certificates.length - 1 && styles.arrowDisabled]}>
          <FontAwesome5 name="chevron-right" size={12} color={colors.ink} />
        </Pressable>
      </View>
    </View>
    <ScrollView
      ref={scrollRef}
      horizontal
      style={styles.scroll}
      contentContainerStyle={styles.track}
      showsHorizontalScrollIndicator={false}
      snapToInterval={stride}
      snapToAlignment="start"
      decelerationRate="fast"
      scrollEventThrottle={32}
      onMomentumScrollEnd={updateIndex}
      onScrollEndDrag={updateIndex}
    >
      {certificates.map((certificate, index) => <View key={certificate.title} style={styles.card}>
        <View>
          <View style={styles.cardTop}>
            <View style={styles.iconPlate}><FontAwesome5 name={issuerIcon(certificate.issuer) as never} brand={certificate.issuer.includes('Google')} size={24} color={colors.accent} /></View>
            <Text style={styles.index}>{String(index + 1).padStart(2, '0')}</Text>
          </View>
          <Text style={styles.issuer}>{certificate.issuer}</Text>
          <Text style={styles.title}>{certificate.title}</Text>
        </View>
        <View style={styles.bottom}><Text style={styles.foot}>CERTIFICATION</Text><FontAwesome5 name="certificate" size={13} color={colors.accent} /></View>
      </View>)}
    </ScrollView>
  </View>;
}
