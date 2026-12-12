import React from 'react';
import { View } from 'react-native';
import { AppTheme } from '../constants/constants';
import { APP_STRINGS } from '../constants/strings';
import { IconButton } from './common';

interface ConfirmationFooterProps {
  theme: AppTheme;
  onCancel: () => void;
  onFinish: () => void;
}

export const ConfirmationFooter = ({ theme, onCancel, onFinish }: ConfirmationFooterProps) => (
  <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 16, paddingBottom: 16 }}>
    <IconButton
      icon="close"
      color={theme.subtitle}
      accessibilityLabel={APP_STRINGS.confirmation.buttons.cancel}
      onPress={onCancel}
    />
    <IconButton icon="done-all" variant="filled" size="lg" accessibilityLabel={APP_STRINGS.buttons.finish} onPress={onFinish} />
  </View>
);
