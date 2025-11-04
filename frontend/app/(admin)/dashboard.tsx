import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import axios from 'axios';
import Constants from 'expo-constants';
import { useRouter } from 'expo-router';

const API_URL = Constants.expoConfig?.extra?.EXPO_PUBLIC_BACKEND_URL || process.env.EXPO_PUBLIC_BACKEND_URL;
const { width } = Dimensions.get('window');

export default function AdminDashboard() {
  const router = useRouter();
  const [stats, setStats] = useState<any>(null);
  const [revenue, setRevenue] = useState<any>(null);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [dashboardRes, revenueRes] = await Promise.all([
        axios.get(`${API_URL}/api/admin/dashboard`),
        axios.get(`${API_URL}/api/admin/revenue`)
      ]);
      
      setStats(dashboardRes.data);
      setRevenue(revenueRes.data);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchData();
  };

  if (!stats || !revenue) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>جاري التحميل...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#F59E0B" />
        }
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.title}>لوحة التحكم</Text>
            <Text style={styles.subtitle}>مرحباً بك في إدارة PM</Text>
          </View>
          <TouchableOpacity 
            style={styles.backButton}
            onPress={() => router.replace('/(tabs)/home')}
          >
            <Ionicons name="arrow-forward" size={24} color="#F59E0B" />
            <Text style={styles.backButtonText}>التطبيق</Text>
          </TouchableOpacity>
        </View>

        {/* Revenue Card */}
        <View style={styles.revenueCard}>
          <View style={styles.revenueHeader}>
            <Ionicons name="trending-up" size={32} color="#10B981" />
            <Text style={styles.revenueLabel}>إجمالي الأرباح</Text>
          </View>
          <Text style={styles.revenueAmount}>{revenue.total_revenue.toFixed(2)} أوقية</Text>
          
          <View style={styles.revenueBreakdown}>
            <View style={styles.revenueItem}>
              <Text style={styles.revenueItemLabel}>عمولات المعاملات (3%)</Text>
              <Text style={styles.revenueItemValue}>{revenue.commission_revenue.toFixed(2)}</Text>
            </View>
            <View style={styles.revenueItem}>
              <Text style={styles.revenueItemLabel}>اشتراكات مميزة</Text>
              <Text style={styles.revenueItemValue}>{revenue.subscription_revenue.toFixed(2)}</Text>
            </View>
          </View>
        </View>

        {/* Stats Grid */}
        <View style={styles.statsGrid}>
          {/* Users Stats */}
          <View style={[styles.statCard, { backgroundColor: '#8B5CF6' + '20', borderColor: '#8B5CF6' }]}>
            <Ionicons name="people" size={32} color="#8B5CF6" />
            <Text style={styles.statValue}>{stats.users.total}</Text>
            <Text style={styles.statLabel}>إجمالي المستخدمين</Text>
            <View style={styles.statDetails}>
              <Text style={styles.statDetailText}>عملاء: {stats.users.customers}</Text>
              <Text style={styles.statDetailText}>تجار: {stats.users.merchants}</Text>
            </View>
          </View>

          {/* Products Stats */}
          <View style={[styles.statCard, { backgroundColor: '#3B82F6' + '20', borderColor: '#3B82F6' }]}>
            <Ionicons name="cube" size={32} color="#3B82F6" />
            <Text style={styles.statValue}>{stats.products.total}</Text>
            <Text style={styles.statLabel}>المنتجات النشطة</Text>
          </View>

          {/* Transactions Stats */}
          <View style={[styles.statCard, { backgroundColor: '#10B981' + '20', borderColor: '#10B981' }]}>
            <Ionicons name="swap-horizontal" size={32} color="#10B981" />
            <Text style={styles.statValue}>{stats.financial.transactions_count}</Text>
            <Text style={styles.statLabel}>المعاملات</Text>
            <Text style={styles.statDetailText}>
              إجمالي المبيعات: {stats.financial.total_sales.toFixed(2)}
            </Text>
          </View>

          {/* Subscriptions Stats */}
          <View style={[styles.statCard, { backgroundColor: '#F59E0B' + '20', borderColor: '#F59E0B' }]}>
            <Ionicons name="star" size={32} color="#F59E0B" />
            <Text style={styles.statValue}>{stats.subscriptions.active}</Text>
            <Text style={styles.statLabel}>اشتراكات نشطة</Text>
          </View>

          {/* Pending Withdrawals */}
          <View style={[styles.statCard, { backgroundColor: '#EF4444' + '20', borderColor: '#EF4444' }]}>
            <Ionicons name="alert-circle" size={32} color="#EF4444" />
            <Text style={styles.statValue}>{stats.withdrawals.pending}</Text>
            <Text style={styles.statLabel}>سحوبات معلقة</Text>
          </View>
        </View>

        {/* Quick Actions */}
        <View style={styles.quickActions}>
          <Text style={styles.sectionTitle}>إجراءات سريعة</Text>
          
          <TouchableOpacity style={styles.actionButton}>
            <View style={styles.actionButtonContent}>
              <Ionicons name="people-circle" size={28} color="#8B5CF6" />
              <Text style={styles.actionButtonText}>إدارة المستخدمين</Text>
            </View>
            <Ionicons name="chevron-back" size={20} color="#6B7280" />
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionButton}>
            <View style={styles.actionButtonContent}>
              <Ionicons name="cube-outline" size={28} color="#3B82F6" />
              <Text style={styles.actionButtonText}>مراجعة المنتجات</Text>
            </View>
            <Ionicons name="chevron-back" size={20} color="#6B7280" />
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionButton}>
            <View style={styles.actionButtonContent}>
              <Ionicons name="cash-outline" size={28} color="#10B981" />
              <Text style={styles.actionButtonText}>معالجة السحوبات</Text>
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#0a0a0a',
  },
  loadingText: {
    color: '#fff',
    fontSize: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
  },
  subtitle: {
    fontSize: 14,
    color: '#9CA3AF',
    marginTop: 4,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#F59E0B' + '20',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#F59E0B',
  },
  backButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#F59E0B',
  },
  revenueCard: {
    backgroundColor: '#1F2937',
    marginHorizontal: 20,
    marginBottom: 20,
    padding: 24,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: '#10B981',
  },
  revenueHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 16,
  },
  revenueLabel: {
    fontSize: 18,
    color: '#D1D5DB',
    fontWeight: '600',
  },
  revenueAmount: {
    fontSize: 40,
    fontWeight: 'bold',
    color: '#10B981',
    marginBottom: 20,
  },
  revenueBreakdown: {
    gap: 12,
  },
  revenueItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  revenueItemLabel: {
    fontSize: 14,
    color: '#9CA3AF',
  },
  revenueItemValue: {
    fontSize: 16,
    color: '#fff',
    fontWeight: '600',
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 14,
    gap: 12,
  },
  statCard: {
    width: (width - 52) / 2,
    backgroundColor: '#1F2937',
    padding: 20,
    borderRadius: 16,
    borderWidth: 2,
  },
  statValue: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#fff',
    marginTop: 12,
  },
  statLabel: {
    fontSize: 14,
    color: '#D1D5DB',
    marginTop: 4,
    fontWeight: '600',
  },
  statDetails: {
    marginTop: 8,
    gap: 4,
  },
  statDetailText: {
    fontSize: 12,
    color: '#9CA3AF',
  },
  quickActions: {
    paddingHorizontal: 20,
    marginTop: 24,
    paddingBottom: 100,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 16,
  },
  actionButton: {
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
  actionButtonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  actionButtonText: {
    fontSize: 16,
    color: '#fff',
    fontWeight: '600',
  },
});
