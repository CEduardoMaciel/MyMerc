import React, { forwardRef, type ReactNode } from 'react';
import { View, TextInput, type TextInputInstance } from 'react-native';
import { useAppTheme } from '../../constants/ThemeContext';
import { APP_STRINGS } from '../../constants/strings';
import { IconButton } from '../common/IconButton';

interface EntryBarProps {
  value: string;
  onChangeText: (text: string) => void;
  onSubmit: () => void;
  /** O texto gera um item válido (há um nome). Sem isso, o botão de enviar fica desabilitado. */
  canSubmit: boolean;
  isDark: boolean;
  onFocus?: () => void;
  onBlur?: () => void;
  /** Texto de exemplo do campo. Padrão: o da tela da lista. */
  placeholder?: string;
  /** Botão extra no fim da linha, depois do enviar (ex.: ir às compras, na tela da lista). */
  trailing?: ReactNode;
}

/**
 * Barra de entrada única (RF01): um campo e o botão de enviar.
 * Enviar (botão ou Enter) mantém o teclado aberto para o próximo item.
 */
export const EntryBar = forwardRef<TextInputInstance, EntryBarProps>(
  ({ value, onChangeText, onSubmit, canSubmit, isDark, onFocus, onBlur, placeholder, trailing }, ref) => {
    const theme = useAppTheme();
    return (
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <TextInput
          ref={ref}
          value={value}
          onChangeText={onChangeText}
          onSubmitEditing={() => { if (canSubmit) onSubmit(); }}
          submitBehavior="submit"
          // Várias linhas só para colar listas (WhatsApp) sem perder as quebras; Enter continua enviando.
          multiline
          scrollEnabled={false}
          textAlignVertical="center"
          returnKeyType="send"
          autoCapitalize="sentences"
          autoCorrect={false}
          placeholder={placeholder ?? APP_STRINGS.home.entryPlaceholder}
          placeholderTextColor={isDark ? '#858585' : '#999'}
          accessibilityLabel={APP_STRINGS.home.entryLabel}
          onFocus={onFocus}
          onBlur={onBlur}
          style={{
            flex: 1, height: 48, borderRadius: 24, paddingHorizontal: 18, paddingVertical: 0, fontSize: 16,
            backgroundColor: theme.inputBg, color: theme.text, borderWidth: 1, borderColor: theme.inputBorder,
          }}
        />
        <IconButton
          icon="arrow-upward"
          variant="filled"
          size="lg"
          accessibilityLabel={APP_STRINGS.buttons.sendItem}
          onPress={onSubmit}
          disabled={!canSubmit}
        />
        {trailing}
      </View>
    );
  },
);
EntryBar.displayName = 'EntryBar';
