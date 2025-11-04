import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useUserStore } from '../store/userStore';
import { createSubscription, getUserSubscription } from '../api/client';
import { format } from 'date-fns';

export default function Subscription() {
  const router = useRouter();
  const user = useUserStore((state) => state.user);
  const [subscription, setSubscription] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user?.id) {
      fetchSubscription();
    }
  }, [user?.id]);

  const fetchSubscription = async () => {
    try {
      const data = await getUserSubscription(user!.id);
      if (data.has_subscription) {
        setSubscription(data.subscription);
      }
    } catch (error) {
      console.error('Error:', error);
    }
  };

  const handleSubscribe = async () => {
    if (user!.wallet_balance < 500) {
      Alert.alert('رصيد غير كافٍ', 'رصيدك الحالي غير كافٍ. الرجاء إيداع 500 أوقية على الأقل');
      return;
    }

    Alert.alert(
      'تأكيد الاشتراك',
      'سيتم خصم 500 أوقية من محفظتك للاشتراك الشهري المميز',
      [
        { text: 'إلغاء', style: 'cancel' },
        {
          text: 'اشترك',
          onPress: async () => {
            setLoading(true);
            try {
              const response = await createSubscription(user!.id);
              Alert.alert('نجح', response.message);
              fetchSubscription();
            } catch (error: any) {
              Alert.alert('خطأ', error.response?.data?.detail || 'فشل الاشتراك');
            } finally {
              setLoading(false);
            }
          },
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
        <Text style={styles.title}>الاشتراك المميز</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView style={styles.content}>
        <View style={styles.premiumCard}>
          <View style={styles.premiumHeader}>
            <Ionicons name="star" size={48} color="#FCD34D" />
            <Text style={styles.premiumTitle}>اشتراك PM المميز</Text>
            <Text style={styles.premiumPrice}>500 أوقية / شهر</Text>
          </View>

          {subscription ? (
            <View style={styles.activeSubscription}>
              <View style={styles.activeBadge}>
                <Ionicons name="checkmark-circle" size={24} color="#10B981" />
                <Text style={styles.activeText}>اشتراكك نشط</Text>
              </View>
              <Text style={styles.expiryText}>
                ينتهي في: {format(new Date(subscription.end_date), 'dd/MM/yyyy')}
              </Text>
            </View>
          ) : (
            <TouchableOpacity
              style={[styles.subscribeButton, loading && styles.subscribeButtonDisabled]}
              onPress={handleSubscribe}
              disabled={loading}
            >
              <Ionicons name="star" size={24} color="#fff" />
              <Text style={styles.subscribeButtonText}>
                {loading ? 'جاري الاشتراك...' : 'اشترك الآن'}
              </Text>
            </TouchableOpacity>
          )}
        </View>

        <View style={styles.featuresSection}>
          <Text style={styles.sectionTitle}>مميزات الاشتراك:</Text>
          
          <View style={styles.featureItem}>
            <Ionicons name="checkmark-circle" size={24} color="#10B981" />
            <Text style={styles.featureText}>خصومات حصرية على جميع المنتجات</Text>
          </View>

          <View style={styles.featureItem}>
            <Ionicons name="checkmark-circle" size={24} color="#10B981" />
            <Text style={styles.featureText}>أولوية في عرض منتجاتك (للتجار)</Text>
          </View>

          <View style={styles.featureItem}>
            <Ionicons name="checkmark-circle" size={24} color="#10B981" />
            <Text style={styles.featureText}>دعم فني مميز على مدار الساعة</Text>
          </View>

          <View style={styles.featureItem}>
            <Ionicons name="checkmark-circle" size={24} color="#10B981" />
            <Text style={styles.featureText}>إشعارات فورية بالعروض الخاصة</Text>
          </View>

          <View style={styles.featureItem}>
            <Ionicons name="checkmark-circle" size={24} color="#10B981" />
            <Text style={styles.featureText}>شحن مجاني للطلبات</Text>
          </View>

          <View style={styles.featureItem}>
            <Ionicons name="checkmark-circle" size={24} color="#10B981" />
            <Text style={styles.featureText}>وصول مبكر للمنتجات الجديدة</Text>
          </View>
        </View>

        <View style={styles.infoBox}>
          <Ionicons name="information-circle" size={24} color="#3B82F6" />
          <Text style={styles.infoText}>
            يتم تجديد الاشتراك تلقائياً كل شهر. يمكنك إلغاؤه في أي وقت من الإعدادات.
          </Text>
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
  premiumCard: {
    margin: 20,
    backgroundColor: '#1F2937',
    borderRadius: 20,
    padding: 24,
    borderWidth: 2,
    borderColor: '#FCD34D',
    shadowColor: '#FCD34D',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 10,
  },
  premiumHeader: {
    alignItems: 'center',
    marginBottom: 24,
  },
  premiumTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    marginTop: 16,
  },
  premiumPrice: {
    fontSize: 20,
    color: '#FCD34D',
    fontWeight: 'bold',
    marginTop: 8,
  },
  activeSubscription: {
    alignItems: 'center',
    gap: 12,
  },
  activeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#10B981' + '20',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
  },
  activeText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#10B981',
  },
  expiryText: {
    fontSize: 14,
    color: '#9CA3AF',
  },
  subscribeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    backgroundColor: '#FCD34D',
    paddingVertical: 16,
    borderRadius: 12,
  },
  subscribeButtonDisabled: {
    opacity: 0.6,
  },
  subscribeButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#000',
  },
  featuresSection: {
    padding: 20,
    gap: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 8,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  featureText: {
    fontSize: 16,
    color: '#D1D5DB',
    flex: 1,
  },
  infoBox: {
    flexDirection: 'row',
    gap: 12,
    backgroundColor: '#3B82F6' + '20',
    padding: 16,
    marginHorizontal: 20,
    marginBottom: 40,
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
});
