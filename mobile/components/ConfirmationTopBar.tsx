import React from 'react';
import { View } from 'react-native';
import { Logo } from './logo';
import { AppTheme } from '../constants/constants';
import { APP_STRINGS } from '../constants/strings';
import { IconButton } from './common';

interface ConfirmationTopBarProps {
  theme: AppTheme;
  notPurchasedCount: number;
  onShowNotPurchased: () => void;
}

export const ConfirmationTopBar = ({ theme, notPurchasedCount, onShowNotPurchased }: ConfirmationTopBarProps) => (
  <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15, paddingTop: 10 }}>
    <Logo />
    {notPurchasedCount > 0 && (
      <IconButton
        icon="shopping-basket"
        color={theme.orange}
        badge={notPurchasedCount}
        accessibilityLabel={APP_STRINGS.buttons.notPurchased}
        onPress={onShowNotPurchased}
      />
    )}
  </View>
);
