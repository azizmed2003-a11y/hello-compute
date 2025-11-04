import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { getProducts } from '../../api/client';
import { useRouter } from 'expo-router';

const CATEGORIES = [
  { id: 'food', name: 'أغذية', icon: 'fast-food', color: '#10B981' },
  { id: 'electronics_new', name: 'إلكترونيات جديدة', icon: 'phone-portrait', color: '#3B82F6' },
  { id: 'electronics_used', name: 'إلكترونيات مستخدمة', icon: 'laptop', color: '#EF4444' },
  { id: 'home', name: 'منتجات منزلية', icon: 'home', color: '#F59E0B' },
];

export default function Categories() {
  const router = useRouter();
  const [selectedCategory, setSelectedCategory] = useState('food');
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchCategoryProducts(selectedCategory);
  }, [selectedCategory]);

  const fetchCategoryProducts = async (category: string) => {
    setLoading(true);
    try {
      const data = await getProducts(category);
      setProducts(data);
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const renderCategoryButton = ({ item }: any) => (
    <TouchableOpacity
      style={[
        styles.categoryButton,
        selectedCategory === item.id && { ...styles.categoryButtonActive, borderColor: item.color },
      ]}
      onPress={() => setSelectedCategory(item.id)}
    >
      <Ionicons
        name={item.icon as any}
        size={28}
        color={selectedCategory === item.id ? item.color : '#6B7280'}
      />
      <Text
        style={[
          styles.categoryName,
          selectedCategory === item.id && { color: item.color },
        ]}
      >
        {item.name}
      </Text>
    </TouchableOpacity>
  );

  const renderProduct = ({ item }: any) => (
    <TouchableOpacity
      style={styles.productItem}
      onPress={() => router.push(`/product/${item.id}` as any)}
    >
      {item.images && item.images[0] ? (
        <Image source={{ uri: item.images[0] }} style={styles.productImage} />
      ) : (
        <View style={[styles.productImage, styles.noImage]}>
          <Ionicons name="image-outline" size={32} color="#6B7280" />
        </View>
      )}
      <View style={styles.productDetails}>
        <Text style={styles.productTitle}>{item.title}</Text>
        <Text style={styles.productDescription} numberOfLines={2}>
          {item.description}
        </Text>
        <Text style={styles.productPrice}>{item.price} أوقية</Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>الأقسام</Text>
        <Text style={styles.subtitle}>تصفح حسب الفئة</Text>
      </View>

      <FlatList
        data={CATEGORIES}
        renderItem={renderCategoryButton}
        keyExtractor={(item) => item.id}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.categoriesList}
      />

      <FlatList
        data={products}
        renderItem={renderProduct}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.productsList}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="basket-outline" size={64} color="#6B7280" />
            <Text style={styles.emptyText}>لا توجد منتجات في هذا القسم</Text>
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
    paddingBottom: 20,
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
  categoriesList: {
    paddingHorizontal: 20,
    paddingBottom: 20,
    gap: 12,
  },
  categoryButton: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#1F2937',
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderRadius: 16,
    minWidth: 100,
    borderWidth: 2,
    borderColor: '#374151',
  },
  categoryButtonActive: {
    backgroundColor: '#1F2937',
    borderWidth: 2,
  },
  categoryName: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6B7280',
    marginTop: 8,
    textAlign: 'center',
  },
  productsList: {
    paddingHorizontal: 20,
    paddingBottom: 100,
  },
  productItem: {
    flexDirection: 'row',
    backgroundColor: '#1F2937',
    borderRadius: 16,
    marginBottom: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#374151',
  },
  productImage: {
    width: 100,
    height: 100,
    backgroundColor: '#374151',
  },
  noImage: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  productDetails: {
    flex: 1,
    padding: 12,
  },
  productTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 4,
  },
  productDescription: {
    fontSize: 13,
    color: '#9CA3AF',
    marginBottom: 8,
  },
  productPrice: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#10B981',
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
});
