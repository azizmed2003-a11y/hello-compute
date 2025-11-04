import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  ActivityIndicator,
  Image,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { registerUser } from '../../api/client';
import { useUserStore } from '../../store/userStore';

export default function Register() {
  const router = useRouter();
  const setUser = useUserStore((state) => state.setUser);
  
  const [userType, setUserType] = useState<'customer' | 'merchant'>('customer');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [fullName, setFullName] = useState('');
  const [idCardImage, setIdCardImage] = useState<string>('');
  const [profileImage, setProfileImage] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);

  const pickImage = async (type: 'id_card' | 'profile') => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: type === 'id_card' ? [16, 9] : [1, 1],
      quality: 0.7,
      base64: true,
    });

    if (!result.canceled && result.assets[0].base64) {
      const base64Image = `data:image/jpeg;base64,${result.assets[0].base64}`;
      if (type === 'id_card') {
        setIdCardImage(base64Image);
      } else {
        setProfileImage(base64Image);
      }
    }
  };

  const handleRegister = async () => {
    if (!phone.trim() || !fullName.trim()) {
      Alert.alert('خطأ', 'الرجاء ملء جميع الحقول المطلوبة');
      return;
    }

    if (!acceptedTerms) {
      Alert.alert('تنبيه', 'يجب الموافقة على شروط وأحكام الاستخدام للمتابعة');
      return;
    }

    if (userType === 'merchant' && (!email.trim() || !idCardImage || !profileImage)) {
      Alert.alert('خطأ', 'التاجر يحتاج: الإيميل، صورة بطاقة الهوية، والصورة الشخصية');
      return;
    }

    setLoading(true);
    try {
      const userData = {
        phone,
        email: email || undefined,
        full_name: fullName,
        user_type: userType,
        id_card_image: idCardImage || undefined,
        profile_image: profileImage || undefined,
      };

      const response = await registerUser(userData);
      
      await setUser({
        id: response.user_id,
        phone: phone,
        full_name: fullName,
        email: email,
        user_type: userType,
        wallet_balance: 0,
      });
      
      Alert.alert('نجح', response.message || 'تم التسجيل بنجاح');
      
      // Redirect based on user type
      if (userType === 'merchant') {
        router.replace('/(merchant)/dashboard');
      } else {
        router.replace('/(tabs)/home');
      }
    } catch (error: any) {
      Alert.alert('خطأ', error.response?.data?.detail || 'فشل التسجيل');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.back()}
          >
            <Ionicons name="arrow-forward" size={24} color="#fff" />
          </TouchableOpacity>

          <View style={styles.header}>
            <Text style={styles.title}>إنشاء حساب</Text>
            <Text style={styles.subtitle}>انضم إلى PM الآن</Text>
          </View>

          {/* User Type Selection */}
          <View style={styles.userTypeContainer}>
            <TouchableOpacity
              style={[
                styles.userTypeButton,
                userType === 'customer' && styles.userTypeButtonActive,
              ]}
              onPress={() => setUserType('customer')}
            >
              <Ionicons
                name="person"
                size={24}
                color={userType === 'customer' ? '#8B5CF6' : '#6B7280'}
              />
              <Text
                style={[
                  styles.userTypeText,
                  userType === 'customer' && styles.userTypeTextActive,
                ]}
              >
                عميل
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.userTypeButton,
                userType === 'merchant' && styles.userTypeButtonActive,
              ]}
              onPress={() => setUserType('merchant')}
            >
              <Ionicons
                name="storefront"
                size={24}
                color={userType === 'merchant' ? '#8B5CF6' : '#6B7280'}
              />
              <Text
                style={[
                  styles.userTypeText,
                  userType === 'merchant' && styles.userTypeTextActive,
                ]}
              >
                تاجر
              </Text>
            </TouchableOpacity>
          </View>

          {/* Form */}
          <View style={styles.form}>
            <View style={styles.inputContainer}>
              <Ionicons name="person" size={20} color="#8B5CF6" style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="الاسم الكامل"
                placeholderTextColor="#6B7280"
                value={fullName}
                onChangeText={setFullName}
              />
            </View>

            <View style={styles.inputContainer}>
              <Ionicons name="call" size={20} color="#8B5CF6" style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="رقم الهاتف"
                placeholderTextColor="#6B7280"
                value={phone}
                onChangeText={setPhone}
                keyboardType="phone-pad"
              />
            </View>

            {userType === 'merchant' && (
              <>
                <View style={styles.inputContainer}>
                  <Ionicons name="mail" size={20} color="#8B5CF6" style={styles.inputIcon} />
                  <TextInput
                    style={styles.input}
                    placeholder="البريد الإلكتروني"
                    placeholderTextColor="#6B7280"
                    value={email}
                    onChangeText={setEmail}
                    keyboardType="email-address"
                    autoCapitalize="none"
                  />
                </View>

                {/* ID Card Image */}
                <TouchableOpacity
                  style={styles.imagePickerButton}
                  onPress={() => pickImage('id_card')}
                >
                  {idCardImage ? (
                    <Image source={{ uri: idCardImage }} style={styles.pickedImage} />
                  ) : (
                    <View style={styles.imagePickerContent}>
                      <Ionicons name="card" size={32} color="#8B5CF6" />
                      <Text style={styles.imagePickerText}>صورة بطاقة الهوية</Text>
                    </View>
                  )}
                </TouchableOpacity>

                {/* Profile Image */}
                <TouchableOpacity
                  style={styles.imagePickerButton}
                  onPress={() => pickImage('profile')}
                >
                  {profileImage ? (
                    <Image source={{ uri: profileImage }} style={styles.pickedImageProfile} />
                  ) : (
                    <View style={styles.imagePickerContent}>
                      <Ionicons name="camera" size={32} color="#8B5CF6" />
                      <Text style={styles.imagePickerText}>صورة شخصية حالية</Text>
                    </View>
                  )}
                </TouchableOpacity>
              </>
            )}

            {/* Terms Acceptance */}
            <TouchableOpacity
              style={styles.termsContainer}
              onPress={() => setAcceptedTerms(!acceptedTerms)}
            >
              <View style={[styles.checkbox, acceptedTerms && styles.checkboxChecked]}>
                {acceptedTerms && <Ionicons name="checkmark" size={16} color="#fff" />}
              </View>
              <Text style={styles.termsText}>
                أوافق على{' '}
                <Text
                  style={styles.termsLink}
                  onPress={() => router.push('/terms' as any)}
                >
                  شروط وأحكام الاستخدام
                </Text>
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.registerButton, loading && styles.registerButtonDisabled]}
              onPress={handleRegister}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.registerButtonText}>إنشاء الحساب</Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity onPress={() => router.push('/auth/login')}>
              <Text style={styles.loginText}>
                لديك حساب؟ <Text style={styles.loginLink}>تسجيل الدخول</Text>
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0a0a0a',
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingBottom: 40,
  },
  backButton: {
    marginTop: 16,
    marginBottom: 24,
  },
  header: {
    marginBottom: 24,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#9CA3AF',
  },
  userTypeContainer: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 24,
  },
  userTypeButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    padding: 16,
    backgroundColor: '#1F2937',
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#374151',
  },
  userTypeButtonActive: {
    borderColor: '#8B5CF6',
    backgroundColor: '#8B5CF6' + '20',
  },
  userTypeText: {
    color: '#6B7280',
    fontSize: 16,
    fontWeight: '600',
  },
  userTypeTextActive: {
    color: '#8B5CF6',
  },
  form: {
    gap: 16,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1F2937',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#374151',
    paddingHorizontal: 16,
    height: 56,
  },
  inputIcon: {
    marginRight: 12,
  },
  input: {
    flex: 1,
    color: '#fff',
    fontSize: 16,
  },
  imagePickerButton: {
    backgroundColor: '#1F2937',
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#374151',
    borderStyle: 'dashed',
    padding: 16,
    minHeight: 120,
    justifyContent: 'center',
    alignItems: 'center',
  },
  imagePickerContent: {
    alignItems: 'center',
    gap: 8,
  },
  imagePickerText: {
    color: '#9CA3AF',
    fontSize: 14,
    fontWeight: '500',
  },
  pickedImage: {
    width: '100%',
    height: 120,
    borderRadius: 8,
  },
  pickedImageProfile: {
    width: 120,
    height: 120,
    borderRadius: 60,
  },
  registerButton: {
    backgroundColor: '#8B5CF6',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 12,
    shadowColor: '#8B5CF6',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 6,
  },
  registerButtonDisabled: {
    opacity: 0.6,
  },
  registerButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  loginText: {
    textAlign: 'center',
    color: '#9CA3AF',
    fontSize: 15,
    marginTop: 8,
  },
  loginLink: {
    color: '#8B5CF6',
    fontWeight: '600',
  },
  termsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 16,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: '#374151',
    backgroundColor: '#1F2937',
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxChecked: {
    backgroundColor: '#8B5CF6',
    borderColor: '#8B5CF6',
  },
  termsText: {
    flex: 1,
    fontSize: 14,
    color: '#D1D5DB',
    lineHeight: 20,
  },
  termsLink: {
    color: '#8B5CF6',
    fontWeight: 'bold',
    textDecorationLine: 'underline',
  },
});
