import '../global.css';
import React from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { AlertProvider } from '@/src/context/AlertContext';
import { AuthProvider } from '@/src/context/AuthContext';
import { PreferencesProvider } from '@/src/context/PreferencesContext';

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <PreferencesProvider>
        <AlertProvider>
          <AuthProvider>
            <StatusBar style="light" />
            <Stack screenOptions={{ headerShown: false }}>
              <Stack.Screen name="(tabs)" />
              <Stack.Screen name="(manager)" />
              <Stack.Screen name="(admin)" />
              <Stack.Screen name="(auth)/login" />
              <Stack.Screen name="(auth)/register" />
            </Stack>
          </AuthProvider>
        </AlertProvider>
      </PreferencesProvider>
    </GestureHandlerRootView>
  );
}
