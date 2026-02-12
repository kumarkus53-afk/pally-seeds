
import React, { useState, useEffect } from 'react';
import Layout from './components/Layout.tsx';
import Dashboard from './components/Dashboard.tsx';
import { GodownManager, ProductManager } from './components/InventoryForms.tsx';
import TransactionForm from './components/TransactionForm.tsx';
import Ledger from './components/Ledger.tsx';
import { StockStatus } from './components/StockStatus.tsx';
import { storage } from './storage.ts';
import { User, Godown, Product, Transaction } from './types.ts';
import { LogIn, ShieldCheck, AlertCircle } from 'lucide-react';

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [godowns, setGodowns] = useState<Godown[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  
  // Login states
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');

  useEffect(() => {
    // Initial data load
    const savedUser = storage.getCurrentUser();
    if (savedUser) setUser(savedUser);
    
    setGodowns(storage.getGodowns());
    setProducts(storage.getProducts());
    setTransactions(storage.getTransactions());
  }, []);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const users = storage.getUsers();
    const foundUser = users.find(u => u.username === username.toLowerCase());
    
    // In this demo, password is the same as username
    if (foundUser && password === username) {
      storage.setCurrentUser(foundUser);
      setUser(foundUser);
      setLoginError('');
    } else {
      setLoginError('Invalid credentials. Hint: use admin/admin or staff/staff');
    }
  };

  const handleLogout = () => {
    storage.setCurrentUser(null);
    setUser(null);
  };

  const addGodown = (data: Omit<Godown, 'id'>) => {
    const newList = [...godowns, { ...data, id: Date.now().toString() }];
    setGodowns(newList);
    storage.saveGodowns(newList);
  };

  const deleteGodown = (id: string) => {
    const newList = godowns.filter(g => g.id !== id);
    setGodowns(newList);
    storage.saveGodowns(newList);
  };

  const addProduct = (data: Omit<Product, 'id'>) => {
    const newList = [...products, { ...data, id: Date.now().toString() }];
    setProducts(newList);
    storage.saveProducts(newList);
  };

  const deleteProduct = (id: string) => {
    const newList = products.filter(p => p.id !== id);
    setProducts(newList);
    storage.saveProducts(newList);
  };

  const addTransaction = (data: Omit<Transaction, 'id'>) => {
    const newList = [...transactions, { ...data, id: Date.now().toString() }];
    setTransactions(newList);
    storage.saveTransactions(newList);
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          <div className="bg-white rounded-2xl shadow-2xl overflow-hidden">
            <div className="bg-blue-600 p-8 text-white text-center">
              <ShieldCheck size={48} className="mx-auto mb-4" />
              <h1 className="text-2xl font-bold tracking-tight">GodownMaster Pro</h1>
              <p className="opacity-90">Secure Inventory Management</p>
            </div>
            
            <form onSubmit={handleLogin} className="p-8 space-y-6">
              {loginError && (
                <div className="bg-rose-50 border border-rose-200 text-rose-600 p-3 rounded-lg text-sm flex items-center gap-2">
                  <AlertCircle size={16} />
                  {loginError}
                </div>
              )}
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Username</label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="admin or staff"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Password</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="••••••••"
                  required
                />
              </div>
              <button
                type="submit"
                className="w-full bg-blue-600 text-white py-3 rounded-xl font-bold hover:bg-blue-700 shadow-lg shadow-blue-200 transition-all flex items-center justify-center gap-2"
              >
                <LogIn size={20} /> Sign In
              </button>
            </form>
            
            <div className="p-4 bg-slate-50 text-center text-xs text-slate-400 border-t border-slate-100">
              © 2024 GodownMaster Pro v2.0
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <Layout 
      user={user} 
      onLogout={handleLogout} 
      activeTab={activeTab} 
      setActiveTab={setActiveTab}
    >
      {activeTab === 'dashboard' && (
        <Dashboard godowns={godowns} products={products} transactions={transactions} />
      )}
      {activeTab === 'godowns' && (
        <GodownManager godowns={godowns} onAdd={addGodown} onDelete={deleteGodown} />
      )}
      {activeTab === 'products' && (
        <ProductManager products={products} onAdd={addProduct} onDelete={deleteProduct} />
      )}
      {activeTab === 'transactions' && (
        <TransactionForm 
          godowns={godowns} 
          products={products} 
          transactions={transactions} 
          userId={user.id} 
          onSubmit={addTransaction} 
        />
      )}
      {activeTab === 'stock-status' && (
        <StockStatus godowns={godowns} products={products} transactions={transactions} />
      )}
      {activeTab === 'history' && (
        <Ledger godowns={godowns} products={products} transactions={transactions} />
      )}
    </Layout>
  );
};

export default App;
