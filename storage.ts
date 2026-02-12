
import { Godown, Product, Transaction, User } from './types.ts';

const STORAGE_KEYS = {
  GODOWNS: 'gm_godowns',
  PRODUCTS: 'gm_products',
  TRANSACTIONS: 'gm_transactions',
  USERS: 'gm_users',
  CURRENT_USER: 'gm_current_user'
};

const DEFAULT_USERS: User[] = [
  { id: '1', username: 'admin', role: 'ADMIN', name: 'System Admin' },
  { id: '2', username: 'staff', role: 'STAFF', name: 'Warehouse Staff' }
];

export const storage = {
  getGodowns: (): Godown[] => JSON.parse(localStorage.getItem(STORAGE_KEYS.GODOWNS) || '[]'),
  saveGodowns: (data: Godown[]) => localStorage.setItem(STORAGE_KEYS.GODOWNS, JSON.stringify(data)),
  
  getProducts: (): Product[] => JSON.parse(localStorage.getItem(STORAGE_KEYS.PRODUCTS) || '[]'),
  saveProducts: (data: Product[]) => localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(data)),
  
  getTransactions: (): Transaction[] => JSON.parse(localStorage.getItem(STORAGE_KEYS.TRANSACTIONS) || '[]'),
  saveTransactions: (data: Transaction[]) => localStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(data)),
  
  getUsers: (): User[] => {
    const users = localStorage.getItem(STORAGE_KEYS.USERS);
    if (!users) {
      localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(DEFAULT_USERS));
      return DEFAULT_USERS;
    }
    return JSON.parse(users);
  },
  
  getCurrentUser: (): User | null => {
    const user = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
    return user ? JSON.parse(user) : null;
  },
  setCurrentUser: (user: User | null) => {
    if (user) localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(user));
    else localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
  }
};
