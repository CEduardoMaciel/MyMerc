import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { AppTheme } from '../constants/constants';

interface ConfirmationListHeaderProps {
  theme: AppTheme;
  styles: any;
  totalActiveItems: number;
  anyExpanded: boolean;
  onAddTemp: () => void;
  onToggleAll: (expanded: boolean) => void;
}

export const ConfirmationListHeader = ({ theme, styles, totalActiveItems, anyExpanded, onAddTemp, onToggleAll }: ConfirmationListHeaderProps) => (
  <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 10, marginBottom: 5 }}>
    <Text style={[styles.title, { marginBottom: 0, fontSize: 24, letterSpacing: -1 }]}>
      Itens para Compra ({totalActiveItems})
    </Text>
    
    <View style={{ flexDirection: 'row', gap: 10 }}>
      <TouchableOpacity 
        onPress={onAddTemp} 
        style={{ 
          padding: 8,
          backgroundColor: theme.title, 
          borderRadius: 12,
          elevation: 4,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.23,
          shadowRadius: 2.62,
        }}
      >
        <MaterialIcons 
          name="add-shopping-cart" 
          size={24}
          color={theme.addBtnText}
        />
      </TouchableOpacity>
      <TouchableOpacity 
        onPress={() => onToggleAll(!anyExpanded)} 
        style={{ padding: 6, backgroundColor: theme.headerBg, borderRadius: 10 }}
      >
        <MaterialIcons 
          name={anyExpanded ? "unfold-less" : "unfold-more"} 
          size={24} 
          color={theme.title} 
        />
      </TouchableOpacity>
    </View>
  </View>
);