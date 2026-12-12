import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { GRUPOS, groupIcons, type Grupo } from '../../constants/constants';
import { useAppTheme } from '../../constants/ThemeContext';
import { withAlpha } from '../../utils/color';

interface CategoryGridProps {
  selected?: Grupo;
  onSelect: (grupo: Grupo) => void;
}

/** As 10 categorias em grade, ícone + nome (RF03). A selecionada aparece destacada. */
export const CategoryGrid: React.FC<CategoryGridProps> = ({ selected, onSelect }) => {
  const theme = useAppTheme();
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
      {GRUPOS.map(grupo => {
        const isSelected = grupo === selected;
        const color = isSelected ? theme.accent : theme.logo;
        return (
          <TouchableOpacity
            key={grupo}
            onPress={() => onSelect(grupo)}
            activeOpacity={0.6}
            accessibilityRole="button"
            accessibilityLabel={grupo}
            accessibilityState={{ selected: isSelected }}
            style={{
              width: '18.4%', minWidth: 60, aspectRatio: 0.9, borderRadius: 12,
              alignItems: 'center', justifyContent: 'center', gap: 4, paddingHorizontal: 2,
              backgroundColor: withAlpha(color, isSelected ? 0.22 : 0.1),
              borderWidth: 1, borderColor: isSelected ? color : 'transparent',
            }}
          >
            <MaterialIcons name={groupIcons[grupo]} size={24} color={color} />
            <Text style={{ fontSize: 11, color: theme.text, fontWeight: isSelected ? '700' : '500' }} numberOfLines={1} adjustsFontSizeToFit>
              {grupo}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
};
