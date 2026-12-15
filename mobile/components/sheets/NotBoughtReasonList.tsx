import React, { useState } from 'react';
import { FlatList, Pressable, Text, View } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import type { Item } from '../../constants/constants';
import { useAppTheme } from '../../constants/ThemeContext';
import { APP_STRINGS } from '../../constants/strings';
import { NOT_BOUGHT_REASONS, reasonLabel, type NotBoughtReason } from '../../utils/notBoughtReason';
import { formatQuantityWithUnit } from '../../utils/text';
import { Chip } from '../common/Chip';

interface NotBoughtReasonListProps {
  items: Item[];
  /** Null tira o motivo: o item fica só como não comprado. */
  onChange: (item: Item, reason: NotBoughtReason | null) => void;
}

/** Itens não comprados, com o motivo de cada um (opcional). Tocar no item abre as opções; tocar na escolhida tira o motivo. */
export const NotBoughtReasonList: React.FC<NotBoughtReasonListProps> = ({ items, onChange }) => {
  const theme = useAppTheme();
  const [openId, setOpenId] = useState<string | null>(null);
  return (
    <View style={{ flex: 1 }}>
      <Text style={{ fontSize: 14, color: theme.subtitle, marginBottom: 8 }}>{APP_STRINGS.reasons.hint}</Text>
      <FlatList
        data={items}
        extraData={openId}
        keyExtractor={item => item.id}
        style={{ flex: 1 }}
        renderItem={({ item }) => {
          const open = item.id === openId;
          const label = reasonLabel(item.motivo);
          return (
            <View style={{ borderBottomWidth: 1, borderBottomColor: theme.border }}>
              <Pressable
                onPress={() => setOpenId(open ? null : item.id)}
                accessibilityRole="button"
                accessibilityState={{ expanded: open }}
                accessibilityLabel={APP_STRINGS.reasons.itemLabel(item.name, label)}
                style={{ flexDirection: 'row', alignItems: 'center', minHeight: 56, gap: 12 }}
              >
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 16, color: theme.text }}>{item.isTemp ? '★ ' : ''}{item.name}</Text>
                  <Text style={{ fontSize: 13, color: label ? theme.orange : theme.subtitle }}>{label ?? APP_STRINGS.reasons.none}</Text>
                </View>
                <Text style={{ fontSize: 14, color: theme.subtitle }}>{formatQuantityWithUnit(item.quantidade, item.unidade)}</Text>
                <MaterialIcons name={open ? 'expand-less' : 'expand-more'} size={22} color={theme.subtitle} />
              </Pressable>
              {open && (
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, paddingBottom: 14 }}>
                  {NOT_BOUGHT_REASONS.map(reason => {
                    const selected = item.motivo === reason.id;
                    return (
                      <Chip
                        key={reason.id}
                        label={reason.label}
                        selected={selected}
                        onPress={() => { onChange(item, selected ? null : reason.id); setOpenId(null); }}
                      />
                    );
                  })}
                </View>
              )}
            </View>
          );
        }}
      />
    </View>
  );
};
