import '../global.css';
import React, { useEffect } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { router, Stack, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ShedLogo } from '@/src/components/ShedLogo';
import { AlertProvider } from '@/src/context/AlertContext';
import { AuthProvider, useAuth } from '@/src/context/AuthContext';
import { PreferencesProvider } from '@/src/context/PreferencesContext';

function AuthGate({ children }: { children: React.ReactNode }) {
  const { session, profile, loading } = useAuth();
  const segments = useSegments();

  useEffect(() => {
    if (loading) return;

    const rootGroup = segments[0];
    const inAuthGroup = rootGroup === '(auth)';
    const inAdminGroup = rootGroup === '(admin)';

    if (inAdminGroup) return;

    if (!session) {
      if (!inAuthGroup) {
        router.replace('/(auth)/login');
      }
      return;
    }

    // Logged-in user: keep persisted session routed to their role home
    if (inAuthGroup) {
      if (profile?.role === 'shed_manager') {
        router.replace('/(manager)');
      } else {
        router.replace('/(tabs)');
      }
    } else if (rootGroup === '(tabs)' && profile?.role === 'shed_manager') {
      router.replace('/(manager)');
    }
  }, [session, profile?.role, loading, segments]);

  if (loading) {
    return (
      <View className="flex-1 bg-[#0A1D37] items-center justify-center gap-4">
        <ShedLogo size="lg" subtitle="Fuel Availability & Queue Tracker" />
        <ActivityIndicator size="large" color="#F59E0B" />
      </View>
    );
  }

  return <>{children}</>;
}

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <PreferencesProvider>
        <AlertProvider>
          <AuthProvider>
            <StatusBar style="light" />
            <AuthGate>
              <Stack screenOptions={{ headerShown: false }}>
                <Stack.Screen name="(tabs)" />
                <Stack.Screen name="(manager)" />
                <Stack.Screen name="(admin)" />
                <Stack.Screen name="(auth)/login" />
                <Stack.Screen name="(auth)/register" />
              </Stack>
            </AuthGate>
          </AuthProvider>
        </AlertProvider>
      </PreferencesProvider>
    </GestureHandlerRootView>
  );
}
