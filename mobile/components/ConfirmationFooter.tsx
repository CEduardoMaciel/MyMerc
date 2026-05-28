import React from 'react';
import { View, TouchableOpacity, Text } from 'react-native';
import { AppTheme } from '../constants/constants';

interface ConfirmationFooterProps {
  theme: AppTheme;
  styles: any;
  onCancel: () => void;
  onFinish: () => void;
}

export const ConfirmationFooter = ({ theme, styles, onCancel, onFinish }: ConfirmationFooterProps) => (
  <View style={{ flexDirection: 'row', gap: 10, marginTop: 20, paddingBottom: 20 }}>
    <TouchableOpacity 
      style={[styles.addBtn, { flex: 1, backgroundColor: theme.cancelBtn }]} 
      onPress={onCancel}
    >
      <Text style={styles.addBtnText}>Cancelar</Text>
    </TouchableOpacity>
    <TouchableOpacity 
      style={[styles.addBtn, { flex: 1, backgroundColor: theme.accent }]} 
      onPress={onFinish}
    >
      <Text style={styles.addBtnText}>Finalizar</Text>
    </TouchableOpacity>
  </View>
);