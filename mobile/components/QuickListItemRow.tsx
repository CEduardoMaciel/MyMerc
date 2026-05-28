import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { AppTheme, QuickList } from '../constants/constants';

interface QuickListItemRowProps {
  item: QuickList;
  theme: AppTheme;
  exp: { text: string; isExpired: boolean } | null;
  onPreview: (item: QuickList) => void;
  onLoad: (item: QuickList) => void;
  onDelete: (id: string) => void;
}

export const QuickListItemRow = ({ item, theme, exp, onPreview, onLoad, onDelete }: QuickListItemRowProps) => (
  <View style={{ padding: 15, borderBottomWidth: 1, borderBottomColor: theme.cardBorder, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
    <View style={{ flex: 1 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
        <Text style={{ fontWeight: 'bold', fontSize: 16, color: theme.text }}>{item.date}</Text>
        {exp && (
          <View style={{ backgroundColor: exp.isExpired ? theme.expiredBg : theme.notExpiredBg, paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4 }}>
            <Text style={{ fontSize: 10, color: exp.isExpired ? theme.expiredText : theme.notExpiredText, fontWeight: 'bold' }}>{exp.text}</Text>
          </View>
        )}
      </View>
      <Text style={{ color: theme.subtitle, fontSize: 12 }}>{item.items.length} produtos pendentes</Text>
    </View>
    <View style={{ flexDirection: 'row', gap: 8 }}>
      <TouchableOpacity onPress={() => onPreview(item)} style={{ padding: 5 }}>
        <MaterialIcons name="visibility" size={28} color={theme.buttonBlue} />
      </TouchableOpacity>
      <TouchableOpacity style={{ padding: 5 }} onPress={() => onLoad(item)}>
        <MaterialIcons name="add-task" size={28} color={theme.accent} />
      </TouchableOpacity>
      <TouchableOpacity onPress={() => onDelete(item.id)} style={{ padding: 5 }}>
        <MaterialIcons name="delete-outline" size={28} color={theme.cancelBtn} />
      </TouchableOpacity>
    </View>
  </View>
);