import React from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';

export type ProjectArtProps = {
  /** Project index + 1; drives the organic contour shapes. */
  seed: number;
  variant: 'cover' | 'case';
  /** Mark colour used for accent rings and fills. */
  color?: string;
  style?: StyleProp<ViewStyle>;
};

/**
 * Lightweight non-web fallback for the contour artwork used by the web gallery.
 * The web version lives in ProjectArt.web.tsx and draws a generated SVG.
 */
export default function ProjectArt({ variant, color, style }: ProjectArtProps) {
  const ink = variant === 'case' ? 'rgba(240,235,223,0.5)' : 'rgba(26,24,20,0.38)';
  return (
    <View style={[{ overflow: 'hidden' }, style]} pointerEvents="none">
      {[0.92, 0.72, 0.52, 0.34].map((scale, index) => (
        <View
          key={scale}
          style={{
            position: 'absolute',
            right: '-18%',
            top: '-18%',
            width: `${scale * 100}%`,
            aspectRatio: 1,
            borderRadius: 999,
            borderWidth: 1,
            borderColor: index === 1 ? (color ?? '#d94722') : ink,
            opacity: 0.85 - index * 0.1,
          }}
        />
      ))}
    </View>
  );
}
