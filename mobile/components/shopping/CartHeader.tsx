import React from 'react';
import { Text, TouchableOpacity } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useAppTheme } from '../../constants/ThemeContext';
import { APP_STRINGS } from '../../constants/strings';
import { useSteadyPress } from '../../hooks/useSteadyPress';

interface CartHeaderProps {
  count: number;
  collapsed: boolean;
  /** `tapY` é a altura do toque na tela, para mostrar os itens quando o cabeçalho está na última linha. */
  onToggle: (tapY?: number) => void;
}

/** Cabeçalho da seção "No carrinho" (RF06), no fim da lista. Mesmo visual dos grupos, em verde. */
export const CartHeader: React.FC<CartHeaderProps> = ({ count, collapsed, onToggle }) => {
  const theme = useAppTheme();
  const press = useSteadyPress(e => onToggle(e.nativeEvent?.pageY));
  const title = APP_STRINGS.shopping.cartSection;
  return (
    <TouchableOpacity
      {...press}
      activeOpacity={0.7}
      accessibilityRole="button"
      accessibilityState={{ expanded: !collapsed }}
      accessibilityLabel={APP_STRINGS.home.groupHeaderLabel(title, count)}
      style={{
        flexDirection: 'row', alignItems: 'center', gap: 8,
        paddingHorizontal: 16, paddingTop: 18, paddingBottom: 6, backgroundColor: theme.background,
      }}
    >
      <MaterialIcons name="shopping-cart" size={18} color={theme.accent} />
      <Text style={{ fontSize: 14, fontWeight: '800', color: theme.accent, letterSpacing: 0.3 }}>
        {title} <Text style={{ fontWeight: '500', color: theme.subtitle }}>· {count}</Text>
      </Text>
      <MaterialIcons name={collapsed ? 'expand-more' : 'expand-less'} size={20} color={theme.subtitle} style={{ marginLeft: 'auto' }} />
    </TouchableOpacity>
  );
};
