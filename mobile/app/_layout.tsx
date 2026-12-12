import { DarkTheme, DefaultTheme, ThemeProvider } from 'expo-router';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import 'react-native-reanimated';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { AuthAndDataProvider, useAuthAndDataLoading } from '../hooks/useAuthAndDataLoading';
import { ItemHistoryProvider } from '../hooks/useItemHistory';
import { ThemeProvider as AppThemeProvider } from '../constants/ThemeContext';

export const unstable_settings = {
  initialRouteName: '(tabs)',
};

function RootLayoutContent() {
  const { settings, isAuthLoading } = useAuthAndDataLoading();

  if (isAuthLoading) return null; // Mantém a splash nativa até carregar o tema e evitar clarões brancos

  const isDark = settings.theme === 'dark';

  return (
    <AppThemeProvider>
      <ThemeProvider value={isDark ? DarkTheme : DefaultTheme}>
        <Stack>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="confirmacao" options={{ headerShown: false }} />
          <Stack.Screen name="configuracao" options={{ headerShown: false }} />
          <Stack.Screen name="modal" options={{ presentation: 'modal', title: 'Modal' }} />
        </Stack>
        <StatusBar style={isDark ? 'light' : 'dark'} />
      </ThemeProvider>
    </AppThemeProvider>
  );
}

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <AuthAndDataProvider>
        <ItemHistoryProvider>
          <RootLayoutContent />
        </ItemHistoryProvider>
      </AuthAndDataProvider>
    </GestureHandlerRootView>
  );
}
