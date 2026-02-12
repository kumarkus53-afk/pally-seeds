
import React from 'react';
import { Godown, Product, Transaction } from '../types';
import { Package, Warehouse, ArrowUpRight, ArrowDownLeft, TrendingUp } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

interface DashboardProps {
  godowns: Godown[];
  products: Product[];
  transactions: Transaction[];
}

const Dashboard: React.FC<DashboardProps> = ({ godowns, products, transactions }) => {
  const stats = React.useMemo(() => {
    const totalIn = transactions.filter(t => t.type === 'IN').reduce((acc, t) => acc + t.quantity, 0);
    const totalOut = transactions.filter(t => t.type === 'OUT').reduce((acc, t) => acc + t.quantity, 0);
    return {
      godowns: godowns.length,
      products: products.length,
      stockIn: totalIn,
      stockOut: totalOut,
      balance: totalIn - totalOut
    };
  }, [godowns, products, transactions]);

  const chartData = React.useMemo(() => {
    return godowns.map(g => {
      const gTransactions = transactions.filter(t => t.godownId === g.id);
      const tin = gTransactions.filter(t => t.type === 'IN').reduce((acc, t) => acc + t.quantity, 0);
      const tout = gTransactions.filter(t => t.type === 'OUT').reduce((acc, t) => acc + t.quantity, 0);
      return {
        name: g.name,
        balance: tin - tout
      };
    });
  }, [godowns, transactions]);

  return (
    <div className="space-y-6">
      <header className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900">Dashboard Overview</h1>
        <p className="text-slate-500">Real-time inventory statistics across all godowns.</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Godowns', value: stats.godowns, icon: Warehouse, color: 'blue' },
          { label: 'Total Products', value: stats.products, icon: Package, color: 'indigo' },
          { label: 'Stock IN', value: stats.stockIn, icon: ArrowUpRight, color: 'emerald' },
          { label: 'Current Balance', value: stats.balance, icon: TrendingUp, color: 'amber' },
        ].map((stat, i) => {
          const Icon = stat.icon;
          return (
            <div key={i} className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
              <div className={`p-3 rounded-lg bg-${stat.color}-50 text-${stat.color}-600`}>
                <Icon size={24} />
              </div>
              <div>
                <p className="text-sm font-medium text-slate-500">{stat.label}</p>
                <p className="text-2xl font-bold text-slate-900">{stat.value.toLocaleString()}</p>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <h2 className="text-lg font-bold mb-6 text-slate-900">Godown Distribution</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#fff', borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                />
                <Bar dataKey="balance" radius={[4, 4, 0, 0]}>
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={['#3b82f6', '#6366f1', '#10b981', '#f59e0b'][index % 4]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <h2 className="text-lg font-bold mb-4 text-slate-900">Recent Activity</h2>
          <div className="space-y-4">
            {transactions.slice(-5).reverse().map((t, i) => (
              <div key={t.id} className="flex items-center justify-between p-3 rounded-lg bg-slate-50 text-sm">
                <div className="flex items-center gap-3">
                  <div className={`p-1.5 rounded-full ${t.type === 'IN' ? 'bg-emerald-100 text-emerald-600' : 'bg-rose-100 text-rose-600'}`}>
                    {t.type === 'IN' ? <ArrowUpRight size={14} /> : <ArrowDownLeft size={14} />}
                  </div>
                  <div>
                    <p className="font-semibold text-slate-900">
                      {products.find(p => p.id === t.productId)?.name || 'Product'}
                    </p>
                    <p className="text-slate-500 text-xs">Lot: {t.lotNumber}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className={`font-bold ${t.type === 'IN' ? 'text-emerald-600' : 'text-rose-600'}`}>
                    {t.type === 'IN' ? '+' : '-'}{t.quantity}
                  </p>
                  <p className="text-slate-400 text-[10px]">{t.date}</p>
                </div>
              </div>
            ))}
            {transactions.length === 0 && (
              <div className="text-center py-12 text-slate-400 italic">No recent activity</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
