
export type TransactionType = 'IN' | 'OUT';

export interface User {
  id: string;
  username: string;
  role: 'ADMIN' | 'STAFF';
  name: string;
}

export interface Godown {
  id: string;
  name: string;
  location: string;
}

export interface Product {
  id: string;
  name: string;
  category: string;
  unit: string;
}

export interface Transaction {
  id: string;
  godownId: string;
  productId: string;
  lotNumber: string;
  quantity: number;
  type: TransactionType;
  date: string;
  userId: string;
  remarks?: string;
}

export interface StockSummary {
  godownId: string;
  productId: string;
  lotNumber: string;
  totalIn: number;
  totalOut: number;
  balance: number;
}
