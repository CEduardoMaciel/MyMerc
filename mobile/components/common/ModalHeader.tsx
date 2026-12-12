import React from 'react';
import { View, Text, StyleProp, TextStyle } from 'react-native';
import { useAppTheme } from '../../constants/ThemeContext';
import { APP_STRINGS } from '../../constants/strings';
import { IconButton } from './IconButton';

interface ModalHeaderProps {
  title: string;
  /** Fecha/cancela o modal. Renderiza o "X" no canto superior direito. */
  onClose?: () => void;
  /** Ícone do botão de fechar. Use 'arrow-back' quando a ação for voltar a uma etapa anterior. */
  closeIcon?: 'close' | 'arrow-back';
  titleStyle?: StyleProp<TextStyle>;
}

export const ModalHeader: React.FC<ModalHeaderProps> = ({ title, onClose, closeIcon = 'close', titleStyle }) => {
  const theme = useAppTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', width: '100%', marginBottom: 12, gap: 8 }}>
      <Text style={[{ flex: 1, fontSize: 22, fontWeight: '900', letterSpacing: -0.5, color: theme.title }, titleStyle]}>
        {title}
      </Text>
      {onClose && (
        <IconButton
          icon={closeIcon}
          variant="ghost"
          size="sm"
          color={theme.subtitle}
          onPress={onClose}
          accessibilityLabel={closeIcon === 'close' ? APP_STRINGS.buttons.close : APP_STRINGS.buttons.back}
        />
      )}
    </View>
  );
};
