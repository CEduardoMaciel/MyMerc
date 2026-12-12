import React from 'react';
import { View, Text } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useAppTheme } from '../../constants/ThemeContext';
import { APP_STRINGS } from '../../constants/strings';
import type { Suggestion } from '../../utils/itemHistory';
import { withAlpha } from '../../utils/color';
import { Chip } from '../common/Chip';

interface EmptyStateProps {
  /** Itens mais frequentes do histórico (até 8). */
  frequent: Suggestion[];
  onSelect: (s: Suggestion) => void;
}

/** Tela da lista vazia (RF07): ajuda a começar pelos itens mais comprados ou explica a barra de entrada. */
export const EmptyState: React.FC<EmptyStateProps> = ({ frequent, onSelect }) => {
  const theme = useAppTheme();
  return (
    <View style={{ alignItems: 'center', paddingHorizontal: 24, paddingTop: 48, gap: 12 }}>
      <MaterialIcons name="shopping-cart" size={72} color={withAlpha(theme.accent, 0.35)} />
      <Text style={{ fontSize: 18, fontWeight: '700', color: theme.text }}>{APP_STRINGS.home.emptyTitle}</Text>
      {frequent.length > 0 ? (
        <>
          <Text style={{ fontSize: 14, color: theme.subtitle, textAlign: 'center' }}>{APP_STRINGS.home.emptyWithHistory}</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8, marginTop: 4 }}>
            {frequent.map(s => <Chip key={s.key} label={s.name} onPress={() => onSelect(s)} />)}
          </View>
        </>
      ) : (
        <>
          <Text style={{ fontSize: 14, color: theme.subtitle, textAlign: 'center' }}>{APP_STRINGS.home.emptyNoHistory}</Text>
          <MaterialIcons name="south" size={28} color={withAlpha(theme.subtitle, 0.6)} style={{ marginTop: 8 }} />
        </>
      )}
    </View>
  );
};
