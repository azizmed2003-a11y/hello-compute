import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  Image,
  RefreshControl,
  Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import axios from 'axios';
import Constants from 'expo-constants';
import { format } from 'date-fns';

const API_URL = Constants.expoConfig?.extra?.EXPO_PUBLIC_BACKEND_URL || process.env.EXPO_PUBLIC_BACKEND_URL;

export default function AdminWithdrawals() {
  const [withdrawals, setWithdrawals] = useState<any[]>([]);
  const [selectedPhoto, setSelectedPhoto] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchWithdrawals();
  }, []);

  const fetchWithdrawals = async () => {
    try {
      const response = await axios.get(`${API_URL}/api/admin/withdrawals`);
      setWithdrawals(response.data);
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setRefreshing(false);
    }
  };

  const handleApprove = async (withdrawalId: string) => {
    try {
      await axios.post(`${API_URL}/api/admin/withdrawals/${withdrawalId}/approve`);
      Alert.alert('نجح', 'تم الموافقة على طلب السحب');
      fetchWithdrawals();
    } catch (error) {
      Alert.alert('خطأ', 'فشلت العملية');
    }
  };

  const handleReject = (withdrawalId: string) => {
    Alert.alert(
      'رفض طلب السحب',
      'هل تريد رفض هذا الطلب؟ سيتم إعادة المبلغ للمستخدم',
      [
        { text: 'إلغاء', style: 'cancel' },
        {
          text: 'رفض',
          style: 'destructive',
          onPress: async () => {
            try {
              await axios.post(`${API_URL}/api/admin/withdrawals/${withdrawalId}/reject`);
              Alert.alert('نجح', 'تم رفض الطلب وإعادة المبلغ');
              fetchWithdrawals();
            } catch (error) {
              Alert.alert('خطأ', 'فشلت العملية');
            }
          },
        },
      ]
    );
  };

  const renderWithdrawal = ({ item }: any) => (
    <View style={styles.withdrawalCard}>
      <View style={styles.withdrawalHeader}>
        <View style={styles.amountContainer}>
          <Text style={styles.amount}>{item.amount} أوقية</Text>
          <Text style={styles.phone}>{item.phone_number}</Text>
        </View>
        
        <View style={[
          styles.statusBadge,
          item.status === 'pending' ? styles.pendingBadge :
          item.status === 'approved' ? styles.approvedBadge :
          styles.rejectedBadge
        ]}>
          <Text style={styles.statusText}>
            {item.status === 'pending' ? 'معلق' : 
             item.status === 'approved' ? 'موافق' : 'مرفوض'}
          </Text>
        </View>
      </View>

      <Text style={styles.date}>
        {format(new Date(item.created_at), 'dd/MM/yyyy HH:mm')}
      </Text>

      {/* Current Photo */}
      {item.current_photo && (
        <TouchableOpacity
          style={styles.photoContainer}
          onPress={() => setSelectedPhoto(item.current_photo)}
        >
          <Image source={{ uri: item.current_photo }} style={styles.photo} />
          <View style={styles.photoOverlay}>
            <Ionicons name="expand" size={24} color="#fff" />
          </View>
        </TouchableOpacity>
      )}

      {item.status === 'pending' && (
        <View style={styles.actions}>
          <TouchableOpacity
            style={styles.approveButton}
            onPress={() => handleApprove(item.transaction_id)}
          >
            <Ionicons name="checkmark-circle" size={20} color="#10B981" />
            <Text style={styles.approveButtonText}>موافقة</Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={styles.rejectButton}
            onPress={() => handleReject(item.transaction_id)}
          >
            <Ionicons name="close-circle" size={20} color="#EF4444" />
            <Text style={styles.rejectButtonText}>رفض</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>طلبات السحب</Text>
        <Text style={styles.subtitle}>{withdrawals.length} طلب</Text>
      </View>

      <FlatList
        data={withdrawals}
        renderItem={renderWithdrawal}
        keyExtractor={(item) => item.transaction_id}
        contentContainerStyle={styles.withdrawalsList}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={fetchWithdrawals} tintColor="#F59E0B" />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="cash-outline" size={64} color="#6B7280" />
            <Text style={styles.emptyText}>لا توجد طلبات سحب</Text>
          </View>
        }
      />

      {/* Photo Modal */}
      <Modal visible={!!selectedPhoto} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <TouchableOpacity
            style={styles.closeModalButton}
            onPress={() => setSelectedPhoto(null)}
          >
            <Ionicons name="close" size={32} color="#fff" />
          </TouchableOpacity>
          {selectedPhoto && (
            <Image source={{ uri: selectedPhoto }} style={styles.fullPhoto} resizeMode="contain" />
          )}
        </View>
      </Modal>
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
  withdrawalsList: {
    paddingHorizontal: 20,
    paddingBottom: 100,
  },
  withdrawalCard: {
    backgroundColor: '#1F2937',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#374151',
  },
  withdrawalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  amountContainer: {
    flex: 1,
  },
  amount: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#10B981',
    marginBottom: 4,
  },
  phone: {
    fontSize: 14,
    color: '#9CA3AF',
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  pendingBadge: {
    backgroundColor: '#F59E0B' + '20',
  },
  approvedBadge: {
    backgroundColor: '#10B981' + '20',
  },
  rejectedBadge: {
    backgroundColor: '#EF4444' + '20',
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#fff',
  },
  date: {
    fontSize: 13,
    color: '#6B7280',
    marginBottom: 12,
  },
  photoContainer: {
    position: 'relative',
    marginBottom: 12,
  },
  photo: {
    width: '100%',
    height: 200,
    borderRadius: 12,
    backgroundColor: '#374151',
  },
  photoOverlay: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  actions: {
    flexDirection: 'row',
    gap: 12,
  },
  approveButton: {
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
  approveButtonText: {
    fontSize: 14,
    color: '#10B981',
    fontWeight: '600',
  },
  rejectButton: {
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
  rejectButtonText: {
    fontSize: 14,
    color: '#EF4444',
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
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.95)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeModalButton: {
    position: 'absolute',
    top: 50,
    right: 20,
    zIndex: 10,
  },
  fullPhoto: {
    width: '90%',
    height: '80%',
  },
});
