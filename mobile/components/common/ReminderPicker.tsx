import React from 'react';
import { View, Text } from 'react-native';
import { useAppTheme } from '../../constants/ThemeContext';
import { APP_STRINGS } from '../../constants/strings';
import { WEEKDAYS } from '../../utils/purchaseHistory';
import { describeReminder, MAX_MONTH_DAY, type Reminder } from '../../utils/reminders';
import { Chip } from './Chip';
import { IconButton } from './IconButton';

interface ReminderPickerProps {
  value: Reminder | null;
  onChange: (reminder: Reminder | null) => void;
  /** Hora dos avisos (das Configurações), para o resumo "Aviso toda sexta, às 09:00". */
  hour: number;
}

type Frequency = 'none' | Reminder['frequency'];

const FREQUENCIES: { key: Frequency; label: string }[] = [
  { key: 'none', label: APP_STRINGS.reminder.none },
  { key: 'daily', label: APP_STRINGS.reminder.daily },
  { key: 'weekly', label: APP_STRINGS.reminder.weekly },
  { key: 'monthly', label: APP_STRINGS.reminder.monthly },
];

/**
 * Escolha da repetição de um lembrete: nenhum, diário, semanal (com o dia da semana) ou mensal (com o dia do mês).
 * Ao trocar para semanal ou mensal, começa pelo dia de hoje.
 */
export const ReminderPicker: React.FC<ReminderPickerProps> = ({ value, onChange, hour }) => {
  const theme = useAppTheme();
  const current: Frequency = value?.frequency ?? 'none';

  const choose = (key: Frequency) => {
    if (key === current) return;
    const today = new Date();
    if (key === 'none') onChange(null);
    else if (key === 'daily') onChange({ frequency: 'daily' });
    else if (key === 'weekly') onChange({ frequency: 'weekly', weekday: today.getDay() });
    else onChange({ frequency: 'monthly', day: Math.min(MAX_MONTH_DAY, today.getDate()) });
  };

  return (
    <View style={{ gap: 10 }}>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
        {FREQUENCIES.map(f => (
          <Chip key={f.key} label={f.label} selected={current === f.key} onPress={() => choose(f.key)} />
        ))}
      </View>

      {value?.frequency === 'weekly' && (
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          {APP_STRINGS.reminder.weekdaysShort.map((letter, weekday) => (
            <Chip
              key={weekday}
              label={letter}
              selected={value.weekday === weekday}
              accessibilityLabel={WEEKDAYS[weekday]}
              onPress={() => onChange({ frequency: 'weekly', weekday })}
              style={{ paddingHorizontal: 0, width: 38, justifyContent: 'center' }}
            />
          ))}
        </View>
      )}

      {value?.frequency === 'monthly' && (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <IconButton
            icon="remove"
            size="sm"
            accessibilityLabel={APP_STRINGS.reminder.previousDay}
            disabled={value.day <= 1}
            onPress={() => onChange({ frequency: 'monthly', day: value.day - 1 })}
          />
          <Text style={{ fontSize: 16, fontWeight: '700', color: theme.text, minWidth: 56, textAlign: 'center' }}>
            {APP_STRINGS.reminder.dayOfMonth(value.day)}
          </Text>
          <IconButton
            icon="add"
            size="sm"
            accessibilityLabel={APP_STRINGS.reminder.nextDay}
            disabled={value.day >= MAX_MONTH_DAY}
            onPress={() => onChange({ frequency: 'monthly', day: value.day + 1 })}
          />
        </View>
      )}

      {value && (
        <Text style={{ fontSize: 13, color: theme.subtitle }}>
          {APP_STRINGS.reminder.summary(describeReminder(value), APP_STRINGS.settings.hourValue(hour))}
        </Text>
      )}
    </View>
  );
};
