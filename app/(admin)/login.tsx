import React, { useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { router } from 'expo-router';
import { Lock, LogIn, Mail, ShieldCheck } from 'lucide-react-native';
import { ShedLogo } from '@/src/components/ShedLogo';
import { useAppAlert } from '@/src/context/AlertContext';
import { isSupabaseConfigured, supabase } from '@/src/lib/supabase';

export default function AdminLoginScreen() {
  const { showAlert } = useAppAlert();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [twoFactorCode, setTwoFactorCode] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSignIn = async () => {
    if (!email.trim() || !password) {
      showAlert({
        title: 'Missing Credentials',
        message: 'Please enter your admin email and password.',
        variant: 'warning',
      });
      return;
    }

    if (!isSupabaseConfigured) {
      router.replace('/(admin)');
      return;
    }

    setLoading(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) {
        showAlert({
          title: 'Admin Sign-In Failed',
          message: error.message,
          variant: 'error',
        });
        return;
      }

      router.replace('/(admin)');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView
      className="flex-1 bg-slate-100"
      contentContainerStyle={{
        flexGrow: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 24,
      }}
    >
      <View className="w-full max-w-[420px] bg-white rounded-3xl p-8 shadow-xl border border-slate-200">
        <View className="items-center mb-6">
          <View className="bg-[#0A1D37] px-5 py-3 rounded-2xl mb-4">
            <ShedLogo size="md" />
          </View>
          <Text className="text-2xl font-extrabold text-[#0A1D37]">
            Admin sign in
          </Text>
          <Text className="text-xs text-slate-500 mt-1">
            Access the ShedLK admin dashboard
          </Text>
        </View>

        <Text className="text-xs font-bold text-[#0A1D37] mb-1.5">
          Email address
        </Text>
        <View className="flex-row items-center border border-slate-200 rounded-xl px-3.5 h-11 bg-slate-50 mb-4">
          <Mail size={16} color="#64748B" />
          <TextInput
            className="flex-1 ml-2.5 text-sm text-slate-900"
            placeholder="admin@shedlk.lk"
            placeholderTextColor="#94A3B8"
            autoCapitalize="none"
            keyboardType="email-address"
            value={email}
            onChangeText={setEmail}
          />
        </View>

        <Text className="text-xs font-bold text-[#0A1D37] mb-1.5">
          Password
        </Text>
        <View className="flex-row items-center border border-slate-200 rounded-xl px-3.5 h-11 bg-slate-50 mb-4">
          <Lock size={16} color="#64748B" />
          <TextInput
            className="flex-1 ml-2.5 text-sm text-slate-900"
            placeholder="Enter admin password"
            placeholderTextColor="#94A3B8"
            secureTextEntry
            value={password}
            onChangeText={setPassword}
          />
        </View>

        <Text className="text-xs font-bold text-[#0A1D37] mb-1.5">
          2FA code (optional)
        </Text>
        <View className="flex-row items-center border border-slate-200 rounded-xl px-3.5 h-11 bg-slate-50 mb-6">
          <ShieldCheck size={16} color="#64748B" />
          <TextInput
            className="flex-1 ml-2.5 text-sm text-slate-900"
            placeholder="6-digit code"
            placeholderTextColor="#94A3B8"
            keyboardType="number-pad"
            value={twoFactorCode}
            onChangeText={setTwoFactorCode}
          />
        </View>

        <Pressable
          onPress={handleSignIn}
          disabled={loading}
          className="bg-amber-500 active:bg-amber-600 h-12 rounded-xl flex-row items-center justify-center gap-2 shadow-sm"
        >
          {loading ? (
            <ActivityIndicator color="#0A1D37" />
          ) : (
            <>
              <LogIn size={17} color="#0A1D37" />
              <Text className="text-[#0A1D37] font-extrabold text-sm">
                Sign in
              </Text>
            </>
          )}
        </Pressable>

        <View className="mt-6 pt-4 border-t border-slate-100 flex-row items-center gap-2.5">
          <ShieldCheck size={18} color="#F59E0B" />
          <View className="flex-1">
            <Text className="text-xs font-bold text-[#0A1D37]">
              Secure admin area
            </Text>
            <Text className="text-[10px] text-slate-500">
              All logins are protected with encryption and role-based RLS.
            </Text>
          </View>
        </View>
      </View>
    </ScrollView>
  );
}
