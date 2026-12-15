import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { groupColors, groupIcons, type Grupo } from '../../constants/constants';
import { withAlpha } from '../../utils/color';
import { useAppTheme } from '../../constants/ThemeContext';
import { APP_STRINGS } from '../../constants/strings';
import { useSteadyPress } from '../../hooks/useSteadyPress';

interface GroupHeaderProps {
  grupo: Grupo;
  count: number;
  collapsed: boolean;
  /** `tapY` é a altura do toque na tela, para mostrar os itens quando o cabeçalho está na última linha. */
  onToggle: (grupo: Grupo, tapY?: number) => void;
  /** Texto à direita no lugar da contagem (ex.: "3 de 5" no modo compras). */
  countLabel?: string;
  /** Versão mais baixa, para caber mais itens na tela da lista. O modo compras usa a normal. */
  compact?: boolean;
}

/**
 * Cabeçalho de grupo que gruda no topo ao rolar (RF04). Visual leve: ícone e texto, sem caixa.
 * Tocar recolhe ou abre o grupo.
 */
export const GroupHeader: React.FC<GroupHeaderProps> = ({ grupo, count, collapsed, onToggle, countLabel, compact = false }) => {
  const theme = useAppTheme();
  const press = useSteadyPress(e => onToggle(grupo, e.nativeEvent?.pageY));
  const badge = compact ? 22 : 26;
  return (
    <TouchableOpacity
      {...press}
      activeOpacity={0.7}
      accessibilityRole="button"
      accessibilityState={{ expanded: !collapsed }}
      accessibilityLabel={APP_STRINGS.home.groupHeaderLabel(grupo, count)}
      style={{
        flexDirection: 'row', alignItems: 'center', gap: 8,
        paddingHorizontal: 16, paddingTop: compact ? 10 : 14, paddingBottom: compact ? 4 : 6, backgroundColor: theme.background,
      }}
    >
      <View style={{ width: badge, height: badge, borderRadius: badge / 2, backgroundColor: withAlpha(groupColors[grupo], 0.16), alignItems: 'center', justifyContent: 'center' }}>
        <MaterialIcons name={groupIcons[grupo]} size={compact ? 14 : 16} color={groupColors[grupo]} />
      </View>
      <Text style={{ fontSize: 14, fontWeight: '800', color: theme.title, letterSpacing: 0.3 }}>
        {grupo} <Text style={{ fontWeight: '500', color: theme.subtitle }}>· {countLabel ?? count}</Text>
      </Text>
      <MaterialIcons name={collapsed ? 'expand-more' : 'expand-less'} size={20} color={theme.subtitle} style={{ marginLeft: 'auto' }} />
    </TouchableOpacity>
  );
};
