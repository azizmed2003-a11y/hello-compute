import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Switch,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

export default function Privacy() {
  const router = useRouter();
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false);
  const [biometricEnabled, setBiometricEnabled] = useState(false);
  const [shareDataEnabled, setShareDataEnabled] = useState(true);

  const handleDeleteAccount = () => {
    Alert.alert(
      'حذف الحساب',
      'هل أنت متأكد من حذف حسابك؟ هذا الإجراء لا يمكن التراجع عنه.',
      [
        { text: 'إلغاء', style: 'cancel' },
        {
          text: 'حذف',
          style: 'destructive',
          onPress: () => Alert.alert('تم الإرسال', 'تم إرسال طلب حذف الحساب'),
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Ionicons name="arrow-forward" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.title}>الخصوصية والأمان</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView style={styles.content}>
        {/* Security Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>الأمان</Text>

          <View style={styles.settingItem}>
            <View style={styles.settingInfo}>
              <Ionicons name="shield-checkmark" size={24} color="#10B981" />
              <View style={styles.settingText}>
                <Text style={styles.settingLabel}>التحقق بخطوتين</Text>
                <Text style={styles.settingDescription}>
                  حماية إضافية لحسابك
                </Text>
              </View>
            </View>
            <Switch
              value={twoFactorEnabled}
              onValueChange={setTwoFactorEnabled}
              trackColor={{ false: '#374151', true: '#8B5CF6' }}
              thumbColor={twoFactorEnabled ? '#fff' : '#9CA3AF'}
            />
          </View>

          <View style={styles.settingItem}>
            <View style={styles.settingInfo}>
              <Ionicons name="finger-print" size={24} color="#8B5CF6" />
              <View style={styles.settingText}>
                <Text style={styles.settingLabel}>البصمة / Face ID</Text>
                <Text style={styles.settingDescription}>
                  تسجيل الدخول بالبصمة
                </Text>
              </View>
            </View>
            <Switch
              value={biometricEnabled}
              onValueChange={setBiometricEnabled}
              trackColor={{ false: '#374151', true: '#8B5CF6' }}
              thumbColor={biometricEnabled ? '#fff' : '#9CA3AF'}
            />
          </View>

          <TouchableOpacity style={styles.settingItem}>
            <View style={styles.settingInfo}>
              <Ionicons name="key" size={24} color="#F59E0B" />
              <View style={styles.settingText}>
                <Text style={styles.settingLabel}>تغيير كلمة المرور</Text>
                <Text style={styles.settingDescription}>
                  آخر تغيير منذ 3 أشهر
                </Text>
              </View>
            </View>
            <Ionicons name="chevron-back" size={20} color="#6B7280" />
          </TouchableOpacity>
        </View>

        {/* Privacy Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>الخصوصية</Text>

          <View style={styles.settingItem}>
            <View style={styles.settingInfo}>
              <Ionicons name="analytics" size={24} color="#3B82F6" />
              <View style={styles.settingText}>
                <Text style={styles.settingLabel}>مشاركة البيانات</Text>
                <Text style={styles.settingDescription}>
                  لتحسين تجربة الاستخدام
                </Text>
              </View>
            </View>
            <Switch
              value={shareDataEnabled}
              onValueChange={setShareDataEnabled}
              trackColor={{ false: '#374151', true: '#8B5CF6' }}
              thumbColor={shareDataEnabled ? '#fff' : '#9CA3AF'}
            />
          </View>

          <TouchableOpacity style={styles.settingItem}>
            <View style={styles.settingInfo}>
              <Ionicons name="document-text" size={24} color="#9CA3AF" />
              <View style={styles.settingText}>
                <Text style={styles.settingLabel}>سياسة الخصوصية</Text>
                <Text style={styles.settingDescription}>
                  اقرأ سياسة الخصوصية الكاملة
                </Text>
              </View>
            </View>
            <Ionicons name="chevron-back" size={20} color="#6B7280" />
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.settingItem}
            onPress={() => router.push('/terms' as any)}
          >
            <View style={styles.settingInfo}>
              <Ionicons name="newspaper" size={24} color="#9CA3AF" />
              <View style={styles.settingText}>
                <Text style={styles.settingLabel}>شروط الاستخدام</Text>
                <Text style={styles.settingDescription}>
                  عقد استخدام المنصة والأحكام
                </Text>
              </View>
            </View>
            <Ionicons name="chevron-back" size={20} color="#6B7280" />
          </TouchableOpacity>
        </View>

        {/* Danger Zone */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, styles.dangerTitle]}>منطقة الخطر</Text>

          <TouchableOpacity
            style={styles.dangerButton}
            onPress={handleDeleteAccount}
          >
            <Ionicons name="trash" size={24} color="#EF4444" />
            <View style={styles.settingText}>
              <Text style={styles.dangerLabel}>حذف الحساب</Text>
              <Text style={styles.dangerDescription}>
                حذف دائم لجميع بياناتك
              </Text>
            </View>
          </TouchableOpacity>
        </View>

        <View style={styles.infoBox}>
          <Ionicons name="shield" size={32} color="#10B981" />
          <View style={styles.infoContent}>
            <Text style={styles.infoTitle}>حسابك محمي</Text>
            <Text style={styles.infoText}>
              نحن نستخدم أحدث تقنيات التشفير لحماية بياناتك
            </Text>
          </View>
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
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#1F2937',
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#1F2937',
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
  },
  content: {
    flex: 1,
  },
  section: {
    padding: 20,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#9CA3AF',
    textTransform: 'uppercase',
    marginBottom: 16,
    letterSpacing: 1,
  },
  dangerTitle: {
    color: '#EF4444',
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#1F2937',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#374151',
  },
  settingInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 12,
  },
  settingText: {
    flex: 1,
  },
  settingLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 4,
  },
  settingDescription: {
    fontSize: 13,
    color: '#9CA3AF',
  },
  dangerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EF4444' + '20',
    padding: 16,
    borderRadius: 12,
    gap: 12,
    borderWidth: 1,
    borderColor: '#EF4444',
  },
  dangerLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#EF4444',
    marginBottom: 4,
  },
  dangerDescription: {
    fontSize: 13,
    color: '#FCA5A5',
  },
  infoBox: {
    flexDirection: 'row',
    gap: 16,
    backgroundColor: '#10B981' + '20',
    padding: 20,
    marginHorizontal: 20,
    marginBottom: 40,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#10B981',
  },
  infoContent: {
    flex: 1,
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#10B981',
    marginBottom: 4,
  },
  infoText: {
    fontSize: 14,
    color: '#6EE7B7',
    lineHeight: 20,
  },
});
