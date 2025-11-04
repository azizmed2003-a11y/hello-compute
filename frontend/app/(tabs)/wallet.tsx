import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  Alert,
  Modal,
  TextInput,
  ActivityIndicator,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useUserStore } from '../../store/userStore';
import { getUserTransactions, depositToWallet, withdrawFromWallet, getUser } from '../../api/client';
import { format } from 'date-fns';

export default function Wallet() {
  const user = useUserStore((state) => state.user);
  const updateWalletBalance = useUserStore((state) => state.updateWalletBalance);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [depositModal, setDepositModal] = useState(false);
  const [withdrawModal, setWithdrawModal] = useState(false);
  const [amount, setAmount] = useState('');
  const [phoneNumber, setPhoneNumber] = useState(user?.phone || '');
  const [currentPhoto, setCurrentPhoto] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user?.id) {
      fetchTransactions();
      refreshWalletBalance();
    }
  }, [user?.id]);

  const refreshWalletBalance = async () => {
    if (!user?.id) return;
    try {
      const userData = await getUser(user.id);
      updateWalletBalance(userData.wallet_balance);
    } catch (error) {
      console.error('Error refreshing balance:', error);
    }
  };

  const fetchTransactions = async () => {
    if (!user?.id) return;
    try {
      const data = await getUserTransactions(user.id);
      setTransactions(data);
    } catch (error) {
      console.error('Error:', error);
    }
  };

  const [selectedBank, setSelectedBank] = useState('مصرفي');
  const banks = ['مصرفي', 'سداد', 'بنكيلي'];

  const handleDeposit = async () => {
    if (!amount || parseFloat(amount) <= 0) {
      Alert.alert('خطأ', 'الرجاء إدخال مبلغ صحيح');
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post(`${API_URL}/api/wallet/deposit-request`, {
        user_id: user!.id,
        amount: parseFloat(amount),
        phone_number: '48994848',
        bank_name: selectedBank
      });
      
      Alert.alert('تم الإرسال', 'تم إرسال طلب الإيداع. سيتم مراجعته والموافقة عليه قريباً');
      setDepositModal(false);
      setAmount('');
      setSelectedBank('مصرفي');
    } catch (error: any) {
      Alert.alert('خطأ', error.response?.data?.detail || 'فشل إرسال الطلب');
    } finally {
      setLoading(false);
    }
  };

  const pickPhoto = async () => {
    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
      base64: true,
    });

    if (!result.canceled && result.assets[0].base64) {
      setCurrentPhoto(`data:image/jpeg;base64,${result.assets[0].base64}`);
    }
  };

  const handleWithdraw = async () => {
    if (!amount || parseFloat(amount) <= 0) {
      Alert.alert('خطأ', 'الرجاء إدخال مبلغ صحيح');
      return;
    }

    if (!currentPhoto) {
      Alert.alert('خطأ', 'الرجاء التقاط صورة حالية');
      return;
    }

    setLoading(true);
    try {
      const response = await withdrawFromWallet({
        user_id: user!.id,
        amount: parseFloat(amount),
        current_photo: currentPhoto,
        phone_number: phoneNumber,
      });
      Alert.alert('نجح', response.message);
      updateWalletBalance(response.new_balance);
      setWithdrawModal(false);
      setAmount('');
      setCurrentPhoto('');
      fetchTransactions();
    } catch (error: any) {
      Alert.alert('خطأ', error.response?.data?.detail || 'فشل السحب');
    } finally {
      setLoading(false);
    }
  };

  const renderTransaction = ({ item }: any) => {
    const isIncoming = item.to_user_id === user?.id;
    const icon = item.transaction_type === 'purchase' ? 'cart' : item.transaction_type === 'deposit' ? 'arrow-down' : 'arrow-up';
    const color = isIncoming ? '#10B981' : '#EF4444';

    return (
      <View style={styles.transactionItem}>
        <View style={[styles.transactionIcon, { backgroundColor: color + '20' }]}>
          <Ionicons name={icon as any} size={24} color={color} />
        </View>
        <View style={styles.transactionDetails}>
          <Text style={styles.transactionType}>{getTransactionType(item.transaction_type)}</Text>
          <Text style={styles.transactionDate}>
            {format(new Date(item.created_at), 'dd/MM/yyyy HH:mm')}
          </Text>
        </View>
        <Text style={[styles.transactionAmount, { color }]}>
          {isIncoming ? '+' : '-'}{item.amount} أوقية
        </Text>
      </View>
    );
  };

  const getTransactionType = (type: string) => {
    const types: any = {
      purchase: 'شراء',
      deposit: 'إيداع',
      withdrawal: 'سحب',
    };
    return types[type] || type;
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Wallet Balance Card */}
      <View style={styles.balanceCard}>
        <View style={styles.balanceHeader}>
          <Ionicons name="wallet" size={32} color="#8B5CF6" />
          <Text style={styles.balanceLabel}>رصيد المحفظة</Text>
        </View>
        <Text style={styles.balanceAmount}>{user?.wallet_balance || 0} أوقية</Text>
        
        <View style={styles.actionsRow}>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => setDepositModal(true)}
          >
            <Ionicons name="add-circle" size={24} color="#10B981" />
            <Text style={styles.actionButtonText}>إيداع</Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => setWithdrawModal(true)}
          >
            <Ionicons name="remove-circle" size={24} color="#EF4444" />
            <Text style={styles.actionButtonText}>سحب</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Transactions List */}
      <View style={styles.transactionsHeader}>
        <Text style={styles.transactionsTitle}>المعاملات الأخيرة</Text>
        <TouchableOpacity onPress={fetchTransactions}>
          <Ionicons name="refresh" size={20} color="#8B5CF6" />
        </TouchableOpacity>
      </View>

      <FlatList
        data={transactions}
        renderItem={renderTransaction}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.transactionsList}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="receipt-outline" size={64} color="#6B7280" />
            <Text style={styles.emptyText}>لا توجد معاملات</Text>
          </View>
        }
      />

      {/* Deposit Modal */}
      <Modal visible={depositModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>إيداع في المحفظة</Text>
              <TouchableOpacity onPress={() => setDepositModal(false)}>
                <Ionicons name="close" size={24} color="#fff" />
              </TouchableOpacity>
            </View>

            <TextInput
              style={styles.modalInput}
              placeholder="المبلغ (أوقية)"
              placeholderTextColor="#6B7280"
              value={amount}
              onChangeText={setAmount}
              keyboardType="numeric"
            />

            {/* Bank Selection */}
            <Text style={styles.bankLabel}>اختر البنك:</Text>
            <View style={styles.bankOptions}>
              {banks.map((bank) => (
                <TouchableOpacity
                  key={bank}
                  style={[
                    styles.bankOption,
                    selectedBank === bank && styles.bankOptionSelected
                  ]}
                  onPress={() => setSelectedBank(bank)}
                >
                  <Text style={[
                    styles.bankOptionText,
                    selectedBank === bank && styles.bankOptionTextSelected
                  ]}>
                    {bank}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Admin Phone Number Display */}
            <View style={styles.adminPhoneContainer}>
              <Ionicons name="call" size={20} color="#10B981" />
              <Text style={styles.adminPhoneLabel}>حوّل على الرقم:</Text>
              <Text style={styles.adminPhoneNumber}>48994848</Text>
            </View>

            <Text style={styles.instructionText}>
              بعد التحويل، اضغط على "إرسال الطلب" وسنراجع العملية ونضيف المبلغ لمحفظتك
            </Text>

            <TouchableOpacity
              style={styles.modalButton}
              onPress={handleDeposit}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.modalButtonText}>إرسال طلب الإيداع</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Withdraw Modal */}
      <Modal visible={withdrawModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>سحب من المحفظة</Text>
              <TouchableOpacity onPress={() => setWithdrawModal(false)}>
                <Ionicons name="close" size={24} color="#fff" />
              </TouchableOpacity>
            </View>

            <TextInput
              style={styles.modalInput}
              placeholder="المبلغ (أوقية)"
              placeholderTextColor="#6B7280"
              value={amount}
              onChangeText={setAmount}
              keyboardType="numeric"
            />

            <TextInput
              style={styles.modalInput}
              placeholder="رقم الهاتف للسحب"
              placeholderTextColor="#6B7280"
              value={phoneNumber}
              onChangeText={setPhoneNumber}
              keyboardType="phone-pad"
            />

            <TouchableOpacity
              style={styles.photoButton}
              onPress={pickPhoto}
            >
              {currentPhoto ? (
                <Image source={{ uri: currentPhoto }} style={styles.currentPhoto} />
              ) : (
                <View style={styles.photoPlaceholder}>
                  <Ionicons name="camera" size={32} color="#8B5CF6" />
                  <Text style={styles.photoText}>التقط صورة حالية</Text>
                </View>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.modalButton}
              onPress={handleWithdraw}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.modalButtonText}>سحب</Text>
              )}
            </TouchableOpacity>
          </View>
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
  balanceCard: {
    backgroundColor: '#1F2937',
    margin: 20,
    padding: 24,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#374151',
  },
  balanceHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 16,
  },
  balanceLabel: {
    fontSize: 16,
    color: '#9CA3AF',
    fontWeight: '600',
  },
  balanceAmount: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 24,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 12,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#374151',
    paddingVertical: 14,
    borderRadius: 12,
  },
  actionButtonText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600',
  },
  transactionsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  transactionsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
  },
  transactionsList: {
    paddingHorizontal: 20,
    paddingBottom: 100,
  },
  transactionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1F2937',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#374151',
  },
  transactionIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  transactionDetails: {
    flex: 1,
  },
  transactionType: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 4,
  },
  transactionDate: {
    fontSize: 13,
    color: '#9CA3AF',
  },
  transactionAmount: {
    fontSize: 16,
    fontWeight: 'bold',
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
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#1F2937',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
  },
  modalInput: {
    backgroundColor: '#374151',
    borderRadius: 12,
    padding: 16,
    color: '#fff',
    fontSize: 16,
    marginBottom: 16,
  },
  photoButton: {
    backgroundColor: '#374151',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    minHeight: 120,
    justifyContent: 'center',
    alignItems: 'center',
  },
  photoPlaceholder: {
    alignItems: 'center',
    gap: 8,
  },
  photoText: {
    color: '#9CA3AF',
    fontSize: 14,
  },
  currentPhoto: {
    width: 100,
    height: 100,
    borderRadius: 50,
  },
  modalButton: {
    backgroundColor: '#8B5CF6',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  modalButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  bankLabel: {
    fontSize: 14,
    color: '#D1D5DB',
    marginBottom: 12,
    fontWeight: '600',
  },
  bankOptions: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  bankOption: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    backgroundColor: '#374151',
    borderWidth: 2,
    borderColor: '#374151',
    alignItems: 'center',
  },
  bankOptionSelected: {
    backgroundColor: '#10B981' + '20',
    borderColor: '#10B981',
  },
  bankOptionText: {
    fontSize: 14,
    color: '#9CA3AF',
    fontWeight: '600',
  },
  bankOptionTextSelected: {
    color: '#10B981',
  },
  adminPhoneContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#10B981' + '15',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#10B981',
  },
  adminPhoneLabel: {
    fontSize: 14,
    color: '#D1D5DB',
    fontWeight: '600',
  },
  adminPhoneNumber: {
    fontSize: 18,
    color: '#10B981',
    fontWeight: 'bold',
    flex: 1,
    textAlign: 'right',
  },
  instructionText: {
    fontSize: 13,
    color: '#9CA3AF',
    marginBottom: 16,
    textAlign: 'center',
    lineHeight: 20,
  },
});
