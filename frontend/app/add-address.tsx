import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Alert,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Platform } from 'react-native';
import * as Location from 'expo-location';

// Conditionally import MapView only on native
let MapView: any;
let Marker: any;

if (Platform.OS !== 'web') {
  const maps = require('react-native-maps');
  MapView = maps.default;
  Marker = maps.Marker;
}
import { useUserStore } from '../store/userStore';
import { saveAddress } from '../api/client';

export default function AddAddress() {
  const router = useRouter();
  const user = useUserStore((state) => state.user);
  const [addressText, setAddressText] = useState('');
  const [addressType, setAddressType] = useState<'home' | 'shop'>('home');
  const [loading, setLoading] = useState(false);
  const [region, setRegion] = useState({
    latitude: 18.0735,
    longitude: -15.9582,
    latitudeDelta: 0.05,
    longitudeDelta: 0.05,
  });
  const [markerPosition, setMarkerPosition] = useState({
    latitude: 18.0735,
    longitude: -15.9582,
  });

  useEffect(() => {
    getCurrentLocation();
  }, []);

  const getCurrentLocation = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('تنبيه', 'الرجاء السماح بالوصول للموقع');
        return;
      }

      const location = await Location.getCurrentPositionAsync({});
      const newRegion = {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
      };
      setRegion(newRegion);
      setMarkerPosition({
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      });
    } catch (error) {
      console.error('Error getting location:', error);
    }
  };

  const handleSaveAddress = async () => {
    if (!addressText.trim()) {
      Alert.alert('خطأ', 'الرجاء إدخال وصف العنوان');
      return;
    }

    setLoading(true);
    try {
      await saveAddress({
        user_id: user!.id,
        address_text: addressText,
        latitude: markerPosition.latitude,
        longitude: markerPosition.longitude,
        address_type: addressType,
      });
      
      Alert.alert('نجح', 'تم حفظ العنوان بنجاح');
      router.back();
    } catch (error: any) {
      Alert.alert('خطأ', error.response?.data?.detail || 'فشل حفظ العنوان');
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
        <Text style={styles.title}>إضافة عنوان</Text>
        <View style={{ width: 40 }} />
      </View>

      <View style={styles.mapContainer}>
        {Platform.OS !== 'web' ? (
          <>
            <MapView
              style={styles.map}
              region={region}
              onPress={(e) => setMarkerPosition(e.nativeEvent.coordinate)}
            >
              <Marker
                coordinate={markerPosition}
                draggable
                onDragEnd={(e) => setMarkerPosition(e.nativeEvent.coordinate)}
              >
                <View style={styles.markerContainer}>
                  <Ionicons name="location" size={40} color="#EF4444" />
                </View>
              </Marker>
            </MapView>
            
            <TouchableOpacity
              style={styles.currentLocationButton}
              onPress={getCurrentLocation}
            >
              <Ionicons name="locate" size={24} color="#8B5CF6" />
            </TouchableOpacity>
          </>
        ) : (
          <View style={styles.webMapPlaceholder}>
            <Ionicons name="map" size={64} color="#8B5CF6" />
            <Text style={styles.webMapText}>الخريطة متاحة على تطبيق الجوال</Text>
            <Text style={styles.webMapSubtext}>
              افتح التطبيق على هاتفك لاستخدام الخريطة
            </Text>
          </View>
        )}
      </View>

      <View style={styles.formContainer}>
        <Text style={styles.label}>نوع العنوان:</Text>
        <View style={styles.typeButtons}>
          <TouchableOpacity
            style={[
              styles.typeButton,
              addressType === 'home' && styles.typeButtonActive,
            ]}
            onPress={() => setAddressType('home')}
          >
            <Ionicons
              name="home"
              size={24}
              color={addressType === 'home' ? '#8B5CF6' : '#6B7280'}
            />
            <Text
              style={[
                styles.typeButtonText,
                addressType === 'home' && styles.typeButtonTextActive,
              ]}
            >
              المنزل
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.typeButton,
              addressType === 'shop' && styles.typeButtonActive,
            ]}
            onPress={() => setAddressType('shop')}
          >
            <Ionicons
              name="storefront"
              size={24}
              color={addressType === 'shop' ? '#8B5CF6' : '#6B7280'}
            />
            <Text
              style={[
                styles.typeButtonText,
                addressType === 'shop' && styles.typeButtonTextActive,
              ]}
            >
              المحل
            </Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.label}>وصف العنوان:</Text>
        <TextInput
          style={styles.input}
          placeholder="مثال: شارع الرئيسي، بالقرب من المسجد"
          placeholderTextColor="#6B7280"
          value={addressText}
          onChangeText={setAddressText}
          multiline
        />

        <View style={styles.coordinatesBox}>
          <Text style={styles.coordinatesLabel}>الإحداثيات:</Text>
          <Text style={styles.coordinatesText}>
            {markerPosition.latitude.toFixed(6)}, {markerPosition.longitude.toFixed(6)}
          </Text>
        </View>

        <TouchableOpacity
          style={[styles.saveButton, loading && styles.saveButtonDisabled]}
          onPress={handleSaveAddress}
          disabled={loading}
        >
          <Ionicons name="checkmark-circle" size={24} color="#fff" />
          <Text style={styles.saveButtonText}>
            {loading ? 'جاري الحفظ...' : 'حفظ العنوان'}
          </Text>
        </TouchableOpacity>
      </View>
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
  mapContainer: {
    height: 250,
    position: 'relative',
  },
  map: {
    flex: 1,
  },
  markerContainer: {
    alignItems: 'center',
  },
  currentLocationButton: {
    position: 'absolute',
    bottom: 16,
    right: 16,
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  },
  formContainer: {
    flex: 1,
    padding: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 12,
  },
  typeButtons: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 24,
  },
  typeButton: {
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
  typeButtonActive: {
    borderColor: '#8B5CF6',
    backgroundColor: '#8B5CF6' + '20',
  },
  typeButtonText: {
    fontSize: 16,
    color: '#6B7280',
    fontWeight: '600',
  },
  typeButtonTextActive: {
    color: '#8B5CF6',
  },
  input: {
    backgroundColor: '#1F2937',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#374151',
    padding: 16,
    color: '#fff',
    fontSize: 16,
    minHeight: 80,
    textAlignVertical: 'top',
    marginBottom: 16,
  },
  coordinatesBox: {
    backgroundColor: '#1F2937',
    padding: 16,
    borderRadius: 12,
    marginBottom: 24,
  },
  coordinatesLabel: {
    fontSize: 14,
    color: '#9CA3AF',
    marginBottom: 4,
  },
  coordinatesText: {
    fontSize: 16,
    color: '#10B981',
    fontWeight: 'bold',
  },
  saveButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    backgroundColor: '#8B5CF6',
    paddingVertical: 16,
    borderRadius: 12,
    shadowColor: '#8B5CF6',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 6,
  },
  saveButtonDisabled: {
    opacity: 0.6,
  },
  saveButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
  },
  webMapPlaceholder: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#1F2937',
    gap: 16,
    padding: 24,
  },
  webMapText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
  },
  webMapSubtext: {
    fontSize: 14,
    color: '#9CA3AF',
    textAlign: 'center',
  },
});
