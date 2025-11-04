import React, { useState } from 'react';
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
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';

const LANGUAGES = [
  { code: 'ar', name: 'العربية', nativeName: 'العربية', flag: '🇸🇦' },
  { code: 'en', name: 'English', nativeName: 'English', flag: '🇬🇧' },
  { code: 'fr', name: 'Français', nativeName: 'Français', flag: '🇫🇷' },
];

export default function Language() {
  const router = useRouter();
  const [selectedLanguage, setSelectedLanguage] = useState('ar');
  const [loading, setLoading] = useState(false);

  const handleSelectLanguage = async (code: string) => {
    setLoading(true);
    try {
      await AsyncStorage.setItem('app_language', code);
      setSelectedLanguage(code);
      
      Alert.alert(
        'تم التغيير',
        'تم تغيير اللغة بنجاح. سيتم تطبيق التغيير عند إعادة تشغيل التطبيق.',
        [
          {
            text: 'حسناً',
            onPress: () => router.back(),
          },
        ]
      );
    } catch (error) {
      Alert.alert('خطأ', 'فشل تغيير اللغة');
    } finally {
      setLoading(false);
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
        <Text style={styles.title}>اختيار اللغة</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView style={styles.content}>
        <View style={styles.infoBox}>
          <Ionicons name="information-circle" size={24} color="#3B82F6" />
          <Text style={styles.infoText}>
            اختر اللغة المفضلة لديك. سيتم تطبيق التغيير في المرة القادمة التي تفتح فيها التطبيق.
          </Text>
        </View>

        <View style={styles.languagesList}>
          {LANGUAGES.map((language) => (
            <TouchableOpacity
              key={language.code}
              style={[
                styles.languageItem,
                selectedLanguage === language.code && styles.languageItemSelected,
              ]}
              onPress={() => handleSelectLanguage(language.code)}
              disabled={loading}
            >
              <View style={styles.languageInfo}>
                <Text style={styles.flag}>{language.flag}</Text>
                <View style={styles.languageText}>
                  <Text style={styles.languageName}>{language.name}</Text>
                  <Text style={styles.languageNative}>{language.nativeName}</Text>
                </View>
              </View>
              {selectedLanguage === language.code && (
                <Ionicons name="checkmark-circle" size={28} color="#10B981" />
              )}
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.comingSoonBox}>
          <Ionicons name="construct" size={32} color="#F59E0B" />
          <View style={styles.comingSoonContent}>
            <Text style={styles.comingSoonTitle}>قريباً</Text>
            <Text style={styles.comingSoonText}>
              نعمل حالياً على ترجمة التطبيق بالكامل إلى الإنجليزية والفرنسية. 
              الترجمة الكاملة ستكون متاحة قريباً!
            </Text>
          </View>
        </View>

        <View style={styles.currentLanguageCard}>
          <Text style={styles.currentLanguageLabel}>اللغة الحالية:</Text>
          <View style={styles.currentLanguage}>
            <Text style={styles.currentFlag}>
              {LANGUAGES.find(l => l.code === selectedLanguage)?.flag}
            </Text>
            <Text style={styles.currentLanguageName}>
              {LANGUAGES.find(l => l.code === selectedLanguage)?.name}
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
  infoBox: {
    flexDirection: 'row',
    gap: 12,
    backgroundColor: '#3B82F6' + '20',
    padding: 16,
    marginHorizontal: 20,
    marginTop: 20,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#3B82F6',
  },
  infoText: {
    flex: 1,
    fontSize: 14,
    color: '#93C5FD',
    lineHeight: 20,
  },
  languagesList: {
    padding: 20,
    gap: 12,
  },
  languageItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#1F2937',
    padding: 20,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#374151',
  },
  languageItemSelected: {
    borderColor: '#10B981',
    backgroundColor: '#10B981' + '20',
  },
  languageInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    flex: 1,
  },
  flag: {
    fontSize: 40,
  },
  languageText: {
    flex: 1,
  },
  languageName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 4,
  },
  languageNative: {
    fontSize: 14,
    color: '#9CA3AF',
  },
  comingSoonBox: {
    flexDirection: 'row',
    gap: 16,
    backgroundColor: '#F59E0B' + '20',
    padding: 20,
    marginHorizontal: 20,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#F59E0B',
    marginBottom: 20,
  },
  comingSoonContent: {
    flex: 1,
  },
  comingSoonTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#F59E0B',
    marginBottom: 8,
  },
  comingSoonText: {
    fontSize: 14,
    color: '#FCD34D',
    lineHeight: 20,
  },
  currentLanguageCard: {
    backgroundColor: '#1F2937',
    padding: 20,
    marginHorizontal: 20,
    marginBottom: 40,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#374151',
  },
  currentLanguageLabel: {
    fontSize: 14,
    color: '#9CA3AF',
    marginBottom: 12,
  },
  currentLanguage: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  currentFlag: {
    fontSize: 32,
  },
  currentLanguageName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
  },
});
