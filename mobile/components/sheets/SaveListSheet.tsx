import React from 'react';
import { Text, TextInput } from 'react-native';
import type { Reminder } from '../../utils/reminders';
import { ReminderPicker } from '../common/ReminderPicker';
import { useAppTheme } from '../../constants/ThemeContext';
import { APP_STRINGS } from '../../constants/strings';
import { BottomSheet } from '../common/BottomSheet';
import { IconButton } from '../common/IconButton';

interface SaveListSheetProps {
  visible: boolean;
  title: string;
  description: string;
  name: string;
  onChangeName: (name: string) => void;
  onSave: () => void;
  onClose: () => void;
  isDark: boolean;
  /** Texto auxiliar abaixo do campo (ex.: "2/5 listas salvas"). */
  hint?: string;
  headerIcon?: 'close' | 'arrow-back';
  /** Lembrete recorrente da lista. Sem `onChangeReminder`, a opção não aparece. */
  reminder?: Reminder | null;
  onChangeReminder?: (reminder: Reminder | null) => void;
  /** Hora dos avisos, para o resumo do lembrete. */
  reminderHour?: number;
}

/** Painel para dar nome e salvar uma lista (RF05). O campo fica visível acima do teclado. */
export const SaveListSheet: React.FC<SaveListSheetProps> = ({
  visible, title, description, name, onChangeName, onSave, onClose, isDark, hint, headerIcon,
  reminder = null, onChangeReminder, reminderHour = 9,
}) => {
  const theme = useAppTheme();
  return (
    <BottomSheet visible={visible} onClose={onClose} title={title} headerIcon={headerIcon}>
      <Text style={{ color: theme.subtitle, marginBottom: 12 }}>{description}</Text>
      <TextInput
        value={name}
        onChangeText={onChangeName}
        onSubmitEditing={onSave}
        returnKeyType="done"
        placeholder={APP_STRINGS.saveList.placeholder}
        placeholderTextColor={isDark ? '#858585' : '#999'}
        accessibilityLabel={APP_STRINGS.saveList.nameLabel}
        autoFocus
        maxLength={40}
        style={{
          height: 48, borderRadius: 10, paddingHorizontal: 12, fontSize: 16,
          color: theme.text, backgroundColor: theme.inputBg, borderWidth: 1, borderColor: theme.inputBorder,
        }}
      />
      {!!hint && <Text style={{ fontSize: 12, color: theme.subtitle, marginTop: 6 }}>{hint}</Text>}
      {onChangeReminder && (
        <>
          <Text style={{ fontSize: 14, fontWeight: '700', color: theme.text, marginTop: 16, marginBottom: 8 }}>{APP_STRINGS.reminder.label}</Text>
          <ReminderPicker value={reminder} onChange={onChangeReminder} hour={reminderHour} />
        </>
      )}
      <IconButton
        icon="bookmark-add"
        variant="filled"
        size="lg"
        accessibilityLabel={APP_STRINGS.buttons.save}
        onPress={onSave}
        disabled={!name.trim()}
        style={{ alignSelf: 'flex-end', marginTop: 12 }}
      />
    </BottomSheet>
  );
};
