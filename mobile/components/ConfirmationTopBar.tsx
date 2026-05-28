import React from 'react';
import { View, TouchableOpacity, Text } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { Logo } from './logo';
import { AppTheme } from '../constants/constants';

interface ConfirmationTopBarProps {
  theme: AppTheme;
  notPurchasedCount: number;
  onShowNotPurchased: () => void;
}

export const ConfirmationTopBar = ({ theme, notPurchasedCount, onShowNotPurchased }: ConfirmationTopBarProps) => (
  <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15, paddingTop: 10 }}>
    <Logo />
    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
      {notPurchasedCount > 0 && (
        <TouchableOpacity 
          onPress={onShowNotPurchased}
          style={{ position: 'relative', padding: 5, marginRight: 5 }}
        >
          <MaterialIcons name="shopping-basket" size={32} color={theme.orange} />
          <View style={{
            position: 'absolute', top: 0, right: 0,
            backgroundColor: theme.cancelBtn, borderRadius: 10,
            minWidth: 20, height: 20, justifyContent: 'center', alignItems: 'center',
            paddingHorizontal: 4, borderWidth: 2, borderColor: '#fff'
          }}>
            <Text style={{ color: 'white', fontSize: 10, fontWeight: 'bold' }}>{notPurchasedCount}</Text>
          </View>
        </TouchableOpacity>
      )}
    </View>
  </View>
);