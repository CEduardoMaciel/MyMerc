import React, { type ReactNode } from 'react';
import { View, Text } from 'react-native';
import Animated, { interpolate, Extrapolation, useAnimatedStyle, type SharedValue } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAppTheme } from '../../constants/ThemeContext';

/** Rolagem a partir da qual o título grande já saiu da tela e o título compacto aparece. */
const COLLAPSE_START = 24;
const COLLAPSE_END = 56;

interface CompactTopBarProps {
  /** Título compacto que aparece ao rolar. Sem ele, a barra mostra só os ícones. */
  title?: string;
  scrollY: SharedValue<number>;
  /** Ícones à direita (listas salvas, listagens rápidas, menu ⋯). */
  actions?: ReactNode;
  /** Ícone à esquerda (ex.: ✕ para voltar). */
  leading?: ReactNode;
}

/**
 * Barra fixa do topo no padrão "large title" (RF04): o título compacto aparece quando
 * o título grande sai da tela ao rolar a lista e some quando ela volta ao início.
 */
export const CompactTopBar: React.FC<CompactTopBarProps> = ({ title, scrollY, actions, leading }) => {
  const theme = useAppTheme();
  const insets = useSafeAreaInsets();

  const titleStyle = useAnimatedStyle(() => ({
    opacity: interpolate(scrollY.get(), [COLLAPSE_START, COLLAPSE_END], [0, 1], Extrapolation.CLAMP),
  }));
  const borderStyle = useAnimatedStyle(() => ({
    borderBottomColor: theme.border,
    borderBottomWidth: scrollY.get() > COLLAPSE_END ? 1 : 0,
  }));

  return (
    <Animated.View style={[{ paddingTop: insets.top + 4, paddingHorizontal: 12, paddingBottom: 4, backgroundColor: theme.background }, borderStyle]}>
      <View style={{ flexDirection: 'row', alignItems: 'center', minHeight: 48, gap: 4 }}>
        {leading}
        <Animated.Text style={[{ flex: 1, fontSize: 18, fontWeight: '800', color: theme.title, marginLeft: 4 }, titleStyle]} numberOfLines={1}>
          {title}
        </Animated.Text>
        {actions}
      </View>
    </Animated.View>
  );
};

interface LargeTitleProps {
  /** Sem título, o cabeçalho mostra só o subtítulo (ex.: o resumo da lista) e o botão, se houver. */
  title?: string;
  subtitle?: string;
  /** `medium` para títulos mais leves, como a saudação. Padrão: `large`. */
  size?: 'large' | 'medium';
  /** Botão à direita, na altura do título (ex.: compartilhar a lista logo abaixo). */
  action?: React.ReactNode;
}

/** Título grande no início da lista. Ele rola junto com o conteúdo. */
export const LargeTitle: React.FC<LargeTitleProps> = ({ title, subtitle, size = 'large', action }) => {
  const theme = useAppTheme();
  if (!title && !subtitle && !action) return null;
  return (
    <View style={{ paddingHorizontal: 16, paddingBottom: 8, flexDirection: 'row', alignItems: title && subtitle ? 'flex-end' : 'center', gap: 8 }}>
      <View style={{ flex: 1 }}>
        {!!title && <Text style={size === 'large' ? { fontSize: 32, fontWeight: '900', letterSpacing: -1, color: theme.title } : { fontSize: 22, fontWeight: '800', letterSpacing: -0.5, color: theme.title }} accessibilityRole="header">{title}</Text>}
        {!!subtitle && <Text style={{ fontSize: 14, color: theme.subtitle, marginTop: title ? 2 : 0 }}>{subtitle}</Text>}
      </View>
      {action}
    </View>
  );
};
