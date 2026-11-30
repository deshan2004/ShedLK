import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Link, router } from 'expo-router';
import {
  ChevronLeft,
  Eye,
  EyeOff,
  Lock,
  Mail,
  Phone,
  Store,
  User,
} from 'lucide-react-native';
import { ShedLogo } from '@/src/components/ShedLogo';
import { isSupabaseConfigured, supabase } from '@/src/lib/supabase';
import type { UserRole } from '@/src/types/database';

export default function RegisterScreen() {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [selectedRole, setSelectedRole] = useState<UserRole>('user');
  const [submitting, setSubmitting] = useState(false);

  const handleRegister = async () => {
    if (!fullName.trim() || !email.trim() || !password) {
      Alert.alert(
        'Missing details',
        'Please fill in your name, email, and password.'
      );
      return;
    }
    if (password.length < 6) {
      Alert.alert('Weak password', 'Password must be at least 6 characters.');
      return;
    }
    if (!isSupabaseConfigured) {
      Alert.alert(
        'Supabase Not Configured',
        'Add EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY to your .env file first.'
      );
      return;
    }

    setSubmitting(true);
    try {
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: {
            full_name: fullName.trim(),
            phone: phone.trim(),
            requested_role: selectedRole,
          },
        },
      });

      if (error) {
        Alert.alert('Registration failed', error.message);
        return;
      }

      if (selectedRole === 'shed_manager') {
        Alert.alert(
          'Account Created',
          'Your account is ready! Shed Manager verification and station assignment are approved by an admin in Supabase.',
          [{ text: 'Continue', onPress: () => router.replace('/(tabs)') }]
        );
        return;
      }

      if (data.session) {
        router.replace('/(tabs)');
      } else {
        Alert.alert(
          'Verify your email',
          'Check your inbox to confirm your email address, then sign in.',
          [{ text: 'OK', onPress: () => router.replace('/(auth)/login') }]
        );
      }
    } catch (err) {
      Alert.alert(
        'Connection Error',
        err instanceof Error
          ? err.message
          : 'Could not reach Supabase. Check your internet connection and .env keys.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      className="flex-1 bg-white"
    >
      {/* Top Navy Header */}
      <View className="bg-[#0A1D37] pt-14 pb-4 px-5 flex-row items-center justify-between">
        <Pressable
          onPress={() => router.back()}
          hitSlop={12}
          className="w-9 h-9 items-center justify-center rounded-full"
        >
          <ChevronLeft size={24} color="#FFFFFF" />
        </Pressable>
        <ShedLogo size="sm" />
        <View className="w-9" />
      </View>

      <ScrollView
        className="flex-1 bg-white"
        contentContainerStyle={{ paddingHorizontal: 24, paddingTop: 24, paddingBottom: 40 }}
        keyboardShouldPersistTaps="handled"
      >
        <Text className="text-2xl font-extrabold text-[#0A1D37] text-center">
          Create your account
        </Text>
        <Text className="text-slate-500 text-sm text-center mt-1.5 mb-6 leading-5">
          Join ShedLK and find fuel faster, avoid long queues, save time.
        </Text>

        {/* Form Card */}
        <View className="bg-white border border-slate-100 rounded-2xl p-4 shadow-sm">
          {/* Name */}
          <Text className="text-[#0A1D37] font-semibold text-xs mb-1.5">
            Name
          </Text>
          <View className="flex-row items-center border border-slate-200 rounded-xl px-3.5 h-11 bg-slate-50 mb-3.5">
            <User size={17} color="#64748B" />
            <TextInput
              className="flex-1 ml-2.5 text-slate-900 text-sm"
              placeholder="Kasun Perera"
              placeholderTextColor="#94A3B8"
              value={fullName}
              onChangeText={setFullName}
            />
          </View>

          {/* Email */}
          <Text className="text-[#0A1D37] font-semibold text-xs mb-1.5">
            Email
          </Text>
          <View className="flex-row items-center border border-slate-200 rounded-xl px-3.5 h-11 bg-slate-50 mb-3.5">
            <Mail size={17} color="#64748B" />
            <TextInput
              className="flex-1 ml-2.5 text-slate-900 text-sm"
              placeholder="kasun@example.com"
              placeholderTextColor="#94A3B8"
              autoCapitalize="none"
              keyboardType="email-address"
              value={email}
              onChangeText={setEmail}
            />
          </View>

          {/* Phone */}
          <Text className="text-[#0A1D37] font-semibold text-xs mb-1.5">
            Phone
          </Text>
          <View className="flex-row items-center border border-slate-200 rounded-xl px-3.5 h-11 bg-slate-50 mb-3.5">
            <Phone size={17} color="#64748B" />
            <TextInput
              className="flex-1 ml-2.5 text-slate-900 text-sm"
              placeholder="077 123 4567"
              placeholderTextColor="#94A3B8"
              keyboardType="phone-pad"
              value={phone}
              onChangeText={setPhone}
            />
          </View>

          {/* Password */}
          <Text className="text-[#0A1D37] font-semibold text-xs mb-1.5">
            Password
          </Text>
          <View className="flex-row items-center border border-slate-200 rounded-xl px-3.5 h-11 bg-slate-50 mb-5">
            <Lock size={17} color="#64748B" />
            <TextInput
              className="flex-1 ml-2.5 text-slate-900 text-sm"
              placeholder="Min. 6 characters"
              placeholderTextColor="#94A3B8"
              secureTextEntry={!showPassword}
              value={password}
              onChangeText={setPassword}
            />
            <Pressable
              onPress={() => setShowPassword((prev) => !prev)}
              hitSlop={10}
            >
              {showPassword ? (
                <EyeOff size={17} color="#64748B" />
              ) : (
                <Eye size={17} color="#64748B" />
              )}
            </Pressable>
          </View>

          {/* Role Toggle */}
          <Text className="text-[#0A1D37] font-bold text-xs text-center mb-2.5">
            Choose your role: User / Shed Manager
          </Text>
          <View className="flex-row rounded-full border border-[#0A1D37] overflow-hidden h-11">
            <Pressable
              onPress={() => setSelectedRole('user')}
              className={`flex-1 flex-row items-center justify-center gap-2 ${
                selectedRole === 'user' ? 'bg-[#0A1D37]' : 'bg-white'
              }`}
            >
              <User
                size={16}
                color={selectedRole === 'user' ? '#FFFFFF' : '#0A1D37'}
              />
              <Text
                className={`font-bold text-xs ${
                  selectedRole === 'user' ? 'text-white' : 'text-[#0A1D37]'
                }`}
              >
                User
              </Text>
            </Pressable>

            <Pressable
              onPress={() => setSelectedRole('shed_manager')}
              className={`flex-1 flex-row items-center justify-center gap-2 ${
                selectedRole === 'shed_manager' ? 'bg-[#0A1D37]' : 'bg-white'
              }`}
            >
              <Store
                size={16}
                color={selectedRole === 'shed_manager' ? '#FFFFFF' : '#0A1D37'}
              />
              <Text
                className={`font-bold text-xs ${
                  selectedRole === 'shed_manager'
                    ? 'text-white'
                    : 'text-[#0A1D37]'
                }`}
              >
                Shed Manager
              </Text>
            </Pressable>
          </View>
        </View>

        {/* Register CTA */}
        <Pressable
          onPress={handleRegister}
          disabled={submitting}
          className="bg-amber-500 active:bg-amber-600 h-12 rounded-xl items-center justify-center mt-6 shadow-sm"
        >
          {submitting ? (
            <ActivityIndicator color="#0A1D37" />
          ) : (
            <Text className="text-[#0A1D37] font-extrabold text-base">
              Register
            </Text>
          )}
        </Pressable>

        {/* Sign in link */}
        <View className="flex-row justify-center items-center mt-4 gap-1">
          <Text className="text-slate-500 text-xs">
            Already have an account?
          </Text>
          <Link href="/(auth)/login" asChild>
            <Pressable hitSlop={8}>
              <Text className="text-amber-500 font-bold text-xs">Sign in</Text>
            </Pressable>
          </Link>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
