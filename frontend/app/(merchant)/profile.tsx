import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useUserStore } from '../../store/userStore';
import { router } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function MerchantProfile() {
  const user = useUserStore((state: any) => state.user);
  const clearUser = useUserStore((state: any) => state.clearUser);

  const handleLogout = () => {
    Alert.alert(
      'تسجيل الخروج',
      'هل أنت متأكد من تسجيل الخروج؟',
      [
        { text: 'إلغاء', style: 'cancel' },
        {
          text: 'تسجيل الخروج',
          style: 'destructive',
          onPress: async () => {
            await AsyncStorage.clear();
            clearUser();
            router.replace('/auth/welcome');
          },
        },
      ]
    );
  };

  return (
    <ScrollView style={styles.container}>
      {/* Profile Header */}
      <View style={styles.header}>
        <View style={styles.avatarContainer}>
          <Ionicons name="person" size={48} color="#3B82F6" />
        </View>
        <Text style={styles.name}>{user?.full_name}</Text>
        <Text style={styles.phone}>{user?.phone}</Text>
        <View style={styles.badge}>
          <Ionicons name="checkmark-circle" size={16} color="#10B981" />
          <Text style={styles.badgeText}>تاجر معتمد</Text>
        </View>
      </View>

      {/* Wallet Quick View */}
      <TouchableOpacity 
        style={styles.walletCard}
        onPress={() => router.push('/(tabs)/wallet')}
      >
        <View style={styles.walletLeft}>
          <Ionicons name="wallet" size={32} color="#3B82F6" />
          <View style={styles.walletInfo}>
            <Text style={styles.walletLabel}>رصيد المحفظة</Text>
            <Text style={styles.walletAmount}>{user?.wallet_balance?.toFixed(2) || '0.00'} OMR</Text>
          </View>
        </View>
        <Ionicons name="chevron-back" size={24} color="#9CA3AF" />
      </TouchableOpacity>

      {/* Menu Items */}
      <View style={styles.section}>
        <TouchableOpacity 
          style={styles.menuItem}
          onPress={() => router.push('/settings')}
        >
          <View style={styles.menuLeft}>
            <Ionicons name="settings" size={24} color="#3B82F6" />
            <Text style={styles.menuText}>الإعدادات</Text>
          </View>
          <Ionicons name="chevron-back" size={20} color="#9CA3AF" />
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.menuItem}
          onPress={() => router.push('/my-addresses')}
        >
          <View style={styles.menuLeft}>
            <Ionicons name="location" size={24} color="#10B981" />
            <Text style={styles.menuText}>عناويني</Text>
          </View>
          <Ionicons name="chevron-back" size={20} color="#9CA3AF" />
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.menuItem}
          onPress={() => router.push('/help')}
        >
          <View style={styles.menuLeft}>
            <Ionicons name="help-circle" size={24} color="#F59E0B" />
            <Text style={styles.menuText}>المساعدة والدعم</Text>
          </View>
          <Ionicons name="chevron-back" size={20} color="#9CA3AF" />
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.menuItem}
          onPress={handleLogout}
        >
          <View style={styles.menuLeft}>
            <Ionicons name="log-out" size={24} color="#EF4444" />
            <Text style={[styles.menuText, { color: '#EF4444' }]}>تسجيل الخروج</Text>
          </View>
          <Ionicons name="chevron-back" size={20} color="#9CA3AF" />
        </TouchableOpacity>
      </View>

      <View style={styles.footer}>
        <Text style={styles.footerText}>سلة التجار v1.0</Text>
        <Text style={styles.footerText}>الدعم الفني: 48994848</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  header: {
    backgroundColor: '#fff',
    padding: 24,
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  avatarContainer: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: '#EFF6FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  name: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 4,
  },
  phone: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 8,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#D1FAE5',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#10B981',
  },
  walletCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#EFF6FF',
    padding: 16,
    margin: 16,
    borderRadius: 12,
    elevation: 2,
    shadowColor: '#3B82F6',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  walletLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  walletInfo: {},
  walletLabel: {
    fontSize: 12,
    color: '#6B7280',
  },
  walletAmount: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#3B82F6',
    marginTop: 4,
  },
  section: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    borderRadius: 12,
    overflow: 'hidden',
  },
  menuItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  menuLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  menuText: {
    fontSize: 16,
    color: '#111827',
  },
  footer: {
    alignItems: 'center',
    padding: 24,
    gap: 4,
  },
  footerText: {
    fontSize: 12,
    color: '#9CA3AF',
  },
});