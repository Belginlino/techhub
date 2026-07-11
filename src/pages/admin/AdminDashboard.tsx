import React, { useEffect, useState } from 'react';
import { dbFetchAnalytics, AnalyticsData } from '../../services/db';
import { toast } from 'react-hot-toast';
import { 
  FiDollarSign, 
  FiShoppingBag, 
  FiBox, 
  FiUsers, 
  FiActivity, 
  FiTrendingUp 
} from 'react-icons/fi';

export const AdminDashboard: React.FC = () => {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadAnalytics = async () => {
      setLoading(true);
      try {
        const stats = await dbFetchAnalytics();
        setData(stats);
      } catch (err) {
        console.error(err);
        toast.error("Failed to load dashboard statistics.");
      } finally {
        setLoading(false);
      }
    };
    loadAnalytics();
  }, []);

  if (loading) {
    return (
      <div className="space-y-8 animate-pulse">
        <div className="h-8 w-48 bg-slate-200 dark:bg-slate-800 rounded-lg" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map(idx => (
            <div key={idx} className="h-28 bg-slate-100 dark:bg-slate-800/40 rounded-2xl" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 h-[300px] bg-slate-100 dark:bg-slate-800/40 rounded-2xl" />
          <div className="h-[300px] bg-slate-100 dark:bg-slate-800/40 rounded-2xl" />
        </div>
      </div>
    );
  }

  if (!data) return null;

  const cardItems = [
    { name: 'Total Revenue', value: `$${data.totalSales.toLocaleString()}`, desc: 'Total sales across orders', icon: FiDollarSign, color: 'bg-emerald-500' },
    { name: 'Order Volume', value: data.totalOrders, desc: 'Fulfillment order log size', icon: FiShoppingBag, color: 'bg-blue-500' },
    { name: 'Catalog Size', value: data.totalProducts, desc: 'Active products listing', icon: FiBox, color: 'bg-amber-500' },
    { name: 'Active Customers', value: data.totalCustomers, desc: 'Registered shopping profiles', icon: FiUsers, color: 'bg-indigo-500' },
  ];

  const salesByCatEntries = Object.entries(data.salesByCategory || {});

  return (
    <div className="space-y-8">
      
      {/* Title */}
      <div className="space-y-1">
        <h1 className="text-2xl font-black tracking-tight">System Performance Metrics</h1>
        <p className="text-sm text-slate-400">Manage order volumes and check real-time business health statistics.</p>
      </div>

      {/* Metrics Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
        {cardItems.map((card) => {
          const Icon = card.icon;
          return (
            <div 
              key={card.name}
              className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-105 dark:border-slate-750/80 shadow-premium flex items-center justify-between transition-colors"
            >
              <div className="space-y-2">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">{card.name}</span>
                <p className="text-2xl font-extrabold text-slate-900 dark:text-white leading-none">{card.value}</p>
                <p className="text-[10px] text-slate-450 leading-none">{card.desc}</p>
              </div>
              <div className={`w-10 h-10 rounded-xl ${card.color} text-white flex items-center justify-center shadow-md`}>
                <Icon className="w-5 h-5" />
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Sales by Category bar chart */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-800 p-6 rounded-2xl border border-slate-105 dark:border-slate-750/80 shadow-premium transition-colors space-y-6">
          <h3 className="text-sm font-bold text-slate-850 dark:text-white uppercase tracking-wider flex items-center gap-1.5 border-b border-slate-100 dark:border-slate-700 pb-3">
            <FiTrendingUp className="text-emerald-500" /> Sales By Category
          </h3>

          {salesByCatEntries.length > 0 ? (
            <div className="space-y-4">
              {salesByCatEntries.map(([cat, val]) => {
                // Find percentage
                const pct = data.totalSales > 0 ? Math.round((val / data.totalSales) * 100) : 0;
                return (
                  <div key={cat} className="space-y-1">
                    <div className="flex justify-between text-xs font-semibold text-slate-650 dark:text-slate-350">
                      <span>{cat}</span>
                      <span>${val.toLocaleString()} ({pct}%)</span>
                    </div>
                    <div className="w-full h-2 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                      <div className="h-full bg-primary-DEFAULT rounded-full" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-xs text-slate-400 italic">No sales tracked yet.</p>
          )}
        </div>

        {/* Recent orders feed */}
        <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-slate-105 dark:border-slate-750/80 shadow-premium transition-colors space-y-6">
          <h3 className="text-sm font-bold text-slate-850 dark:text-white uppercase tracking-wider flex items-center gap-1.5 border-b border-slate-100 dark:border-slate-700 pb-3">
            <FiActivity className="text-primary-DEFAULT" /> Live Order Stream
          </h3>

          {data.recentActivity.length > 0 ? (
            <div className="space-y-4 max-h-[320px] overflow-y-auto pr-1">
              {data.recentActivity.map((act) => (
                <div key={act.id} className="flex gap-2.5 items-start text-xs border-b border-slate-50 dark:border-slate-750 pb-3 last:border-none last:pb-0">
                  <span className="w-2 h-2 rounded-full bg-primary-DEFAULT shrink-0 mt-1" />
                  <div className="space-y-0.5">
                    <p className="font-semibold">{act.title}</p>
                    <p className="text-[10px] text-slate-400">{new Date(act.timestamp).toLocaleString()}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-slate-400 italic">No activity logged.</p>
          )}
        </div>

      </div>

    </div>
  );
};
export default AdminDashboard;
