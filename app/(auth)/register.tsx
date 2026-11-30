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
import {
  Building2,
  ChevronLeft,
  Eye,
  EyeOff,
  FileBadge,
  IdCard,
  Lock,
  Mail,
  MapPin,
  Phone,
  Store,
  User,
} from 'lucide-react-native';
import { ShedLogo } from '@/src/components/ShedLogo';
import { StationLocationPicker } from '@/src/components/StationLocationPicker';
import { FUEL_COMPANIES } from '@/src/constants/fuel';
import { useAppAlert } from '@/src/context/AlertContext';
import { isSupabaseConfigured, supabase } from '@/src/lib/supabase';
import type { FuelCompany, UserRole } from '@/src/types/database';

export default function RegisterScreen() {
  const { showAlert } = useAppAlert();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [selectedRole, setSelectedRole] = useState<UserRole>('user');
  const [stationCompany, setStationCompany] = useState<FuelCompany>('CEYPETCO');
  const [stationName, setStationName] = useState('');
  const [stationCity, setStationCity] = useState('');
  const [stationLat, setStationLat] = useState<number | null>(null);
  const [stationLng, setStationLng] = useState<number | null>(null);
  const [dealerId, setDealerId] = useState('');
  const [managerNic, setManagerNic] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleRegister = async () => {
    if (!fullName.trim() || !email.trim() || !password) {
      showAlert({
        title: 'Missing Details',
        message: 'Please fill in your name, email, and password.',
        variant: 'warning',
      });
      return;
    }
    if (password.length < 6) {
      showAlert({
        title: 'Weak Password',
        message: 'Password must be at least 6 characters.',
        variant: 'warning',
      });
      return;
    }
    if (
      selectedRole === 'shed_manager' &&
      (!stationName.trim() ||
        !stationCity.trim() ||
        !dealerId.trim() ||
        !managerNic.trim() ||
        stationLat === null ||
        stationLng === null)
    ) {
      showAlert({
        title: 'Shed Manager Details Required',
        message:
          'Please fill in Station Name, City, Dealer ID, NIC, and tap on the map to pin your exact station location.',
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
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: {
            full_name: fullName.trim(),
            phone: phone.trim(),
            requested_role: selectedRole,
            ...(selectedRole === 'shed_manager'
              ? {
                  station_company: stationCompany,
                  station_name: stationName.trim(),
                  station_city: stationCity.trim(),
                  station_latitude: stationLat,
                  station_longitude: stationLng,
                  dealer_registration_id: dealerId.trim(),
                  manager_nic: managerNic.trim(),
                }
              : {}),
          },
        },
      });

      if (error) {
        showAlert({
          title: 'Registration Failed',
          message: error.message,
          variant: 'error',
        });
        return;
      }

      if (selectedRole === 'shed_manager') {
        showAlert({
          title: 'Account Created',
          message:
            'Your account is ready! Shed Manager verification and station assignment will be approved by an admin.',
          variant: 'success',
          actions: [
            {
              label: 'Continue to ShedLK',
              variant: 'primary',
              onPress: () => router.replace('/(tabs)'),
            },
          ],
        });
        return;
      }

      if (data.session) {
        showAlert({
          title: 'Welcome to ShedLK!',
          message: 'Your account has been created successfully.',
          variant: 'success',
          actions: [
            {
              label: 'Explore Stations',
              variant: 'primary',
              onPress: () => router.replace('/(tabs)'),
            },
          ],
        });
      } else {
        showAlert({
          title: 'Verify Your Email',
          message:
            'Check your inbox to confirm your email address, then sign in.',
          variant: 'info',
          actions: [
            {
              label: 'Go to Login',
              variant: 'primary',
              onPress: () => router.replace('/(auth)/login'),
            },
          ],
        });
      }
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

          {/* Extra Verification Questions for Shed Manager */}
          {selectedRole === 'shed_manager' ? (
            <View className="mt-5 pt-4 border-t border-slate-200">
              <Text className="text-[#0A1D37] font-extrabold text-xs mb-3">
                Shed Manager Verification Details
              </Text>

              <Text className="text-[#0A1D37] font-semibold text-xs mb-1.5">
                Fuel Company
              </Text>
              <View className="flex-row flex-wrap gap-1.5 mb-3.5">
                {FUEL_COMPANIES.map((company) => {
                  const active = stationCompany === company;
                  return (
                    <Pressable
                      key={company}
                      onPress={() => setStationCompany(company)}
                      className={`px-3 py-1.5 rounded-lg border ${
                        active
                          ? 'bg-[#0A1D37] border-[#0A1D37]'
                          : 'bg-slate-50 border-slate-200'
                      }`}
                    >
                      <Text
                        className={`text-[11px] font-bold ${
                          active ? 'text-white' : 'text-slate-700'
                        }`}
                      >
                        {company}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              <Text className="text-[#0A1D37] font-semibold text-xs mb-1.5">
                Station Name
              </Text>
              <View className="flex-row items-center border border-slate-200 rounded-xl px-3.5 h-11 bg-slate-50 mb-3.5">
                <Building2 size={17} color="#64748B" />
                <TextInput
                  className="flex-1 ml-2.5 text-slate-900 text-sm"
                  placeholder="e.g. CEYPETCO Malabe Filling Station"
                  placeholderTextColor="#94A3B8"
                  autoCorrect={false}
                  value={stationName}
                  onChangeText={setStationName}
                />
              </View>

              <Text className="text-[#0A1D37] font-semibold text-xs mb-1.5">
                Station City / Area
              </Text>
              <View className="flex-row items-center border border-slate-200 rounded-xl px-3.5 h-11 bg-slate-50 mb-3.5">
                <MapPin size={17} color="#64748B" />
                <TextInput
                  className="flex-1 ml-2.5 text-slate-900 text-sm"
                  placeholder="e.g. Malabe, Kandy, Galle"
                  placeholderTextColor="#94A3B8"
                  autoCorrect={false}
                  value={stationCity}
                  onChangeText={setStationCity}
                />
              </View>

              <Text className="text-[#0A1D37] font-semibold text-xs mb-1.5">
                Dealer / Station Registration ID
              </Text>
              <View className="flex-row items-center border border-slate-200 rounded-xl px-3.5 h-11 bg-slate-50 mb-3.5">
                <FileBadge size={17} color="#64748B" />
                <TextInput
                  className="flex-1 ml-2.5 text-slate-900 text-sm"
                  placeholder="e.g. CPC-MLB-042"
                  placeholderTextColor="#94A3B8"
                  autoCapitalize="none"
                  autoCorrect={false}
                  value={dealerId}
                  onChangeText={setDealerId}
                />
              </View>

              <Text className="text-[#0A1D37] font-semibold text-xs mb-1.5">
                Manager NIC Number
              </Text>
              <View className="flex-row items-center border border-slate-200 rounded-xl px-3.5 h-11 bg-slate-50">
                <IdCard size={17} color="#64748B" />
                <TextInput
                  className="flex-1 ml-2.5 text-slate-900 text-sm"
                  placeholder="e.g. 199512345678 or 951234567V"
                  placeholderTextColor="#94A3B8"
                  autoCapitalize="none"
                  autoCorrect={false}
                  value={managerNic}
                  onChangeText={setManagerNic}
                />
              </View>

              <StationLocationPicker
                cityQuery={stationCity}
                latitude={stationLat}
                longitude={stationLng}
                onSelectLocation={(lat, lng) => {
                  setStationLat(lat);
                  setStationLng(lng);
                }}
              />
            </View>
          ) : null}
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
