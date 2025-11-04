import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity, Alert, ActivityIndicator, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useUserStore } from '../../store/userStore';
import * as ImagePicker from 'expo-image-picker';
import axios from 'axios';
import { router } from 'expo-router';

const EXPO_BACKEND_URL = process.env.EXPO_PUBLIC_API_URL || '';

const CATEGORIES = [
  { id: 'food', label: 'طعام', icon: 'fast-food' },
  { id: 'electronics_new', label: 'إلكترونيات جديدة', icon: 'phone-portrait' },
  { id: 'electronics_used', label: 'إلكترونيات مستعملة', icon: 'phone-portrait-outline' },
  { id: 'home', label: 'منتجات منزلية', icon: 'home' },
];

export default function AddProduct() {
  const user = useUserStore((state: any) => state.user);
  const [loading, setLoading] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [quantity, setQuantity] = useState('1');
  const [category, setCategory] = useState('food');
  const [countryOfOrigin, setCountryOfOrigin] = useState('');
  const [conditionDetails, setConditionDetails] = useState('');
  const [images, setImages] = useState<string[]>([]);

  const pickImages = async () => {
    if (images.length >= 10) {
      Alert.alert('خطأ', 'الحد الأقصى 10 صور');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsMultipleSelection: true,
      quality: 0.7,
      base64: true,
    });

    if (!result.canceled && result.assets) {
      const newImages = result.assets.slice(0, 10 - images.length).map(
        asset => `data:image/jpeg;base64,${asset.base64}`
      );
      setImages([...images, ...newImages]);
    }
  };

  const removeImage = (index: number) => {
    setImages(images.filter((_, i) => i !== index));
  };

  const handleSubmit = async () => {
    if (!title || !description || !price || !quantity) {
      Alert.alert('خطأ', 'يرجى ملء جميع الحقول المطلوبة');
      return;
    }

    if (category === 'electronics_used' && !conditionDetails) {
      Alert.alert('خطأ', 'يجب ذكر حالة المنتج للإلكترونيات المستعملة');
      return;
    }

    try {
      setLoading(true);
      await axios.post(`${EXPO_BACKEND_URL}/api/products`, {
        merchant_id: user.id,
        title,
        description,
        category,
        price: parseFloat(price),
        quantity: parseInt(quantity),
        images,
        country_of_origin: countryOfOrigin || null,
        condition_details: conditionDetails || null,
      });

      Alert.alert('نجاح', 'تم إضافة المنتج بنجاح', [
        {
          text: 'حسناً',
          onPress: () => {
            // Reset form
            setTitle('');
            setDescription('');
            setPrice('');
            setQuantity('1');
            setImages([]);
            setCountryOfOrigin('');
            setConditionDetails('');
            router.push('/(merchant)/my-products');
          },
        },
      ]);
    } catch (error) {
      console.error('Error adding product:', error);
      Alert.alert('خطأ', 'فشل في إضافة المنتج');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.form}>
        <Text style={styles.label}>عنوان المنتج *</Text>
        <TextInput
          style={styles.input}
          value={title}
          onChangeText={setTitle}
          placeholder="أدخل اسم المنتج"
          placeholderTextColor="#9CA3AF"
        />

        <Text style={styles.label}>الفئة *</Text>
        <View style={styles.categoryGrid}>
          {CATEGORIES.map(cat => (
            <TouchableOpacity
              key={cat.id}
              style={[
                styles.categoryCard,
                category === cat.id && styles.categoryCardActive,
              ]}
              onPress={() => setCategory(cat.id)}
            >
              <Ionicons 
                name={cat.icon as any} 
                size={24} 
                color={category === cat.id ? '#3B82F6' : '#6B7280'} 
              />
              <Text style={[
                styles.categoryLabel,
                category === cat.id && styles.categoryLabelActive,
              ]}>
                {cat.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.label}>الوصف *</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          value={description}
          onChangeText={setDescription}
          placeholder="وصف تفصيلي للمنتج"
          placeholderTextColor="#9CA3AF"
          multiline
          numberOfLines={4}
        />

        <View style={styles.row}>
          <View style={styles.halfInput}>
            <Text style={styles.label}>السعر (OMR) *</Text>
            <TextInput
              style={styles.input}
              value={price}
              onChangeText={setPrice}
              placeholder="0.00"
              placeholderTextColor="#9CA3AF"
              keyboardType="numeric"
            />
          </View>

          <View style={styles.halfInput}>
            <Text style={styles.label}>الكمية *</Text>
            <TextInput
              style={styles.input}
              value={quantity}
              onChangeText={setQuantity}
              placeholder="1"
              placeholderTextColor="#9CA3AF"
              keyboardType="numeric"
            />
          </View>
        </View>

        {(category === 'electronics_new' || category === 'electronics_used') && (
          <View>
            <Text style={styles.label}>بلد المنشأ</Text>
            <TextInput
              style={styles.input}
              value={countryOfOrigin}
              onChangeText={setCountryOfOrigin}
              placeholder="مثال: الصين، أمريكا"
              placeholderTextColor="#9CA3AF"
            />
          </View>
        )}

        {category === 'electronics_used' && (
          <View>
            <Text style={styles.label}>حالة المنتج *</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              value={conditionDetails}
              onChangeText={setConditionDetails}
              placeholder="اذكر جميع العيوب والمشاكل (مهم جداً!)"
              placeholderTextColor="#9CA3AF"
              multiline
              numberOfLines={3}
            />
          </View>
        )}

        <Text style={styles.label}>صور المنتج (حتى 10 صور)</Text>
        <TouchableOpacity style={styles.imagePicker} onPress={pickImages}>
          <Ionicons name="images" size={32} color="#3B82F6" />
          <Text style={styles.imagePickerText}>اختر صور</Text>
          <Text style={styles.imageCount}>{images.length} / 10</Text>
        </TouchableOpacity>

        {images.length > 0 && (
          <View style={styles.imageGrid}>
            {images.map((img, index) => (
              <View key={index} style={styles.imagePreview}>
                <Image source={{ uri: img }} style={styles.image} />
                <TouchableOpacity
                  style={styles.removeImageButton}
                  onPress={() => removeImage(index)}
                >
                  <Ionicons name="close-circle" size={24} color="#EF4444" />
                </TouchableOpacity>
              </View>
            ))}
          </View>
        )}

        <TouchableOpacity
          style={[styles.submitButton, loading && styles.submitButtonDisabled]}
          onPress={handleSubmit}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.submitButtonText}>نشر المنتج</Text>
          )}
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
  form: {
    padding: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
    marginTop: 12,
  },
  input: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    color: '#111827',
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  row: {
    flexDirection: 'row',
    gap: 12,
  },
  halfInput: {
    flex: 1,
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 8,
  },
  categoryCard: {
    width: '47%',
    padding: 12,
    backgroundColor: '#fff',
    borderWidth: 2,
    borderColor: '#E5E7EB',
    borderRadius: 8,
    alignItems: 'center',
    gap: 4,
  },
  categoryCardActive: {
    borderColor: '#3B82F6',
    backgroundColor: '#EFF6FF',
  },
  categoryLabel: {
    fontSize: 12,
    color: '#6B7280',
    textAlign: 'center',
  },
  categoryLabelActive: {
    color: '#3B82F6',
    fontWeight: '600',
  },
  imagePicker: {
    backgroundColor: '#fff',
    borderWidth: 2,
    borderColor: '#3B82F6',
    borderRadius: 8,
    borderStyle: 'dashed',
    padding: 32,
    alignItems: 'center',
    gap: 8,
  },
  imagePickerText: {
    fontSize: 16,
    color: '#3B82F6',
    fontWeight: '600',
  },
  imageCount: {
    fontSize: 14,
    color: '#6B7280',
  },
  imageGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 12,
  },
  imagePreview: {
    width: '31%',
    aspectRatio: 1,
    position: 'relative',
  },
  image: {
    width: '100%',
    height: '100%',
    borderRadius: 8,
  },
  removeImageButton: {
    position: 'absolute',
    top: -8,
    right: -8,
    backgroundColor: '#fff',
    borderRadius: 12,
  },
  submitButton: {
    backgroundColor: '#3B82F6',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 24,
    marginBottom: 32,
  },
  submitButtonDisabled: {
    backgroundColor: '#9CA3AF',
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});