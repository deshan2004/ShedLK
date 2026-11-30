import React from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { router, Slot, usePathname } from 'expo-router';
import {
  BarChart3,
  ClipboardList,
  Flag,
  Fuel,
  LayoutDashboard,
  LogOut,
  Settings,
  UserCheck,
  Users,
} from 'lucide-react-native';
import { ShedLogo } from '@/src/components/ShedLogo';
import { useAuth } from '@/src/context/AuthContext';

const NAV_ITEMS = [
  { label: 'Overview', href: '/(admin)', icon: LayoutDashboard },
  { label: 'Stations', href: '/(admin)/stations', icon: Fuel },
  { label: 'Shed Managers', href: '/(admin)/managers', icon: UserCheck },
  { label: 'Reports Moderation', href: '/(admin)/reports', icon: Flag },
  { label: 'Users', href: '/(admin)/users', icon: Users },
  { label: 'Analytics', href: '/(admin)/analytics', icon: BarChart3 },
  { label: 'Audit Log', href: '/(admin)/audit-log', icon: ClipboardList },
  { label: 'Settings', href: '/(admin)/settings', icon: Settings },
] as const;

export default function AdminLayout() {
  const pathname = usePathname();
  const { width } = useWindowDimensions();
  const { user, signOut } = useAuth();
  const isWide = width >= 900;

  if (pathname.includes('/login')) {
    return <Slot />;
  }

  return (
    <View
      style={[
        styles.root,
        { flexDirection: isWide ? 'row' : 'column' },
      ]}
    >
      {/* Sidebar (Wide) or Top Nav (Mobile/Narrow) */}
      <View
        style={[
          styles.sidebar,
          isWide ? styles.sidebarWide : styles.sidebarNarrow,
        ]}
      >
        <View>
          <View style={styles.logoRow}>
            <ShedLogo size="sm" subtitle="Admin Portal" />
            {!isWide && user ? (
              <Pressable onPress={signOut} hitSlop={8}>
                <LogOut size={18} color="#CBD5E1" />
              </Pressable>
            ) : null}
          </View>

          <ScrollView
            horizontal={!isWide}
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={
              isWide ? styles.navListWide : styles.navListNarrow
            }
          >
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isOverview = item.href === '/(admin)';
              const active = isOverview
                ? pathname === '/(admin)' || pathname === '/admin'
                : pathname.includes(item.href.replace('/(admin)', ''));

              return (
                <Pressable
                  key={item.href}
                  onPress={() => router.replace(item.href as never)}
                  style={[
                    styles.navItem,
                    active ? styles.navItemActive : styles.navItemIdle,
                  ]}
                >
                  <Icon
                    size={17}
                    color={active ? '#0A1D37' : '#CBD5E1'}
                    strokeWidth={2.2}
                  />
                  <Text
                    style={[
                      styles.navLabel,
                      { color: active ? '#0A1D37' : '#E2E8F0' },
                    ]}
                  >
                    {item.label}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>

        {isWide ? (
          <View style={styles.footer}>
            <Text style={styles.footerEmail} numberOfLines={1}>
              {user?.email ?? 'Admin User'}
            </Text>
            <Text style={styles.footerRole}>Super Admin</Text>
            <Pressable
              onPress={() => router.replace('/(tabs)')}
              style={styles.backBtn}
            >
              <Text style={styles.backBtnText}>Back to App</Text>
            </Pressable>
          </View>
        ) : null}
      </View>

      {/* Main Content Area */}
      <View style={styles.content}>
        <Slot />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    minHeight: '100%',
    backgroundColor: '#F8FAFC',
  },
  sidebar: {
    backgroundColor: '#0A1D37',
  },
  sidebarWide: {
    width: 256,
    paddingVertical: 24,
    paddingHorizontal: 16,
    justifyContent: 'space-between',
  },
  sidebarNarrow: {
    paddingTop: 48,
    paddingBottom: 12,
    paddingHorizontal: 16,
  },
  logoRow: {
    marginBottom: 24,
    paddingHorizontal: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  navListWide: {
    gap: 6,
  },
  navListNarrow: {
    gap: 8,
    paddingBottom: 4,
  },
  navItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
  },
  navItemActive: {
    backgroundColor: '#F59E0B',
  },
  navItemIdle: {
    backgroundColor: 'transparent',
  },
  navLabel: {
    fontSize: 13,
    fontWeight: '700',
  },
  footer: {
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: 'rgba(148, 163, 184, 0.25)',
    paddingHorizontal: 8,
  },
  footerEmail: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  footerRole: {
    color: '#94A3B8',
    fontSize: 10,
    marginBottom: 12,
  },
  backBtn: {
    backgroundColor: '#132B4C',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  backBtnText: {
    color: '#E2E8F0',
    fontSize: 12,
    fontWeight: '600',
  },
  content: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
});
