import React from 'react';
import { View, Text, ActivityIndicator } from 'react-native';
import { Logo } from '../logo';

interface ConfirmationLoadingProps {
  theme: any;
}

export const ConfirmationLoading = ({ theme }: ConfirmationLoadingProps) => (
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
      Organizando Carrinho...
    </Text>
  </View>
);