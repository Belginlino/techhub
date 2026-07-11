import React, { useEffect, useState } from 'react';
import { dbFetchCoupons, dbCreateCoupon, dbDeleteCoupon } from '../../services/db';
import { Coupon } from '../../redux/slices/cartSlice';
import { toast } from 'react-hot-toast';
import { FiPlus, FiTrash2, FiTag, FiPercent, FiX, FiCheck } from 'react-icons/fi';

export const AdminCoupons: React.FC = () => {
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);

  // Form details
  const [code, setCode] = useState('');
  const [discountType, setDiscountType] = useState<'percentage' | 'fixed'>('percentage');
  const [value, setValue] = useState(0);
  const [minPurchase, setMinPurchase] = useState(0);

  useEffect(() => {
    loadCoupons();
  }, []);

  const loadCoupons = async () => {
    setLoading(true);
    try {
      const dbC = await dbFetchCoupons();
      setCoupons(dbC);
    } catch (err) {
      toast.error("Failed to load discount coupons.");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim() || value <= 0 || minPurchase < 0) {
      toast.error("Please enter a valid coupon code and discounts values.");
      return;
    }

    const payload: Coupon = {
      code: code.toUpperCase().trim(),
      discountType,
      value,
      minPurchase
    };

    setLoading(true);
    try {
      await dbCreateCoupon(payload);
      toast.success("Coupon voucher created!");
      setShowForm(false);
      
      // Reset form
      setCode('');
      setValue(0);
      setMinPurchase(0);
      
      loadCoupons();
    } catch (err) {
      toast.error("Failed to create coupon.");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (couponCode: string) => {
    const confirm = window.confirm(`Are you sure you want to delete coupon voucher: ${couponCode}?`);
    if (!confirm) return;

    try {
      await dbDeleteCoupon(couponCode);
      toast.success("Coupon deleted.");
      loadCoupons();
    } catch (err) {
      toast.error("Delete failed.");
    }
  };

  if (loading && coupons.length === 0) {
    return (
      <div className="space-y-6 animate-pulse py-6">
        <div className="h-8 w-48 bg-slate-205 dark:bg-slate-800 rounded-lg" />
        <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
          {[1, 2, 3].map(idx => (
            <div key={idx} className="h-32 bg-slate-100 dark:bg-slate-800/40 rounded-2xl" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      
      {/* Title */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-700 pb-4">
        <div>
          <h1 className="text-2xl font-black">Coupons Voucher Management</h1>
          <p className="text-sm text-slate-400">Launch marketing campaigns, specify minimum totals, and delete active discounts.</p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-primary-DEFAULT hover:bg-primary-dark text-white rounded-xl text-xs font-bold cursor-pointer transition-all shadow-md shadow-primary-light/10 animate-pulse"
        >
          <FiPlus /> New Coupon
        </button>
      </div>

      {/* Coupon form */}
      {showForm && (
        <form onSubmit={handleSubmit} className="p-5 bg-white dark:bg-slate-800 rounded-2xl border border-slate-105 dark:border-slate-750/80 shadow-premium max-w-xl space-y-4 text-xs font-semibold">
          <div className="flex items-center justify-between border-b pb-2">
            <h3 className="text-sm font-bold text-slate-850 dark:text-white">Create Promotional Voucher</h3>
            <button type="button" onClick={() => setShowForm(false)} className="p-1 hover:bg-slate-50 dark:hover:bg-slate-700 rounded"><FiX className="w-4 h-4" /></button>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase">Coupon Code</label>
              <input
                type="text"
                required
                placeholder="e.g. MEGA50"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                className="w-full h-9 px-3 border border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-900 rounded-lg uppercase"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase">Discount Type</label>
              <select
                value={discountType}
                onChange={(e) => setDiscountType(e.target.value as any)}
                className="w-full h-9 px-3 border border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-900 rounded-lg text-xs"
              >
                <option value="percentage">Percentage (%)</option>
                <option value="fixed">Fixed Flat ($)</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase">Discount Value</label>
              <input
                type="number"
                required
                value={value}
                onChange={(e) => setValue(parseFloat(e.target.value) || 0)}
                className="w-full h-9 px-3 border border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-900 rounded-lg"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase">Min Purchase Limit ($)</label>
              <input
                type="number"
                required
                value={minPurchase}
                onChange={(e) => setMinPurchase(parseFloat(e.target.value) || 0)}
                className="w-full h-9 px-3 border border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-900 rounded-lg"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full h-10 bg-primary-DEFAULT hover:bg-primary-dark text-white rounded-xl font-bold flex items-center justify-center gap-1.5 shadow-md shadow-primary-light/10"
          >
            <FiCheck /> Create Coupon
          </button>
        </form>
      )}

      {/* Grid List */}
      {coupons.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {coupons.map((coupon) => (
            <div 
              key={coupon.code}
              className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-105 dark:border-slate-750/80 shadow-premium transition-colors relative space-y-3"
            >
              <button
                onClick={() => handleDelete(coupon.code)}
                className="absolute right-4 top-4 p-1.5 rounded-lg border border-slate-100 hover:bg-red-50 text-red-500"
              >
                <FiTrash2 className="w-4 h-4" />
              </button>

              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-primary-DEFAULT/10 text-primary-DEFAULT flex items-center justify-center">
                  <FiTag className="w-4.5 h-4.5" />
                </div>
                <span className="font-extrabold text-sm text-slate-850 dark:text-white uppercase tracking-wider">{coupon.code}</span>
              </div>

              <div className="space-y-1 text-xs text-slate-500">
                <p>
                  Discount: <span className="font-bold text-slate-800 dark:text-white">
                    {coupon.discountType === 'percentage' ? `${coupon.value}%` : `$${coupon.value}`}
                  </span>
                </p>
                <p>Minimum purchase threshold: <span className="font-bold">${coupon.minPurchase}</span></p>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-sm text-slate-400 italic">No coupons found. Launch campaigns to drive customer conversions.</p>
      )}

    </div>
  );
};
export default AdminCoupons;
