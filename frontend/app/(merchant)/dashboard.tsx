import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, RefreshControl } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useUserStore } from '../../store/userStore';
import axios from 'axios';
import { router } from 'expo-router';
import Constants from 'expo-constants';

const API_URL = Constants.expoConfig?.extra?.EXPO_PUBLIC_BACKEND_URL || process.env.EXPO_PUBLIC_BACKEND_URL;

export default function MerchantDashboard() {
  const user = useUserStore((state: any) => state.user);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [stats, setStats] = useState({
    totalProducts: 0,
    activeOrders: 0,
    totalRevenue: 0,
    pendingOrders: 0,
  });

  const loadDashboard = async () => {
    try {
      setLoading(true);
      
      // Get merchant products
      const productsRes = await axios.get(`${API_URL}/api/products?merchant_id=${user.id}`);
      
      // Get merchant orders
      const ordersRes = await axios.get(`${API_URL}/api/orders/merchant/${user.id}`);
      const orders = ordersRes.data;
      
      // Calculate stats
      const activeOrders = orders.filter((o: any) => 
        o.status === 'pending' || o.status === 'confirmed' || o.status === 'shipped'
      ).length;
      
      const pendingOrders = orders.filter((o: any) => o.status === 'pending').length;
      
      const totalRevenue = orders
        .filter((o: any) => o.status === 'delivered')
        .reduce((sum: number, o: any) => sum + (o.merchant_total || 0), 0);
      
      setStats({
        totalProducts: productsRes.data.length,
        activeOrders,
        totalRevenue,
        pendingOrders,
      });
    } catch (error) {
      console.error('Error loading dashboard:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    loadDashboard();
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#3B82F6" />
      </View>
    );
  }

  return (
    <ScrollView 
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      {/* Welcome Header */}
      <View style={styles.header}>
        <Text style={styles.welcomeText}>مرحباً، {user?.full_name}</Text>
        <Text style={styles.subtitle}>لوحة تحكم التاجر</Text>
      </View>

      {/* Stats Cards */}
      <View style={styles.statsGrid}>
        <View style={[styles.statCard, { backgroundColor: '#EFF6FF' }]}>
          <Ionicons name="cube" size={32} color="#3B82F6" />
          <Text style={styles.statNumber}>{stats.totalProducts}</Text>
          <Text style={styles.statLabel}>إجمالي المنتجات</Text>
        </View>

        <View style={[styles.statCard, { backgroundColor: '#F0FDF4' }]}>
          <Ionicons name="receipt" size={32} color="#10B981" />
          <Text style={styles.statNumber}>{stats.activeOrders}</Text>
          <Text style={styles.statLabel}>طلبات نشطة</Text>
        </View>

        <View style={[styles.statCard, { backgroundColor: '#FEF3C7' }]}>
          <Ionicons name="time" size={32} color="#F59E0B" />
          <Text style={styles.statNumber}>{stats.pendingOrders}</Text>
          <Text style={styles.statLabel}>طلبات قيد الانتظار</Text>
        </View>

        <View style={[styles.statCard, { backgroundColor: '#F3E8FF' }]}>
          <Ionicons name="cash" size={32} color="#8B5CF6" />
          <Text style={styles.statNumber}>{stats.totalRevenue.toFixed(0)} OMR</Text>
          <Text style={styles.statLabel}>إجمالي الإيرادات</Text>
        </View>
      </View>

      {/* Quick Actions */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>إجراءات سريعة</Text>
        
        <TouchableOpacity 
          style={styles.actionButton}
          onPress={() => router.push('/(merchant)/add-product')}
        >
          <View style={styles.actionLeft}>
            <View style={[styles.actionIcon, { backgroundColor: '#EFF6FF' }]}>
              <Ionicons name="add-circle" size={24} color="#3B82F6" />
            </View>
            <Text style={styles.actionText}>إضافة منتج جديد</Text>
          </View>
          <Ionicons name="chevron-back" size={20} color="#9CA3AF" />
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.actionButton}
          onPress={() => router.push('/(merchant)/my-products')}
        >
          <View style={styles.actionLeft}>
            <View style={[styles.actionIcon, { backgroundColor: '#F0FDF4' }]}>
              <Ionicons name="cube" size={24} color="#10B981" />
            </View>
            <Text style={styles.actionText}>إدارة المنتجات</Text>
          </View>
          <Ionicons name="chevron-back" size={20} color="#9CA3AF" />
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.actionButton}
          onPress={() => router.push('/(merchant)/orders')}
        >
          <View style={styles.actionLeft}>
            <View style={[styles.actionIcon, { backgroundColor: '#FEF3C7' }]}>
              <Ionicons name="receipt" size={24} color="#F59E0B" />
            </View>
            <Text style={styles.actionText}>عرض الطلبات</Text>
          </View>
          <Ionicons name="chevron-back" size={20} color="#9CA3AF" />
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.actionButton}
          onPress={() => router.push('/(tabs)/wallet')}
        >
          <View style={styles.actionLeft}>
            <View style={[styles.actionIcon, { backgroundColor: '#F3E8FF' }]}>
              <Ionicons name="wallet" size={24} color="#8B5CF6" />
            </View>
            <Text style={styles.actionText}>المحفظة والمعاملات</Text>
          </View>
          <Ionicons name="chevron-back" size={20} color="#9CA3AF" />
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
  },
  header: {
    padding: 20,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  welcomeText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: '#6B7280',
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: 12,
    gap: 12,
  },
  statCard: {
    width: '47%',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111827',
    marginTop: 8,
  },
  statLabel: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 4,
    textAlign: 'center',
  },
  section: {
    padding: 16,
    backgroundColor: '#fff',
    marginTop: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 16,
  },
  actionButton: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  actionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  actionIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  actionText: {
    fontSize: 16,
    color: '#111827',
    fontWeight: '500',
  },
});