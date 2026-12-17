import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect, useState } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { AuthGate, AuthProvider } from '@/lib/auth';
import { fontAssets, loadAndApplyTheme } from '@/theme';

SplashScreen.preventAutoHideAsync();

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60_000,
      retry: 1,
    },
  },
});

export default function RootLayout() {
  const [fontsLoaded] = useFonts(fontAssets);
  // Screens bake Colors into StyleSheets when their modules load (lazily, on
  // first render) — so the stored scheme must be applied before rendering.
  const [themeLoaded, setThemeLoaded] = useState(false);

  useEffect(() => {
    loadAndApplyTheme().then(() => setThemeLoaded(true));
  }, []);

  useEffect(() => {
    if (fontsLoaded && themeLoaded) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded, themeLoaded]);

  if (!fontsLoaded || !themeLoaded) {
    return null;
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <QueryClientProvider client={queryClient}>
          <AuthProvider>
            <AuthGate>
              <Stack screenOptions={{ headerShown: false }}>
                {/*
                  Routes live in transparent groups under src/app/ (see folder
                  names in parens). Groups organize files without changing URLs,
                  so only screens with non-default options are declared here.
                */}
                {/* (tabs) — swap instantly, no horizontal slide */}
                <Stack.Screen name="(tabs)/home" options={{ animation: 'none' }} />
                <Stack.Screen name="(tabs)/explore" options={{ animation: 'none' }} />
                <Stack.Screen name="(tabs)/community" options={{ animation: 'none' }} />
                <Stack.Screen name="(tabs)/profile" options={{ animation: 'none' }} />
                {/* (modals) — presented from bottom */}
                <Stack.Screen name="(modals)/filters" options={{ presentation: 'modal' }} />
                <Stack.Screen name="(modals)/create" options={{ presentation: 'modal' }} />
                <Stack.Screen name="(modals)/ai" options={{ presentation: 'modal' }} />
              </Stack>
            </AuthGate>
          </AuthProvider>
        </QueryClientProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
