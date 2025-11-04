import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface User {
  id: string;
  phone: string;
  email?: string;
  full_name: string;
  user_type: 'customer' | 'merchant';
  wallet_balance: number;
}

interface UserStore {
  user: User | null;
  isAuthenticated: boolean;
  setUser: (user: User | null) => void;
  logout: () => void;
  loadUser: () => Promise<void>;
  updateWalletBalance: (balance: number) => void;
}

export const useUserStore = create<UserStore>((set) => ({
  user: null,
  isAuthenticated: false,
  
  setUser: async (user) => {
    if (user) {
      await AsyncStorage.setItem('user', JSON.stringify(user));
      set({ user, isAuthenticated: true });
    } else {
      await AsyncStorage.removeItem('user');
      set({ user: null, isAuthenticated: false });
    }
  },
  
  logout: async () => {
    await AsyncStorage.removeItem('user');
    set({ user: null, isAuthenticated: false });
  },
  
  loadUser: async () => {
    const userStr = await AsyncStorage.getItem('user');
    if (userStr) {
      const user = JSON.parse(userStr);
      set({ user, isAuthenticated: true });
    }
  },
  
  updateWalletBalance: (balance) => {
    set((state) => ({
      user: state.user ? { ...state.user, wallet_balance: balance } : null
    }));
  }
}));
