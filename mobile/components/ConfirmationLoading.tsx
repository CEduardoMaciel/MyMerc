import React from 'react';
import { View, Text, ActivityIndicator } from 'react-native';
import { Logo } from './logo';
import { AppTheme } from '../constants/constants';
import { APP_STRINGS } from '../constants/strings';

interface ConfirmationLoadingProps {
  theme: AppTheme;
  message?: string;
}

export const ConfirmationLoading = ({ theme, message }: ConfirmationLoadingProps) => (
  <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: theme.background }}>
    <View style={{ marginBottom: 20 }}>
      <Logo />
    </View>
    <ActivityIndicator size="large" color={theme.accent} />
    <Text style={{ 
      marginTop: 15, 
      color: theme.title, 
      fontWeight: '900', 
      fontSize: 16,
      textTransform: 'uppercase'
    }}>
      {message || APP_STRINGS.confirmation.loading}
    </Text>
  </View>
);