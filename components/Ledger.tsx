
import React, { useState, useMemo } from 'react';
import { Godown, Product, Transaction } from '../types.ts';
import { Search, Filter, Download, Calendar, Tag, ArrowUpRight, ArrowDownLeft, FileText, Calculator } from 'lucide-react';
import { exportLedgerToPDF } from '../utils/pdfExport.ts';

interface LedgerProps {
  godowns: Godown[];
  products: Product[];
  transactions: Transaction[];
}

const Ledger: React.FC<LedgerProps> = ({ godowns, products, transactions }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [selectedGodown, setSelectedGodown] = useState('');
  const [selectedProduct, setSelectedProduct] = useState('');

  // Helper to calculate balance for a specific transaction in its context
  const getBalanceAtTransaction = (targetTransaction: Transaction) => {
    // We assume the original 'transactions' array order is chronological (by entry time)
    // We find all transactions for the same Godown, Product, and Lot
    // that happened before or are this transaction.
    const relevantTransactions = transactions.filter(t => 
      t.godownId === targetTransaction.godownId &&
      t.productId === targetTransaction.productId &&
      t.lotNumber === targetTransaction.lotNumber
    );

    // Find the index of current transaction in the full list to know "time" order
    // In our app, IDs are timestamps, so we can use that for ordering
    const targetTime = parseInt(targetTransaction.id);
    
    return relevantTransactions.reduce((acc, t) => {
      if (parseInt(t.id) <= targetTime) {
        return acc + (t.type === 'IN' ? t.quantity : -t.quantity);
      }
      return acc;
    }, 0);
  };

  const filteredTransactions = useMemo(() => {
    return transactions.filter(t => {
      const gMatch = !selectedGodown || t.godownId === selectedGodown;
      const pMatch = !selectedProduct || t.productId === selectedProduct;
      const searchMatch = !searchTerm || 
        t.lotNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
        products.find(p => p.id === t.productId)?.name.toLowerCase().includes(searchTerm.toLowerCase());
      
      const dateMatch = (!startDate || t.date >= startDate) && (!endDate || t.date <= endDate);
      
      return gMatch && pMatch && searchMatch && dateMatch;
    }).sort((a, b) => parseInt(b.id) - parseInt(a.id)); // Sort by ID (entry time) descending
  }, [transactions, selectedGodown, selectedProduct, searchTerm, startDate, endDate, products]);

  const handleExport = () => {
    const title = 'Inventory Ledger Report';
    // We need to pass the calculated balances to the PDF exporter if we want them there too
    // For now, the exporter uses the raw data, let's update it in the next step.
    exportLedgerToPDF(filteredTransactions, godowns, products, title);
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Stock Ledger</h1>
          <p className="text-slate-500">Track and analyze all inventory movements.</p>
        </div>
        <button
          onClick={handleExport}
          className="bg-slate-900 text-white px-6 py-2.5 rounded-xl font-semibold flex items-center justify-center gap-2 hover:bg-slate-800 transition-colors"
        >
          <FileText size={18} /> Export as PDF
        </button>
      </header>

      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input
              type="text"
              placeholder="Search Lot No / Product..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-lg border border-slate-200 outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <select
            value={selectedGodown}
            onChange={(e) => setSelectedGodown(e.target.value)}
            className="w-full px-4 py-2 rounded-lg border border-slate-200 outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">All Godowns</option>
            {godowns.map(g => <option key={g.id} value={g.id}>{g.name}</option>)}
          </select>
          <select
            value={selectedProduct}
            onChange={(e) => setSelectedProduct(e.target.value)}
            className="w-full px-4 py-2 rounded-lg border border-slate-200 outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">All Products</option>
            {products.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
          <div className="flex gap-2">
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full px-2 py-2 rounded-lg border border-slate-200 outline-none text-xs"
            />
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full px-2 py-2 rounded-lg border border-slate-200 outline-none text-xs"
            />
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Date</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Location</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Item Details</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">IN</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">OUT</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">Balance</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Remarks</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredTransactions.map((t) => {
                const godown = godowns.find(g => g.id === t.godownId);
                const product = products.find(p => p.id === t.productId);
                const currentBalance = getBalanceAtTransaction(t);
                
                return (
                  <tr key={t.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 text-slate-600">
                        <Calendar size={14} />
                        <span className="text-sm font-medium">{t.date}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm text-slate-900 font-semibold">{godown?.name}</span>
                    </td>
                    <td className="px-6 py-4">
                      <div>
                        <p className="text-sm font-bold text-slate-900">{product?.name}</p>
                        <p className="text-xs text-slate-500">Lot: <span className="font-mono">{t.lotNumber}</span></p>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      {t.type === 'IN' ? (
                        <div className="flex items-center justify-end gap-1 text-emerald-600 font-bold">
                          <span>{t.quantity.toLocaleString()}</span>
                          <ArrowUpRight size={14} />
                        </div>
                      ) : <span className="text-slate-300">-</span>}
                    </td>
                    <td className="px-6 py-4 text-right">
                      {t.type === 'OUT' ? (
                        <div className="flex items-center justify-end gap-1 text-rose-600 font-bold">
                          <span>{t.quantity.toLocaleString()}</span>
                          <ArrowDownLeft size={14} />
                        </div>
                      ) : <span className="text-slate-300">-</span>}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex flex-col items-end">
                        <span className="text-sm font-bold text-slate-900">{currentBalance.toLocaleString()}</span>
                        <span className="text-[10px] text-slate-400 font-medium">{product?.unit}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-xs text-slate-500 italic">{t.remarks || '---'}</span>
                    </td>
                  </tr>
                );
              })}
              {filteredTransactions.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-slate-400 italic">
                    No matching transactions found for the selected filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Ledger;
