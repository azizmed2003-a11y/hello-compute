import React from 'react';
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

export default function Settings() {
  const router = useRouter();
  const [notificationsEnabled, setNotificationsEnabled] = React.useState(true);
  const [darkMode, setDarkMode] = React.useState(true);

  const handleDarkModeToggle = (value: boolean) => {
    if (!value) {
      Alert.alert(
        'الوضع الليلي',
        'التطبيق مصمم بالكامل بالوضع الليلي لراحة عينيك. الوضع النهاري غير متاح حالياً.',
        [{ text: 'حسناً' }]
      );
    } else {
      setDarkMode(value);
    }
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
        <Text style={styles.title}>الإعدادات</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView style={styles.content}>
        {/* Notifications Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>الإشعارات</Text>
          
          <View style={styles.settingItem}>
            <View style={styles.settingInfo}>
              <Ionicons name="notifications" size={24} color="#8B5CF6" />
              <View style={styles.settingText}>
                <Text style={styles.settingLabel}>تفعيل الإشعارات</Text>
                <Text style={styles.settingDescription}>استلام إشعارات الطلبات والرسائل</Text>
              </View>
            </View>
            <Switch
              value={notificationsEnabled}
              onValueChange={setNotificationsEnabled}
              trackColor={{ false: '#374151', true: '#8B5CF6' }}
              thumbColor={notificationsEnabled ? '#fff' : '#9CA3AF'}
            />
          </View>
        </View>

        {/* Appearance Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>المظهر</Text>
          
          <View style={styles.settingItem}>
            <View style={styles.settingInfo}>
              <Ionicons name="moon" size={24} color="#F59E0B" />
              <View style={styles.settingText}>
                <Text style={styles.settingLabel}>الوضع الليلي</Text>
                <Text style={styles.settingDescription}>مظهر داكن للعينين</Text>
              </View>
            </View>
            <Switch
              value={darkMode}
              onValueChange={handleDarkModeToggle}
              trackColor={{ false: '#374151', true: '#8B5CF6' }}
              thumbColor={darkMode ? '#fff' : '#9CA3AF'}
            />
          </View>
        </View>

        {/* Account Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>الحساب</Text>
          
          <TouchableOpacity 
            style={styles.settingItem}
            onPress={() => router.push('/edit-profile' as any)}
          >
            <View style={styles.settingInfo}>
              <Ionicons name="person-circle" size={24} color="#3B82F6" />
              <View style={styles.settingText}>
                <Text style={styles.settingLabel}>تعديل الملف الشخصي</Text>
                <Text style={styles.settingDescription}>تحديث معلوماتك الشخصية</Text>
              </View>
            </View>
            <Ionicons name="chevron-back" size={20} color="#6B7280" />
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.settingItem}
            onPress={() => router.push('/privacy' as any)}
          >
            <View style={styles.settingInfo}>
              <Ionicons name="lock-closed" size={24} color="#10B981" />
              <View style={styles.settingText}>
                <Text style={styles.settingLabel}>الخصوصية والأمان</Text>
                <Text style={styles.settingDescription}>إدارة بياناتك وخصوصيتك</Text>
              </View>
            </View>
            <Ionicons name="chevron-back" size={20} color="#6B7280" />
          </TouchableOpacity>
        </View>

        {/* App Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>التطبيق</Text>
          
          <TouchableOpacity 
            style={styles.settingItem}
            onPress={() => router.push('/language' as any)}
          >
            <View style={styles.settingInfo}>
              <Ionicons name="language" size={24} color="#EF4444" />
              <View style={styles.settingText}>
                <Text style={styles.settingLabel}>اللغة</Text>
                <Text style={styles.settingDescription}>العربية</Text>
              </View>
            </View>
            <Ionicons name="chevron-back" size={20} color="#6B7280" />
          </TouchableOpacity>

          <TouchableOpacity style={styles.settingItem}>
            <View style={styles.settingInfo}>
              <Ionicons name="information-circle" size={24} color="#9CA3AF" />
              <View style={styles.settingText}>
                <Text style={styles.settingLabel}>عن التطبيق</Text>
                <Text style={styles.settingDescription}>الإصدار 1.0.0</Text>
              </View>
            </View>
            <Ionicons name="chevron-back" size={20} color="#6B7280" />
          </TouchableOpacity>

          <TouchableOpacity style={styles.settingItem}>
            <View style={styles.settingInfo}>
              <Ionicons name="help-circle" size={24} color="#F59E0B" />
              <View style={styles.settingText}>
                <Text style={styles.settingLabel}>المساعدة والدعم</Text>
                <Text style={styles.settingDescription}>اتصل بنا للمساعدة</Text>
              </View>
            </View>
            <Ionicons name="chevron-back" size={20} color="#6B7280" />
          </TouchableOpacity>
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
    marginTop: 24,
    paddingHorizontal: 20,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#9CA3AF',
    textTransform: 'uppercase',
    marginBottom: 12,
    letterSpacing: 1,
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
});
