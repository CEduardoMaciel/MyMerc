import React from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { groupIcons, GRUPOS, type Grupo } from '../../constants/constants';
import { useAppTheme } from '../../constants/ThemeContext';
import { APP_STRINGS } from '../../constants/strings';
import type { SavedPurchase } from '../../services/storageService';
import { withAlpha } from '../../utils/color';

interface SavedListBannersProps {
  savedPurchases: SavedPurchase[];
  onOpen: (list: SavedPurchase) => void;
}

const BANNER_WIDTH = 190;
const MAX_GROUP_ICONS = 4;

/** Categorias da lista, na ordem fixa dos grupos. */
const listGroups = (list: SavedPurchase): Grupo[] => {
  const present = new Set(list.items.map(i => i.grupo));
  return GRUPOS.filter(g => present.has(g));
};

/**
 * Listas salvas como banners que rolam para o lado, no início da tela inicial.
 * Tocar num banner abre a prévia da lista, com usar e excluir.
 */
export const SavedListBanners: React.FC<SavedListBannersProps> = ({ savedPurchases, onOpen }) => {
  const theme = useAppTheme();
  if (savedPurchases.length === 0) return null;

  // Cores do tema, alternadas entre os banners para diferenciar as listas.
  const palette = [theme.accent, theme.buttonBlue, theme.orange, theme.logo];

  return (
    <View style={{ marginBottom: 8 }}>
      <Text style={{ fontSize: 13, fontWeight: '800', color: theme.subtitle, paddingHorizontal: 16, marginBottom: 8, letterSpacing: 0.3 }}>
        {APP_STRINGS.savedLists.bannersTitle}
      </Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        decelerationRate="fast"
        snapToInterval={BANNER_WIDTH + 10}
        contentContainerStyle={{ paddingHorizontal: 16, gap: 10 }}
      >
        {savedPurchases.map((list, index) => {
          const color = palette[index % palette.length];
          const groups = listGroups(list);
          return (
            <TouchableOpacity
              key={list.name}
              onPress={() => onOpen(list)}
              activeOpacity={0.75}
              accessibilityRole="button"
              accessibilityLabel={`${APP_STRINGS.savedLists.open(list.name)}, ${APP_STRINGS.savedLists.itemCount(list.items.length)}`}
              style={{
                width: BANNER_WIDTH, minHeight: 92, borderRadius: 16, padding: 14, overflow: 'hidden',
                backgroundColor: withAlpha(color, 0.14), borderWidth: 1, borderColor: withAlpha(color, 0.3),
              }}
            >
              {/* Ícone grande e esmaecido no canto, como ilustração do banner. */}
              <MaterialIcons name="receipt-long" size={72} color={withAlpha(color, 0.18)} style={{ position: 'absolute', right: -8, bottom: -10 }} />
              <Text style={{ fontSize: 16, fontWeight: '800', color: theme.text }} numberOfLines={1}>{list.name}</Text>
              <Text style={{ fontSize: 13, color: theme.subtitle, marginTop: 2 }}>{APP_STRINGS.savedLists.itemCount(list.items.length)}</Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 10 }}>
                {groups.slice(0, MAX_GROUP_ICONS).map(g => (
                  <MaterialIcons key={g} name={groupIcons[g]} size={16} color={color} />
                ))}
                {groups.length > MAX_GROUP_ICONS && (
                  <Text style={{ fontSize: 12, fontWeight: '700', color }}>+{groups.length - MAX_GROUP_ICONS}</Text>
                )}
              </View>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
};
