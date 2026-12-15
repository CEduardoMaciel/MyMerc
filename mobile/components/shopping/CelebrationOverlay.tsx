import React, { useEffect, useMemo } from 'react';
import { View, Text, StyleSheet, useWindowDimensions } from 'react-native';
import Animated, { Easing, FadeIn, ZoomIn, useAnimatedStyle, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';
import { useAppTheme } from '../../constants/ThemeContext';
import { APP_STRINGS } from '../../constants/strings';
import type { Celebration } from '../../utils/celebration';
import { seededRandom } from '../../utils/random';
import { withAlpha } from '../../utils/color';
import { IconButton } from '../common/IconButton';

const PIECES = 42;

interface Piece {
  x: number;
  drift: number;
  size: number;
  color: string;
  delay: number;
  duration: number;
  spin: number;
  round: boolean;
}

const ConfettiPiece = ({ piece, height }: { piece: Piece; height: number }) => {
  const progress = useSharedValue(0);
  useEffect(() => {
    progress.set(withDelay(piece.delay, withTiming(1, { duration: piece.duration, easing: Easing.in(Easing.quad) })));
  }, [progress, piece]);

  const style = useAnimatedStyle(() => {
    const p = progress.get();
    return {
      opacity: p === 0 ? 0 : 1,
      transform: [
        { translateX: piece.x + Math.sin(p * Math.PI * 3) * piece.drift },
        { translateY: -30 + p * (height + 60) },
        { rotate: `${p * piece.spin}deg` },
      ],
    };
  });

  return (
    <Animated.View
      style={[{
        position: 'absolute', left: 0, top: 0, width: piece.size, height: piece.round ? piece.size : piece.size * 0.45,
        borderRadius: piece.round ? piece.size / 2 : 2, backgroundColor: piece.color,
      }, style]}
    />
  );
};

interface CelebrationOverlayProps {
  celebration: Celebration;
  seed: number;
  onShare: () => void;
  onDone: () => void;
}

/**
 * Comemoração ao finalizar a compra: confete e um cartão com o resumo da conquista.
 * É o único lugar para compartilhar o resultado, com a compra já finalizada. Por isso não some sozinha
 * nem com um toque fora: só o botão de concluir segue para a lista.
 */
export const CelebrationOverlay: React.FC<CelebrationOverlayProps> = ({ celebration, seed, onShare, onDone }) => {
  const theme = useAppTheme();
  const { width, height } = useWindowDimensions();

  const pieces = useMemo<Piece[]>(() => {
    const rand = seededRandom(seed);
    const colors = [theme.accent, theme.orange, theme.buttonBlue, '#FFD54F', '#E91E63'];
    return Array.from({ length: PIECES }, () => ({
      x: rand() * width,
      drift: 10 + rand() * 30,
      size: 7 + rand() * 7,
      color: colors[Math.floor(rand() * colors.length)],
      delay: rand() * 500,
      duration: 1800 + rand() * 1400,
      spin: (rand() > 0.5 ? 1 : -1) * (360 + rand() * 540),
      round: rand() > 0.6,
    }));
  }, [seed, width, theme]);

  return (
    <View
      accessibilityViewIsModal
      style={[StyleSheet.absoluteFill, { backgroundColor: withAlpha('#000000', 0.35), alignItems: 'center', justifyContent: 'center' }]}
    >
      <Animated.View entering={FadeIn.duration(150)} style={StyleSheet.absoluteFill} />
      <Animated.View
        entering={ZoomIn.springify().damping(12)}
        style={{ width: Math.min(width - 48, 360), borderRadius: 24, padding: 24, backgroundColor: theme.background, alignItems: 'center', gap: 6, elevation: 10 }}
      >
        <Text style={{ fontSize: 44 }}>🛒</Text>
        <Text style={{ fontSize: 22, fontWeight: '900', color: theme.title, textAlign: 'center' }}>{celebration.title}</Text>
        {celebration.lines.map(line => (
          <Text key={line} style={{ fontSize: 15, color: theme.text, textAlign: 'center' }}>{line}</Text>
        ))}
        <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 24, marginTop: 14 }}>
          <IconButton icon="share" size="lg" color={theme.accent} accessibilityLabel={APP_STRINGS.shopping.shareResult} onPress={onShare} />
          <IconButton icon="done-all" variant="filled" size="lg" accessibilityLabel={APP_STRINGS.shopping.exit} onPress={onDone} />
        </View>
      </Animated.View>
      <View style={[StyleSheet.absoluteFill, { pointerEvents: 'none' }]}>
        {pieces.map((p, i) => <ConfettiPiece key={i} piece={p} height={height} />)}
      </View>
    </View>
  );
};
