
import React, { useState, useMemo } from 'react';
import { Godown, Product, Transaction, TransactionType } from '../types';
import { ClipboardList, ArrowUpRight, ArrowDownLeft, AlertCircle } from 'lucide-react';

interface TransactionFormProps {
  godowns: Godown[];
  products: Product[];
  transactions: Transaction[];
  userId: string;
  onSubmit: (transaction: Omit<Transaction, 'id'>) => void;
}

const TransactionForm: React.FC<TransactionFormProps> = ({ godowns, products, transactions, userId, onSubmit }) => {
  const [type, setType] = useState<TransactionType>('IN');
  const [godownId, setGodownId] = useState('');
  const [productId, setProductId] = useState('');
  const [lotNumber, setLotNumber] = useState('');
  const [quantity, setQuantity] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [remarks, setRemarks] = useState('');
  const [error, setError] = useState('');

  const currentBalance = useMemo(() => {
    if (!godownId || !productId || !lotNumber) return 0;
    const lotTransactions = transactions.filter(t => 
      t.godownId === godownId && 
      t.productId === productId && 
      t.lotNumber === lotNumber
    );
    const tin = lotTransactions.filter(t => t.type === 'IN').reduce((acc, t) => acc + t.quantity, 0);
    const tout = lotTransactions.filter(t => t.type === 'OUT').reduce((acc, t) => acc + t.quantity, 0);
    return tin - tout;
  }, [godownId, productId, lotNumber, transactions]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!godownId || !productId || !lotNumber || !quantity) {
      setError('Please fill all required fields.');
      return;
    }

    const qty = parseFloat(quantity);
    if (qty <= 0) {
      setError('Quantity must be greater than zero.');
      return;
    }

    if (type === 'OUT' && qty > currentBalance) {
      setError(`Insufficient stock in lot ${lotNumber}. Available: ${currentBalance}`);
      return;
    }

    onSubmit({
      godownId,
      productId,
      lotNumber,
      quantity: qty,
      type,
      date,
      userId,
      remarks
    });

    // Reset fields except godown and product for faster multi-lot entry
    setLotNumber('');
    setQuantity('');
    setRemarks('');
  };

  return (
    <div className="max-w-3xl mx-auto">
      <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-xl">
        <header className="mb-8 text-center">
          <div className="inline-flex p-3 rounded-full bg-blue-50 text-blue-600 mb-4">
            <ClipboardList size={32} />
          </div>
          <h1 className="text-2xl font-bold text-slate-900">Inventory Transaction</h1>
          <p className="text-slate-500">Record stock movement in or out of godowns.</p>
        </header>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="flex bg-slate-100 p-1 rounded-xl">
            <button
              type="button"
              onClick={() => setType('IN')}
              className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-lg font-bold transition-all ${
                type === 'IN' ? 'bg-white text-emerald-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              <ArrowUpRight size={20} /> STOCK IN
            </button>
            <button
              type="button"
              onClick={() => setType('OUT')}
              className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-lg font-bold transition-all ${
                type === 'OUT' ? 'bg-white text-rose-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              <ArrowDownLeft size={20} /> STOCK OUT
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Select Godown</label>
              <select
                value={godownId}
                onChange={(e) => setGodownId(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none"
                required
              >
                <option value="">-- Choose Godown --</option>
                {godowns.map(g => <option key={g.id} value={g.id}>{g.name}</option>)}
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Select Product</label>
              <select
                value={productId}
                onChange={(e) => setProductId(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none"
                required
              >
                <option value="">-- Choose Product --</option>
                {products.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Lot Number</label>
              <input
                type="text"
                value={lotNumber}
                onChange={(e) => setLotNumber(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none"
                placeholder="e.g. LOT-2023-001"
                required
              />
              {type === 'OUT' && godownId && productId && lotNumber && (
                <p className="mt-1 text-xs font-medium text-slate-500">
                  Available Balance: <span className="text-blue-600 font-bold">{currentBalance}</span>
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Quantity</label>
              <input
                type="number"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none"
                placeholder="0.00"
                step="0.01"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Transaction Date</label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Remarks (Optional)</label>
              <input
                type="text"
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none"
                placeholder="Add notes..."
              />
            </div>
          </div>

          {error && (
            <div className="p-4 bg-rose-50 border border-rose-200 rounded-xl flex items-center gap-3 text-rose-700 text-sm">
              <AlertCircle size={20} />
              <p>{error}</p>
            </div>
          )}

          <button
            type="submit"
            className={`w-full py-4 rounded-xl font-bold text-white shadow-lg transition-transform active:scale-[0.98] ${
              type === 'IN' 
                ? 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-200' 
                : 'bg-rose-600 hover:bg-rose-700 shadow-rose-200'
            }`}
          >
            CONFIRM {type === 'IN' ? 'STOCK IN' : 'STOCK OUT'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default TransactionForm;
