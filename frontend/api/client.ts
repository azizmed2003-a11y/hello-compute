import axios from 'axios';
import Constants from 'expo-constants';

const API_URL = Constants.expoConfig?.extra?.EXPO_PUBLIC_BACKEND_URL || process.env.EXPO_PUBLIC_BACKEND_URL;

const api = axios.create({
  baseURL: `${API_URL}/api`,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// User APIs
export const registerUser = async (userData: any) => {
  const response = await api.post('/register', userData);
  return response.data;
};

export const loginUser = async (phone: string) => {
  const response = await api.post('/login', { phone });
  return response.data;
};

export const getUser = async (userId: string) => {
  const response = await api.get(`/user/${userId}`);
  return response.data;
};

// Product APIs
export const createProduct = async (productData: any) => {
  const response = await api.post('/products', productData);
  return response.data;
};

export const getProducts = async (category?: string, merchantId?: string) => {
  const params: any = {};
  if (category) params.category = category;
  if (merchantId) params.merchant_id = merchantId;
  
  const response = await api.get('/products', { params });
  return response.data;
};

export const getProduct = async (productId: string) => {
  const response = await api.get(`/products/${productId}`);
  return response.data;
};

export const deleteProduct = async (productId: string, merchantId: string) => {
  const response = await api.delete(`/products/${productId}`, {
    params: { merchant_id: merchantId }
  });
  return response.data;
};

// Address APIs
export const saveAddress = async (addressData: any) => {
  const response = await api.post('/address', addressData);
  return response.data;
};

export const getUserAddresses = async (userId: string) => {
  const response = await api.get(`/address/${userId}`);
  return response.data;
};

// Transaction & Wallet APIs
export const purchaseProduct = async (buyerId: string, productId: string) => {
  const response = await api.post('/purchase', null, {
    params: { buyer_id: buyerId, product_id: productId }
  });
  return response.data;
};

export const depositToWallet = async (userId: string, amount: number, phoneNumber: string) => {
  const response = await api.post('/wallet/deposit', null, {
    params: { user_id: userId, amount, phone_number: phoneNumber }
  });
  return response.data;
};

export const withdrawFromWallet = async (withdrawalData: any) => {
  const response = await api.post('/wallet/withdraw', withdrawalData);
  return response.data;
};

export const getUserTransactions = async (userId: string) => {
  const response = await api.get(`/transactions/${userId}`);
  return response.data;
};

// Subscription APIs
export const createSubscription = async (userId: string) => {
  const response = await api.post('/subscription', null, {
    params: { user_id: userId }
  });
  return response.data;
};

export const getUserSubscription = async (userId: string) => {
  const response = await api.get(`/subscription/${userId}`);
  return response.data;
};

export default api;
