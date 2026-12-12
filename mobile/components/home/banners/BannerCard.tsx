import React, { type ReactNode } from 'react';
import { View, Text, Pressable } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import Animated, { useAnimatedStyle, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import { useAppTheme } from '../../../constants/ThemeContext';
import { APP_STRINGS } from '../../../constants/strings';
import { withAlpha } from '../../../utils/color';
import { IconButton } from '../../common/IconButton';

export const BANNER_HEIGHT = 120;
/** Arrastar para cima além disto (ou rápido) dispensa o banner. */
const DISMISS_DISTANCE = 50;
const DISMISS_VELOCITY = 600;

interface BannerCardProps {
  /** Largura do cartão (o carrossel calcula pela largura da tela). */
  width: number;
  color: string;
  icon: keyof typeof MaterialIcons.glyphMap;
  title: string;
  subtitle?: string;
  /** Toque no cartão (fora dos chips e botões). */
  onPress?: () => void;
  accessibilityLabel?: string;
  /** Sem esta função o banner não pode ser dispensado (nem ✕ nem gesto). */
  onDismiss?: () => void;
  /** Ícone grande e esmaecido no canto, como ilustração. */
  decoration?: keyof typeof MaterialIcons.glyphMap;
  children?: ReactNode;
}

/**
 * Cartão da faixa de banners. Tocar executa a ação principal; arrastar para cima ou tocar no ✕ dispensa.
 * O gesto só começa com movimento vertical, para não brigar com a rolagem da faixa para o lado.
 */
export const BannerCard: React.FC<BannerCardProps> = ({
  width, color, icon, title, subtitle, onPress, accessibilityLabel, onDismiss, decoration, children,
}) => {
  const theme = useAppTheme();
  const translateY = useSharedValue(0);

  const pan = usePanGesture({
    enabled: !!onDismiss,
    activeOffsetY: [-12, 10000],
    failOffsetX: [-15, 15],
    onUpdate: e => {
      'worklet';
      translateY.set(Math.min(0, e.translationY));
    },
    onDeactivate: e => {
      'worklet';
      if (onDismiss && (e.translationY < -DISMISS_DISTANCE || e.velocityY < -DISMISS_VELOCITY)) {
        translateY.set(withTiming(-BANNER_HEIGHT, { duration: 160 }, () => {
          'worklet';
          scheduleOnRN(onDismiss);
        }));
      } else {
        translateY.set(withSpring(0));
      }
    },
  });

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.get() }],
    opacity: 1 + translateY.get() / (BANNER_HEIGHT * 1.2),
  }));

  return (
    <GestureDetector gesture={pan}>
      <Animated.View style={animatedStyle}>
        <Pressable
          onPress={onPress}
          disabled={!onPress}
          accessibilityRole={onPress ? 'button' : undefined}
          accessibilityLabel={accessibilityLabel ?? title}
          style={({ pressed }) => ({
            width, height: BANNER_HEIGHT, borderRadius: 16, padding: 12, overflow: 'hidden',
            backgroundColor: withAlpha(color, pressed ? 0.22 : 0.14), borderWidth: 1, borderColor: withAlpha(color, 0.3),
          })}
        >
          {decoration && (
            <MaterialIcons name={decoration} size={68} color={withAlpha(color, 0.16)} style={{ position: 'absolute', right: -8, bottom: -12 }} />
          )}
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, paddingRight: onDismiss ? 26 : 0 }}>
            <View style={{ width: 24, height: 24, borderRadius: 12, backgroundColor: withAlpha(color, 0.2), alignItems: 'center', justifyContent: 'center' }}>
              <MaterialIcons name={icon} size={15} color={color} />
            </View>
            <Text style={{ flex: 1, fontSize: 15, fontWeight: '800', color: theme.text }} numberOfLines={1}>{title}</Text>
          </View>
          {!!subtitle && <Text style={{ fontSize: 12, lineHeight: 16, color: theme.subtitle, marginTop: 3 }} numberOfLines={2}>{subtitle}</Text>}
          <View style={{ flex: 1, justifyContent: 'flex-end' }}>{children}</View>
          {onDismiss && (
            <IconButton
              icon="close"
              variant="ghost"
              size="sm"
              color={theme.subtitle}
              accessibilityLabel={APP_STRINGS.banners.dismiss}
              onPress={onDismiss}
              style={{ position: 'absolute', top: 4, right: 4, width: 32, height: 32 }}
            />
          )}
        </Pressable>
      </Animated.View>
    </GestureDetector>
  );
};
