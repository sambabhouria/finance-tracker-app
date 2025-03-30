import { AuthProvider } from '@/contexts/authContext';
import { useColorScheme } from '@/hooks/useColorScheme';
import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack } from 'expo-router';
import React from 'react';
import { StyleSheet } from 'react-native';

const StackLayout = () => {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen
        name="(modals)/profileModal"
        options={{
          presentation: 'modal',
        }}
      />
      <Stack.Screen
        name="(modals)/walletModal"
        options={{
          presentation: 'modal',
        }}
      />
      <Stack.Screen
        name="(modals)/transactionModal"
        options={{
          presentation: 'modal',
        }}
      />
      <Stack.Screen
        name="(modals)/searchModal"
        options={{
          presentation: 'modal',
        }}
      />
    </Stack>
  );
};

export default function RootLayout() {
  const colorScheme = useColorScheme();
  return (
    <ThemeProvider value={colorScheme === 'light' ? DarkTheme : DefaultTheme}>
      <AuthProvider>
        <StackLayout />
      </AuthProvider>
    </ThemeProvider>
  );
}

const styles = StyleSheet.create({});
