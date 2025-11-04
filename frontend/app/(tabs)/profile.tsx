import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useUserStore } from '../../store/userStore';
import { useRouter } from 'expo-router';

export default function Profile() {
  const router = useRouter();
  const user = useUserStore((state) => state.user);
  const logout = useUserStore((state) => state.logout);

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
            await logout();
            router.replace('/auth/welcome');
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView>
        {/* Profile Header */}
        <View style={styles.header}>
          <View style={styles.avatarContainer}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>
                {user?.full_name?.charAt(0) || 'U'}
              </Text>
            </View>
            {user?.user_type === 'merchant' && (
              <View style={styles.merchantBadge}>
                <Ionicons name="storefront" size={16} color="#fff" />
              </View>
            )}
          </View>
          <Text style={styles.userName}>{user?.full_name || 'مستخدم'}</Text>
          <Text style={styles.userPhone}>{user?.phone}</Text>
          <View style={styles.userTypeBadge}>
            <Text style={styles.userTypeText}>
              {user?.user_type === 'merchant' ? 'تاجر' : 'عميل'}
            </Text>
          </View>
        </View>

        {/* Admin Access - Special Section */}
        <View style={styles.adminSection}>
          <TouchableOpacity
            style={styles.adminAccessButton}
            onPress={() => router.push('/(admin)/dashboard' as any)}
          >
            <View style={styles.adminAccessContent}>
              <Ionicons name="shield-checkmark" size={32} color="#F59E0B" />
              <View style={styles.adminAccessText}>
                <Text style={styles.adminAccessTitle}>لوحة الإدارة</Text>
                <Text style={styles.adminAccessSubtitle}>الوصول إلى لوحة التحكم</Text>
              </View>
            </View>
            <Ionicons name="chevron-back" size={24} color="#F59E0B" />
          </TouchableOpacity>
        </View>

        {/* Menu Items */}
        <View style={styles.menuSection}>
          {user?.user_type === 'merchant' && (
            <TouchableOpacity
              style={styles.menuItem}
              onPress={() => router.push('/my-products' as any)}
            >
              <View style={styles.menuItemLeft}>
                <Ionicons name="cube" size={24} color="#8B5CF6" />
                <Text style={styles.menuItemText}>منتجاتي</Text>
              </View>
              <Ionicons name="chevron-back" size={20} color="#6B7280" />
            </TouchableOpacity>
          )}

          <TouchableOpacity
            style={styles.menuItem}
            onPress={() => router.push('/my-addresses' as any)}
          >
            <View style={styles.menuItemLeft}>
              <Ionicons name="location" size={24} color="#10B981" />
              <Text style={styles.menuItemText}>عناويني</Text>
            </View>
            <Ionicons name="chevron-back" size={20} color="#6B7280" />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.menuItem}
            onPress={() => router.push('/subscription' as any)}
          >
            <View style={styles.menuItemLeft}>
              <Ionicons name="star" size={24} color="#F59E0B" />
              <Text style={styles.menuItemText}>الاشتراك المميز</Text>
            </View>
            <Ionicons name="chevron-back" size={20} color="#6B7280" />
          </TouchableOpacity>

          <TouchableOpacity style={styles.menuItem}>
            <View style={styles.menuItemLeft}>
              <Ionicons name="help-circle" size={24} color="#3B82F6" />
              <Text style={styles.menuItemText}>المساعدة والدعم</Text>
            </View>
            <Ionicons name="chevron-back" size={20} color="#6B7280" />
          </TouchableOpacity>

          <TouchableOpacity style={styles.menuItem}>
            <View style={styles.menuItemLeft}>
              <Ionicons name="settings" size={24} color="#6B7280" />
              <Text style={styles.menuItemText}>الإعدادات</Text>
            </View>
            <Ionicons name="chevron-back" size={20} color="#6B7280" />
          </TouchableOpacity>
        </View>

        {/* Account Actions */}
        <View style={styles.accountActions}>
          <TouchableOpacity 
            style={styles.switchAccountButton} 
            onPress={() => {
              logout();
              router.replace('/auth/login');
            }}
          >
            <Ionicons name="swap-horizontal" size={24} color="#8B5CF6" />
            <Text style={styles.switchAccountText}>التبديل بين حسابي</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.createAccountButton}
            onPress={() => {
              router.push('/auth/register');
            }}
          >
            <Ionicons name="person-add" size={24} color="#10B981" />
            <Text style={styles.createAccountText}>إنشاء حساب جديد</Text>
          </TouchableOpacity>
        </View>

        {/* App Info */}
        <View style={styles.appInfo}>
          <Text style={styles.appInfoText}>PM - سوقك الإلكتروني المميز</Text>
          <Text style={styles.appVersion}>الإصدار 1.0.0</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0a0a0a',
  },
  header: {
    alignItems: 'center',
    paddingVertical: 32,
    paddingHorizontal: 20,
  },
  avatarContainer: {
    position: 'relative',
    marginBottom: 16,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#8B5CF6',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 4,
    borderColor: '#1F2937',
  },
  avatarText: {
    fontSize: 40,
    fontWeight: 'bold',
    color: '#fff',
  },
  merchantBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#10B981',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#0a0a0a',
  },
  userName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 4,
  },
  userPhone: {
    fontSize: 16,
    color: '#9CA3AF',
    marginBottom: 12,
  },
  userTypeBadge: {
    backgroundColor: '#374151',
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 16,
  },
  userTypeText: {
    color: '#D1D5DB',
    fontSize: 14,
    fontWeight: '600',
  },
  adminSection: {
    paddingHorizontal: 20,
    marginBottom: 24,
    marginTop: 8,
  },
  adminAccessButton: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#F59E0B' + '15',
    padding: 20,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: '#F59E0B',
  },
  adminAccessContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    flex: 1,
  },
  adminAccessText: {
    flex: 1,
  },
  adminAccessTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#F59E0B',
    marginBottom: 4,
  },
  adminAccessSubtitle: {
    fontSize: 13,
    color: '#FCD34D',
  },
  menuSection: {
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  menuItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#1F2937',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#374151',
  },
  menuItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  menuItemText: {
    fontSize: 16,
    color: '#fff',
    fontWeight: '600',
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    backgroundColor: '#EF4444',
    marginHorizontal: 20,
    padding: 18,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#DC2626',
    shadowColor: '#EF4444',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  logoutText: {
    fontSize: 18,
    color: '#fff',
    fontWeight: 'bold',
  },
  appInfo: {
    alignItems: 'center',
    paddingVertical: 32,
  },
  appInfoText: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 4,
  },
  appVersion: {
    fontSize: 12,
    color: '#4B5563',
  },
});
