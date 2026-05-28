import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { localStyles } from '../app/SplashScreen.styles';
import { AppTheme } from '../constants/constants';

interface ProfileItemRowProps {
  item: string;
  theme: AppTheme;
  onSelect: (user: string) => void;
  onDelete: (user: string) => void;
}

export const ProfileItemRow = ({ item, theme, onSelect, onDelete }: ProfileItemRowProps) => (
  <View style={localStyles.profileItemContainer}>
    <TouchableOpacity 
      style={[localStyles.profileCard, { backgroundColor: theme.card, borderColor: theme.inputBorder }]} 
      onPress={() => onSelect(item)}
    >
      <View style={[localStyles.profileIcon, { backgroundColor: theme.headerBg }]}>
        <MaterialIcons name="person" size={24} color={theme.logo} />
      </View>
      <Text style={[
        localStyles.profileName, 
        { color: theme.text }
      ]}>
        {item.charAt(0).toUpperCase() + item.slice(1)}
      </Text>
      <MaterialIcons name="chevron-right" size={24} color={theme.subtitle} />
    </TouchableOpacity>
    
    <TouchableOpacity 
      onPress={() => onDelete(item)}
      style={localStyles.deleteProfileBtn}
    >
      <MaterialIcons name="remove-circle-outline" size={22} color="#F44336" />
    </TouchableOpacity>
  </View>
);