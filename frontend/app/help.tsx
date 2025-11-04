import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Linking,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

export default function Help() {
  const router = useRouter();

  const handleContactUs = (method: string) => {
    switch (method) {
      case 'phone':
        Linking.openURL('tel:48994848');
        break;
      case 'whatsapp':
        Linking.openURL('https://wa.me/48994848');
        break;
      case 'email':
        Linking.openURL('mailto:support@pm-marketplace.com');
        break;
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
        <Text style={styles.title}>المساعدة والدعم</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView style={styles.content}>
        <View style={styles.welcomeCard}>
          <Ionicons name="headset" size={48} color="#8B5CF6" />
          <Text style={styles.welcomeTitle}>كيف يمكننا مساعدتك؟</Text>
          <Text style={styles.welcomeSubtitle}>
            نحن هنا لمساعدتك على مدار الساعة
          </Text>
        </View>

        {/* Contact Methods */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>تواصل معنا</Text>

          <TouchableOpacity
            style={styles.contactItem}
            onPress={() => handleContactUs('phone')}
          >
            <View style={styles.contactIcon}>
              <Ionicons name="call" size={24} color="#10B981" />
            </View>
            <View style={styles.contactInfo}>
              <Text style={styles.contactLabel}>اتصل بنا</Text>
              <Text style={styles.contactValue}>48994848</Text>
            </View>
            <Ionicons name="chevron-back" size={20} color="#6B7280" />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.contactItem}
            onPress={() => handleContactUs('whatsapp')}
          >
            <View style={styles.contactIcon}>
              <Ionicons name="logo-whatsapp" size={24} color="#25D366" />
            </View>
            <View style={styles.contactInfo}>
              <Text style={styles.contactLabel}>واتساب</Text>
              <Text style={styles.contactValue}>48994848</Text>
            </View>
            <Ionicons name="chevron-back" size={20} color="#6B7280" />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.contactItem}
            onPress={() => handleContactUs('email')}
          >
            <View style={styles.contactIcon}>
              <Ionicons name="mail" size={24} color="#3B82F6" />
            </View>
            <View style={styles.contactInfo}>
              <Text style={styles.contactLabel}>البريد الإلكتروني</Text>
              <Text style={styles.contactValue}>support@pm-marketplace.com</Text>
            </View>
            <Ionicons name="chevron-back" size={20} color="#6B7280" />
          </TouchableOpacity>
        </View>

        {/* FAQ */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>الأسئلة الشائعة</Text>

          <View style={styles.faqItem}>
            <Text style={styles.faqQuestion}>كيف أقوم بإيداع الأموال؟</Text>
            <Text style={styles.faqAnswer}>
              اذهب إلى المحفظة، اضغط على "إيداع"، اختر البنك، وحول المبلغ على رقم 48994848. سنراجع ونضيف المبلغ لمحفظتك.
            </Text>
          </View>

          <View style={styles.faqItem}>
            <Text style={styles.faqQuestion}>كيف أسحب أموالي؟</Text>
            <Text style={styles.faqAnswer}>
              من المحفظة، اضغط "سحب"، أدخل المبلغ ورقمك، والتقط صورة حالية. سنحول المبلغ خلال يوم واحد.
            </Text>
          </View>

          <View style={styles.faqItem}>
            <Text style={styles.faqQuestion}>ما هي نسبة العمولة؟</Text>
            <Text style={styles.faqAnswer}>
              نخصم 3% فقط من كل عملية بيع. هذا يشمل جميع خدمات المنصة.
            </Text>
          </View>

          <View style={styles.faqItem}>
            <Text style={styles.faqQuestion}>كيف أصبح تاجر؟</Text>
            <Text style={styles.faqAnswer}>
              عند التسجيل، اختر "تاجر" وأرفق صورة بطاقة الهوية وصورة شخصية وإيميلك.
            </Text>
          </View>

          <View style={styles.faqItem}>
            <Text style={styles.faqQuestion}>ماذا يحدث إذا لم أذكر معلومات الجهاز المستخدم؟</Text>
            <Text style={styles.faqAnswer}>
              سيتم حظرك تلقائياً لمدة 12 شهراً. يجب ذكر جميع المعلومات للأجهزة المستخدمة.
            </Text>
          </View>
        </View>

        {/* Operating Hours */}
        <View style={styles.hoursCard}>
          <Ionicons name="time" size={32} color="#F59E0B" />
          <Text style={styles.hoursTitle}>ساعات العمل</Text>
          <Text style={styles.hoursText}>نحن متاحون 24/7</Text>
          <Text style={styles.hoursSubtext}>لخدمتكم في أي وقت</Text>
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
  welcomeCard: {
    alignItems: 'center',
    padding: 32,
    margin: 20,
    backgroundColor: '#1F2937',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#374151',
  },
  welcomeTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    marginTop: 16,
  },
  welcomeSubtitle: {
    fontSize: 14,
    color: '#9CA3AF',
    marginTop: 8,
  },
  section: {
    padding: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 16,
  },
  contactItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1F2937',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#374151',
  },
  contactIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#374151',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  contactInfo: {
    flex: 1,
  },
  contactLabel: {
    fontSize: 14,
    color: '#9CA3AF',
    marginBottom: 4,
  },
  contactValue: {
    fontSize: 16,
    color: '#fff',
    fontWeight: '600',
  },
  faqItem: {
    backgroundColor: '#1F2937',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#374151',
  },
  faqQuestion: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 8,
  },
  faqAnswer: {
    fontSize: 14,
    color: '#D1D5DB',
    lineHeight: 20,
  },
  hoursCard: {
    alignItems: 'center',
    padding: 32,
    margin: 20,
    marginBottom: 40,
    backgroundColor: '#F59E0B' + '20',
    borderRadius: 20,
    borderWidth: 2,
    borderColor: '#F59E0B',
  },
  hoursTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
    marginTop: 12,
  },
  hoursText: {
    fontSize: 18,
    color: '#FCD34D',
    fontWeight: 'bold',
    marginTop: 8,
  },
  hoursSubtext: {
    fontSize: 14,
    color: '#9CA3AF',
    marginTop: 4,
  },
});
