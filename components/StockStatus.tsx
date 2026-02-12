
import React, { useState, useMemo } from 'react';
import { Godown, Product, Transaction, StockSummary } from '../types.ts';
import { Search, Boxes, FileText, PackageCheck, AlertTriangle, Hash } from 'lucide-react';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

interface StockStatusProps {
  godowns: Godown[];
  products: Product[];
  transactions: Transaction[];
}

export const StockStatus: React.FC<StockStatusProps> = ({ godowns, products, transactions }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedGodown, setSelectedGodown] = useState('');
  const [lotFilter, setLotFilter] = useState('');

  const stockData = useMemo(() => {
    const summaryMap = new Map<string, StockSummary>();

    transactions.forEach(t => {
      const key = `${t.godownId}-${t.productId}-${t.lotNumber}`;
      const existing = summaryMap.get(key) || {
        godownId: t.godownId,
        productId: t.productId,
        lotNumber: t.lotNumber,
        totalIn: 0,
        totalOut: 0,
        balance: 0
      };

      if (t.type === 'IN') existing.totalIn += t.quantity;
      else existing.totalOut += t.quantity;
      
      existing.balance = existing.totalIn - existing.totalOut;
      summaryMap.set(key, existing);
    });

    return Array.from(summaryMap.values()).filter(item => {
      const godown = godowns.find(g => g.id === item.godownId);
      const product = products.find(p => p.id === item.productId);
      
      const gMatch = !selectedGodown || item.godownId === selectedGodown;
      const lotMatch = !lotFilter || item.lotNumber.toLowerCase().includes(lotFilter.toLowerCase());
      const searchMatch = !searchTerm || 
        product?.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        godown?.name.toLowerCase().includes(searchTerm.toLowerCase());

      return gMatch && lotMatch && searchMatch;
    });
  }, [transactions, godowns, products, searchTerm, selectedGodown, lotFilter]);

  const handleExport = () => {
    const doc = new jsPDF();
    doc.setFontSize(20);
    doc.text('CURRENT STOCK STATUS REPORT', 14, 22);
    doc.setFontSize(10);
    doc.text(`As of: ${new Date().toLocaleString()}`, 14, 30);

    const tableData = stockData.map(item => [
      godowns.find(g => g.id === item.godownId)?.name || 'N/A',
      products.find(p => p.id === item.productId)?.name || 'N/A',
      item.lotNumber,
      item.totalIn.toFixed(2),
      item.totalOut.toFixed(2),
      item.balance.toFixed(2)
    ]);

    autoTable(doc, {
      startY: 40,
      head: [['Godown', 'Product', 'Lot No', 'Total IN', 'Total OUT', 'Balance']],
      body: tableData,
      theme: 'grid',
      headStyles: { fillColor: [30, 41, 59] }
    });

    doc.save(`stock-status-${Date.now()}.pdf`);
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Stock Status by Lot</h1>
          <p className="text-slate-500">Current available balance for every product lot.</p>
        </div>
        <button
          onClick={handleExport}
          className="bg-blue-600 text-white px-6 py-2.5 rounded-xl font-semibold flex items-center justify-center gap-2 hover:bg-blue-700 transition-colors shadow-lg shadow-blue-100"
        >
          <FileText size={18} /> Export Status PDF
        </button>
      </header>

      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input
            type="text"
            placeholder="Search Product or Godown..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div className="relative md:w-1/4">
          <Hash className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input
            type="text"
            placeholder="Filter by Lot No..."
            value={lotFilter}
            onChange={(e) => setLotFilter(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <select
          value={selectedGodown}
          onChange={(e) => setSelectedGodown(e.target.value)}
          className="px-4 py-2.5 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-blue-500 min-w-[180px]"
        >
          <option value="">All Godowns</option>
          {godowns.map(g => <option key={g.id} value={g.id}>{g.name}</option>)}
        </select>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Godown & Lot No</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Product</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">Total In</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">Total Out</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">Current Balance</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {stockData.map((item, idx) => {
                const godown = godowns.find(g => g.id === item.godownId);
                const product = products.find(p => p.id === item.productId);
                const isOutOfStock = item.balance <= 0;

                return (
                  <tr key={idx} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4">
                      <div>
                        <p className="text-sm font-semibold text-slate-900">{godown?.name}</p>
                        <p className="text-xs text-slate-500 font-mono">{item.lotNumber}</p>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <div className="p-1.5 bg-slate-100 rounded text-slate-600">
                          <Boxes size={14} />
                        </div>
                        <span className="text-sm font-medium text-slate-900">{product?.name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right text-sm text-slate-600">{item.totalIn.toLocaleString()}</td>
                    <td className="px-6 py-4 text-right text-sm text-slate-600">{item.totalOut.toLocaleString()}</td>
                    <td className="px-6 py-4 text-right">
                      <span className={`text-sm font-bold ${isOutOfStock ? 'text-rose-600' : 'text-slate-900'}`}>
                        {item.balance.toLocaleString()}
                      </span>
                      <span className="ml-1 text-[10px] text-slate-400 font-medium uppercase">{product?.unit}</span>
                    </td>
                    <td className="px-6 py-4 text-center">
                      {isOutOfStock ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-rose-50 text-rose-600 text-[10px] font-bold uppercase">
                          <AlertTriangle size={12} /> Out of Stock
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-600 text-[10px] font-bold uppercase">
                          <PackageCheck size={12} /> Available
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
              {stockData.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-slate-400 italic">
                    No stock data available for the current selection.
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
