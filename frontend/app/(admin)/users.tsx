import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import axios from 'axios';
import Constants from 'expo-constants';

const API_URL = Constants.expoConfig?.extra?.EXPO_PUBLIC_BACKEND_URL || process.env.EXPO_PUBLIC_BACKEND_URL;

export default function AdminUsers() {
  const [users, setUsers] = useState<any[]>([]);
  const [filterType, setFilterType] = useState<string>('all');
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchUsers();
  }, [filterType]);

  const fetchUsers = async () => {
    try {
      const url = filterType === 'all' 
        ? `${API_URL}/api/admin/users`
        : `${API_URL}/api/admin/users?user_type=${filterType}`;
      
      const response = await axios.get(url);
      setUsers(response.data);
    } catch (error) {
      console.error('Error fetching users:', error);
    } finally {
      setRefreshing(false);
    }
  };

  const handleBanUser = (userId: string, userName: string) => {
    Alert.alert(
      'حظر المستخدم',
      `هل تريد حظر ${userName} لمدة 12 شهر؟`,
      [
        { text: 'إلغاء', style: 'cancel' },
        {
          text: 'حظر',
          style: 'destructive',
          onPress: async () => {
            try {
              await axios.post(`${API_URL}/api/admin/users/${userId}/ban`, null, {
                params: { months: 12 }
              });
              Alert.alert('نجح', 'تم حظر المستخدم');
              fetchUsers();
            } catch (error) {
              Alert.alert('خطأ', 'فشل حظر المستخدم');
            }
          },
        },
      ]
    );
  };

  const handleUnbanUser = async (userId: string) => {
    try {
      await axios.post(`${API_URL}/api/admin/users/${userId}/unban`);
      Alert.alert('نجح', 'تم رفع الحظر');
      fetchUsers();
    } catch (error) {
      Alert.alert('خطأ', 'فشل رفع الحظر');
    }
  };

  const handleFreezeFunds = (userId: string, userName: string, isFrozen: boolean) => {
    const action = isFrozen ? 'إلغاء تجميد' : 'تجميد';
    Alert.alert(
      `${action} أموال المستخدم`,
      `هل تريد ${action} أموال ${userName}؟`,
      [
        { text: 'إلغاء', style: 'cancel' },
        {
          text: action,
          onPress: async () => {
            try {
              const endpoint = isFrozen ? 'unfreeze-funds' : 'freeze-funds';
              await axios.post(`${API_URL}/api/admin/users/${userId}/${endpoint}`);
              Alert.alert('نجح', `تم ${action} أموال المستخدم`);
              fetchUsers();
            } catch (error) {
              Alert.alert('خطأ', `فشل ${action} الأموال`);
            }
          },
        },
      ]
    );
  };

  const renderUser = ({ item }: any) => (
    <View style={styles.userCard}>
      <View style={styles.userHeader}>
        <View style={styles.userAvatar}>
          <Text style={styles.userAvatarText}>{item.full_name?.charAt(0) || 'U'}</Text>
        </View>
        <View style={styles.userInfo}>
          <Text style={styles.userName}>{item.full_name}</Text>
          <Text style={styles.userPhone}>{item.phone}</Text>
          {item.email && <Text style={styles.userEmail}>{item.email}</Text>}
        </View>
        <View style={[
          styles.userTypeBadge,
          item.user_type === 'merchant' ? styles.merchantBadge : styles.customerBadge
        ]}>
          <Text style={styles.userTypeText}>
            {item.user_type === 'merchant' ? 'تاجر' : 'عميل'}
          </Text>
        </View>
      </View>

      <View style={styles.userStats}>
        <View style={styles.userStat}>
          <Text style={styles.userStatValue}>{item.wallet_balance || 0}</Text>
          <Text style={styles.userStatLabel}>الرصيد</Text>
        </View>
        {item.is_banned && (
          <View style={styles.bannedBadge}>
            <Ionicons name="ban" size={16} color="#EF4444" />
            <Text style={styles.bannedText}>محظور</Text>
          </View>
        )}
      </View>

      <View style={styles.userActions}>
        {item.is_banned ? (
          <TouchableOpacity
            style={styles.unbanButton}
            onPress={() => handleUnbanUser(item.id)}
          >
            <Ionicons name="checkmark-circle" size={20} color="#10B981" />
            <Text style={styles.unbanButtonText}>رفع الحظر</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            style={styles.banButton}
            onPress={() => handleBanUser(item.id, item.full_name)}
          >
            <Ionicons name="ban" size={20} color="#EF4444" />
            <Text style={styles.banButtonText}>حظر</Text>
          </TouchableOpacity>
        )}
        
        <TouchableOpacity
          style={[styles.freezeButton, item.funds_frozen && styles.unfreezeButton]}
          onPress={() => handleFreezeFunds(item.id, item.full_name, item.funds_frozen)}
        >
          <Ionicons name="snow" size={20} color={item.funds_frozen ? "#3B82F6" : "#F59E0B"} />
          <Text style={[styles.freezeButtonText, item.funds_frozen && styles.unfreezeButtonText]}>
            {item.funds_frozen ? 'إلغاء التجميد' : 'تجميد الأموال'}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>إدارة المستخدمين</Text>
        <Text style={styles.subtitle}>{users.length} مستخدم</Text>
      </View>

      {/* Filter Tabs */}
      <View style={styles.filterTabs}>
        <TouchableOpacity
          style={[styles.filterTab, filterType === 'all' && styles.filterTabActive]}
          onPress={() => setFilterType('all')}
        >
          <Text style={[styles.filterTabText, filterType === 'all' && styles.filterTabTextActive]}>
            الكل
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.filterTab, filterType === 'customer' && styles.filterTabActive]}
          onPress={() => setFilterType('customer')}
        >
          <Text style={[styles.filterTabText, filterType === 'customer' && styles.filterTabTextActive]}>
            عملاء
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.filterTab, filterType === 'merchant' && styles.filterTabActive]}
          onPress={() => setFilterType('merchant')}
        >
          <Text style={[styles.filterTabText, filterType === 'merchant' && styles.filterTabTextActive]}>
            تجار
          </Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={users}
        renderItem={renderUser}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.usersList}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={fetchUsers} tintColor="#F59E0B" />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="people-outline" size={64} color="#6B7280" />
            <Text style={styles.emptyText}>لا يوجد مستخدمين</Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0a0a0a',
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 16,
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
  filterTabs: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    gap: 12,
    marginBottom: 16,
  },
  filterTab: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: '#1F2937',
    borderWidth: 1,
    borderColor: '#374151',
    alignItems: 'center',
  },
  filterTabActive: {
    backgroundColor: '#F59E0B',
    borderColor: '#F59E0B',
  },
  filterTabText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#9CA3AF',
  },
  filterTabTextActive: {
    color: '#fff',
  },
  usersList: {
    paddingHorizontal: 20,
    paddingBottom: 100,
  },
  userCard: {
    backgroundColor: '#1F2937',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#374151',
  },
  userHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  userAvatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#8B5CF6',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  userAvatarText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 2,
  },
  userPhone: {
    fontSize: 14,
    color: '#9CA3AF',
  },
  userEmail: {
    fontSize: 13,
    color: '#6B7280',
    marginTop: 2,
  },
  userTypeBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  merchantBadge: {
    backgroundColor: '#10B981' + '20',
  },
  customerBadge: {
    backgroundColor: '#3B82F6' + '20',
  },
  userTypeText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#fff',
  },
  userStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#374151',
    marginBottom: 12,
  },
  userStat: {
    alignItems: 'flex-start',
  },
  userStatValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#10B981',
  },
  userStatLabel: {
    fontSize: 12,
    color: '#9CA3AF',
    marginTop: 2,
  },
  bannedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#EF4444' + '20',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  bannedText: {
    fontSize: 12,
    color: '#EF4444',
    fontWeight: '600',
  },
  userActions: {
    flexDirection: 'row',
    gap: 12,
  },
  banButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#EF4444' + '20',
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#EF4444',
  },
  banButtonText: {
    fontSize: 14,
    color: '#EF4444',
    fontWeight: '600',
  },
  unbanButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#10B981' + '20',
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#10B981',
  },
  unbanButtonText: {
    fontSize: 14,
    color: '#10B981',
    fontWeight: '600',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 16,
    color: '#6B7280',
    marginTop: 16,
  },
  freezeButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#F59E0B' + '20',
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#F59E0B',
  },
  freezeButtonText: {
    fontSize: 14,
    color: '#F59E0B',
    fontWeight: '600',
  },
  unfreezeButton: {
    backgroundColor: '#3B82F6' + '20',
    borderColor: '#3B82F6',
  },
  unfreezeButtonText: {
    color: '#3B82F6',
  },
});
