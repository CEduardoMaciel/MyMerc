import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useAppTheme } from '../../constants/ThemeContext';

/** Opacidade da marca: só o bastante para identificar o app, sem atrapalhar a leitura da lista. */
const WATERMARK_OPACITY = 0.035;

/**
 * Marca d'água do MyMerc no meio da área da lista: carrinho grande com o nome por cima, bem esmaecidos.
 * Fica sobre o conteúdo, mas não recebe toques nem gestos.
 */
export const Watermark: React.FC = () => {
  const theme = useAppTheme();
  return (
    <View
      style={[StyleSheet.absoluteFill, { alignItems: 'center', justifyContent: 'center', pointerEvents: 'none', opacity: WATERMARK_OPACITY }]}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <MaterialIcons name="shopping-cart" size={220} color={theme.accent} style={{ position: 'absolute' }} />
      <Text style={{ fontSize: 56, fontWeight: '900', letterSpacing: -2, color: theme.logo }}>MyMerc</Text>
    </View>
  );
};
