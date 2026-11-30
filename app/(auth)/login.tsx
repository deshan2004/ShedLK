import React, { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Link, router } from 'expo-router';
import { Eye, EyeOff, Fuel, Lock, Mail, MapPin } from 'lucide-react-native';
import { ShedLogo } from '@/src/components/ShedLogo';
import { useAppAlert } from '@/src/context/AlertContext';
import { isSupabaseConfigured, supabase } from '@/src/lib/supabase';

export default function LoginScreen() {
  const { showAlert } = useAppAlert();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleLogin = async () => {
    if (!email.trim() || !password) {
      showAlert({
        title: 'Missing Details',
        message: 'Please enter your email and password.',
        variant: 'warning',
      });
      return;
    }
    if (!isSupabaseConfigured) {
      showAlert({
        title: 'Supabase Not Configured',
        message:
          'Add EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY to your .env file first.',
        variant: 'error',
      });
      return;
    }

    setSubmitting(true);
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) {
        showAlert({
          title: 'Login Failed',
          message: error.message,
          variant: 'error',
        });
        return;
      }

      if (data.user) {
        const { data: profileData } = await supabase
          .from('profiles')
          .select('role')
          .eq('id', data.user.id)
          .single();

        if (profileData?.role === 'shed_manager') {
          router.replace('/(manager)');
          return;
        }
      }

      router.replace('/(tabs)');
    } catch (err) {
      showAlert({
        title: 'Connection Error',
        message:
          err instanceof Error
            ? err.message
            : 'Could not reach Supabase. Check your internet connection and .env keys.',
        variant: 'error',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleGooglePress = () => {
    showAlert({
      title: 'Google Sign-In',
      message:
        'Configure Google OAuth provider in Supabase Dashboard → Authentication → Providers to enable Google Sign-In.',
      variant: 'info',
    });
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      className="flex-1 bg-[#0A1D37]"
    >
      <ScrollView
        contentContainerStyle={{ flexGrow: 1 }}
        keyboardShouldPersistTaps="handled"
        bounces={false}
      >
        {/* Top Navy Hero */}
        <View className="flex-1 min-h-[260px] justify-center items-center px-6 pt-14 pb-8 relative">
          {/* Subtle decorative map pins */}
          <View className="absolute right-8 top-16 opacity-20">
            <MapPin size={32} color="#F59E0B" />
          </View>
          <View className="absolute left-10 bottom-10 opacity-15">
            <Fuel size={36} color="#F59E0B" />
          </View>

          <ShedLogo size="lg" />
          <Text className="text-slate-200 text-base font-medium mt-2">
            Find fuel. Skip the queue.
          </Text>
        </View>

        {/* Rounded White Form Sheet */}
        <View className="bg-white rounded-t-[32px] px-6 pt-8 pb-10 shadow-2xl">
          {/* Email */}
          <Text className="text-[#0A1D37] font-semibold text-sm mb-2">Email</Text>
          <View className="flex-row items-center border border-slate-200 rounded-xl px-3.5 h-12 bg-slate-50 mb-4">
            <Mail size={18} color="#64748B" />
            <TextInput
              className="flex-1 ml-3 text-slate-900 text-base"
              placeholder="you@example.com"
              placeholderTextColor="#94A3B8"
              autoCapitalize="none"
              keyboardType="email-address"
              value={email}
              onChangeText={setEmail}
            />
          </View>

          {/* Password */}
          <Text className="text-[#0A1D37] font-semibold text-sm mb-2">
            Password
          </Text>
          <View className="flex-row items-center border border-slate-200 rounded-xl px-3.5 h-12 bg-slate-50 mb-6">
            <Lock size={18} color="#64748B" />
            <TextInput
              className="flex-1 ml-3 text-slate-900 text-base"
              placeholder="Enter your password"
              placeholderTextColor="#94A3B8"
              keyboardType={Platform.OS === 'ios' ? 'ascii-capable' : 'default'}
              autoCapitalize="none"
              autoCorrect={false}
              secureTextEntry={!showPassword}
              value={password}
              onChangeText={setPassword}
            />
            <Pressable
              onPress={() => setShowPassword((prev) => !prev)}
              hitSlop={10}
            >
              {showPassword ? (
                <EyeOff size={18} color="#64748B" />
              ) : (
                <Eye size={18} color="#64748B" />
              )}
            </Pressable>
          </View>

          {/* Amber Login CTA */}
          <Pressable
            onPress={handleLogin}
            disabled={submitting}
            className="bg-amber-500 active:bg-amber-600 h-12 rounded-xl flex-row items-center justify-center gap-2 shadow-sm"
          >
            {submitting ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <>
                <Fuel size={18} color="#FFFFFF" />
                <Text className="text-white font-bold text-base">Login</Text>
              </>
            )}
          </Pressable>

          {/* Create account */}
          <View className="items-center mt-4">
            <Link href="/(auth)/register" asChild>
              <Pressable hitSlop={8}>
                <Text className="text-amber-500 font-bold text-sm">
                  Create account
                </Text>
              </Pressable>
            </Link>
          </View>

          {/* Divider */}
          <View className="flex-row items-center my-5">
            <View className="flex-1 h-px bg-slate-200" />
            <Text className="mx-3 text-slate-400 text-xs font-medium">or</Text>
            <View className="flex-1 h-px bg-slate-200" />
          </View>

          {/* Continue with Google */}
          <Pressable
            onPress={handleGooglePress}
            className="border border-slate-300 h-12 rounded-xl flex-row items-center justify-center gap-2.5 bg-white active:bg-slate-50"
          >
            <Text className="text-[#0A1D37] font-extrabold text-base">G</Text>
            <Text className="text-[#0A1D37] font-semibold text-sm">
              Continue with Google
            </Text>
          </Pressable>

          {/* Skip to Map as Guest */}
          <Pressable
            onPress={() => router.replace('/(tabs)')}
            className="items-center mt-5"
            hitSlop={8}
          >
            <Text className="text-slate-400 text-xs font-medium">
              Continue browsing stations without signing in →
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
