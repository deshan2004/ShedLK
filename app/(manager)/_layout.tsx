import React, { useEffect } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { router, Tabs } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Fuel, Home, Truck, User, Users } from 'lucide-react-native';
import { useAuth } from '@/src/context/AuthContext';

export default function ManagerLayout() {
  const { profile, loading } = useAuth();
  const insets = useSafeAreaInsets();

  useEffect(() => {
    if (!loading && profile?.role !== 'shed_manager') {
      router.replace('/(tabs)');
    }
  }, [loading, profile]);

  if (loading || profile?.role !== 'shed_manager') {
    return (
      <View className="flex-1 bg-[#0A1D37] items-center justify-center">
        <ActivityIndicator size="large" color="#F59E0B" />
      </View>
    );
  }

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: '#0A1D37',
          borderTopColor: '#132B4C',
          height: 58 + Math.max(insets.bottom, 10),
          paddingBottom: Math.max(insets.bottom, 10),
          paddingTop: 8,
          paddingHorizontal: 12,
        },
        tabBarItemStyle: {
          paddingHorizontal: 2,
        },
        tabBarActiveTintColor: '#F59E0B',
        tabBarInactiveTintColor: '#CBD5E1',
        tabBarLabelStyle: {
          fontSize: 10,
          fontWeight: '700',
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Dashboard',
          tabBarIcon: ({ color, size }) => <Home size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="update-stock"
        options={{
          title: 'Stock',
          tabBarIcon: ({ color, size }) => <Fuel size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="update-bowser"
        options={{
          title: 'Bowser',
          tabBarIcon: ({ color, size }) => <Truck size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="update-queue"
        options={{
          title: 'Queue',
          tabBarIcon: ({ color, size }) => <Users size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="account"
        options={{
          title: 'Account',
          tabBarIcon: ({ color, size }) => <User size={size} color={color} />,
        }}
      />
    </Tabs>
  );
}
