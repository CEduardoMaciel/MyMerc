import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Switch, TextInput, Linking } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import Constants from 'expo-constants';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MAX_EXPIRATION_DAYS, MIN_EXPIRATION_DAYS, useAuthAndDataLoading } from '../hooks/useAuthAndDataLoading';
import { notificationService } from '../services/notifications';
import { MAX_HOUR, MIN_HOUR, type NotificationSettings } from '../utils/reminders';
import { Logo } from '@/components/logo';
import { useAppTheme } from '../constants/ThemeContext';
import { useScreenCover } from '../hooks/useScreenCover';
import { IconButton, ReminderPicker, ScreenLoader } from '../components/common';
import { APP_STRINGS } from '../constants/strings';

export default function ConfiguracaoScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { settings, updateSettings } = useAuthAndDataLoading();
  const { notifications } = settings;
  const { covered } = useScreenCover(true);

  const theme = useAppTheme();
  const isDark = settings.theme === 'dark';

  // Campo de dias: o texto pode ficar vazio enquanto se digita; só valores aceitos são gravados.
  const [daysDraft, setDaysDraft] = useState(String(settings.expirationDays));
  const [blocked, setBlocked] = useState(false);

  useEffect(() => {
    // Mostra o aviso de bloqueio quando há avisos ligados mas o celular não deixa notificar.
    notificationService.isGranted().then(granted => setBlocked(!granted));
  }, []);

  const toggleTheme = () => updateSettings({ ...settings, theme: isDark ? 'light' : 'dark' });

  const changeDays = (text: string) => {
    const digits = text.replace(/[^0-9]/g, '');
    setDaysDraft(digits);
    const days = Number(digits);
    if (digits && days >= MIN_EXPIRATION_DAYS && days <= MAX_EXPIRATION_DAYS) updateSettings({ ...settings, expirationDays: days });
  };

  /** Ao sair do campo, mostra o valor que ficou gravado (o anterior, se o digitado não era aceito). */
  const resetDays = () => setDaysDraft(String(settings.expirationDays));

  /** Liga um aviso pedindo a permissão do celular antes. */
  const changeNotifications = async (next: NotificationSettings) => {
    const turningOn = (next.enabled && !notifications.enabled) || (next.shoppingReminder !== null && notifications.shoppingReminder === null);
    if (turningOn) setBlocked(!(await notificationService.requestPermission()));
    updateSettings({ ...settings, notifications: next });
  };

  const changeHour = (delta: number) => {
    const hour = Math.min(MAX_HOUR, Math.max(MIN_HOUR, notifications.hour + delta));
    updateSettings({ ...settings, notifications: { ...notifications, hour } });
  };

  const anyOn = notifications.enabled || notifications.shoppingReminder !== null;

  return (
    <View style={[localStyles.container, { backgroundColor: theme.background, paddingTop: 20 + insets.top, paddingBottom: 20 + insets.bottom }]}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, marginLeft: -10 }}>
        <Logo />
        <IconButton
          icon="close"
          variant="ghost"
          color={theme.subtitle}
          accessibilityLabel={APP_STRINGS.buttons.close}
          onPress={() => router.back()}
        />
      </View>

      <Text style={[localStyles.title, { color: theme.accent }]}>Configurações Gerais</Text>
      <Text style={[localStyles.subtitle, { color: theme.subtitle, marginBottom: 30 }]}>
        Personalize sua experiência no MyMerc
      </Text>

      <ScrollView style={{ flex: 1 }} keyboardShouldPersistTaps="handled">
        <View style={[localStyles.section, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <View style={localStyles.row}>
            <View style={{ flex: 1 }}>
              <Text style={[localStyles.label, { color: theme.text }]}>{APP_STRINGS.settings.themeLabel}</Text>
              <Text style={[localStyles.description, { color: theme.subtitle }]}>{APP_STRINGS.settings.themeDescription}</Text>
            </View>
            <Switch
              value={isDark}
              onValueChange={toggleTheme}
              trackColor={{ false: '#767577', true: '#81b0ff' }}
              thumbColor={isDark ? theme.accent : '#f4f3f4'}
            />
          </View>
        </View>

        <View style={[localStyles.section, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <Text style={[localStyles.label, { color: theme.text }]}>{APP_STRINGS.settings.expirationLabel}</Text>
          <Text style={[localStyles.description, { color: theme.subtitle, marginBottom: 15 }]}>{APP_STRINGS.settings.expirationDescription}</Text>
          <View style={localStyles.inputRow}>
            <TextInput
              style={[localStyles.input, { backgroundColor: theme.inputBg, color: theme.text, borderColor: theme.border }]}
              keyboardType="number-pad"
              value={daysDraft}
              onChangeText={changeDays}
              onBlur={resetDays}
              maxLength={2}
              accessibilityLabel={APP_STRINGS.settings.expirationLabel}
            />
            <Text style={{ color: theme.text, marginLeft: 10 }}>{APP_STRINGS.settings.days}</Text>
          </View>
        </View>

        <View style={[localStyles.section, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <Text style={[localStyles.sectionTitle, { color: theme.accent }]}>{APP_STRINGS.settings.notificationsTitle}</Text>

          <View style={localStyles.row}>
            <View style={{ flex: 1 }}>
              <Text style={[localStyles.label, { color: theme.text }]}>{APP_STRINGS.settings.autoLabel}</Text>
              <Text style={[localStyles.description, { color: theme.subtitle }]}>{APP_STRINGS.settings.autoDescription}</Text>
            </View>
            <Switch
              value={notifications.enabled}
              onValueChange={enabled => changeNotifications({ ...notifications, enabled })}
              trackColor={{ false: '#767577', true: '#81b0ff' }}
              thumbColor={notifications.enabled ? theme.accent : '#f4f3f4'}
            />
          </View>

          <View style={[localStyles.row, { marginTop: 18 }]}>
            <Text style={[localStyles.label, { color: theme.text, flex: 1 }]}>{APP_STRINGS.settings.hourLabel}</Text>
            <IconButton icon="remove" size="sm" accessibilityLabel={APP_STRINGS.settings.earlier} disabled={notifications.hour <= MIN_HOUR} onPress={() => changeHour(-1)} />
            <Text style={{ fontSize: 16, fontWeight: '700', color: theme.text, minWidth: 64, textAlign: 'center' }}>
              {APP_STRINGS.settings.hourValue(notifications.hour)}
            </Text>
            <IconButton icon="add" size="sm" accessibilityLabel={APP_STRINGS.settings.later} disabled={notifications.hour >= MAX_HOUR} onPress={() => changeHour(1)} />
          </View>

          <Text style={[localStyles.label, { color: theme.text, marginTop: 18 }]}>{APP_STRINGS.settings.shoppingLabel}</Text>
          <Text style={[localStyles.description, { color: theme.subtitle, marginBottom: 10 }]}>{APP_STRINGS.settings.shoppingDescription}</Text>
          <ReminderPicker
            value={notifications.shoppingReminder}
            onChange={shoppingReminder => changeNotifications({ ...notifications, shoppingReminder })}
            hour={notifications.hour}
          />

          {anyOn && blocked && (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 16 }}>
              <Text style={{ flex: 1, fontSize: 13, color: theme.cancelBtn }}>{APP_STRINGS.settings.blocked}</Text>
              <IconButton
                icon="open-in-new"
                size="sm"
                color={theme.cancelBtn}
                accessibilityLabel={APP_STRINGS.settings.openPhoneSettings}
                onPress={() => Linking.openSettings()}
              />
            </View>
          )}
        </View>

        <View style={{ padding: 20, alignItems: 'center' }}>
          <MaterialIcons name="info-outline" size={24} color={theme.subtitle} />
          <Text style={{ color: theme.subtitle, textAlign: 'center', marginTop: 10, fontSize: 12 }}>
            {APP_STRINGS.settings.note}
          </Text>
          <Text style={{ color: theme.subtitle, textAlign: 'center', marginTop: 16, fontSize: 12 }}>
            {APP_STRINGS.settings.version(Constants.expoConfig?.version ?? '')}
          </Text>
        </View>
      </ScrollView>
      <ScreenLoader visible={covered} />
    </View>
  );
}

const localStyles = StyleSheet.create({
  container: { flex: 1, padding: 20, paddingTop: 60 },
  title: { fontSize: 24, fontWeight: '900', marginBottom: 5 },
  subtitle: { fontSize: 16 },
  section: {
    padding: 20,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 20,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  row: { flexDirection: 'row', alignItems: 'center' },
  label: { fontSize: 18, fontWeight: 'bold' },
  sectionTitle: { fontSize: 14, fontWeight: '900', letterSpacing: 0.5, textTransform: 'uppercase', marginBottom: 14 },
  description: { fontSize: 14, marginTop: 4 },
  inputRow: { flexDirection: 'row', alignItems: 'center' },
  input: {
    width: 60,
    padding: 10,
    borderRadius: 8,
    borderWidth: 1,
    textAlign: 'center',
    fontSize: 16,
  },
});