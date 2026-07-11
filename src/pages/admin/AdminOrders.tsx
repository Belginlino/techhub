import React, { useEffect, useState } from 'react';
import { dbFetchAllOrders, dbUpdateOrderStatus } from '../../services/db';
import { Order, TrackingStep } from '../../redux/slices/orderSlice';
import { toast } from 'react-hot-toast';
import { FiCheck, FiTruck, FiCornerDownLeft, FiX, FiEye } from 'react-icons/fi';

export const AdminOrders: React.FC = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeOrder, setActiveOrder] = useState<Order | null>(null);

  useEffect(() => {
    loadOrders();
  }, []);

  const loadOrders = async () => {
    setLoading(true);
    try {
      const ords = await dbFetchAllOrders();
      setOrders(ords);
    } catch (err) {
      toast.error("Failed to load customer orders.");
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (orderId: string, status: Order['status'], note: string) => {
    try {
      const step: TrackingStep = {
        status,
        timestamp: new Date().toISOString(),
        note
      };
      await dbUpdateOrderStatus(orderId, status, step);
      toast.success(`Order updated to status: ${status}`);
      loadOrders();
      
      // Update details view if active
      if (activeOrder && activeOrder.id === orderId) {
        const refreshedOrders = await dbFetchAllOrders();
        const updated = refreshedOrders.find(o => o.id === orderId);
        if (updated) setActiveOrder(updated);
      }
    } catch (err) {
      toast.error("Failed to update status.");
    }
  };

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse py-6">
        <div className="h-8 w-48 bg-slate-205 dark:bg-slate-800 rounded-lg" />
        <div className="h-[300px] bg-slate-100 dark:bg-slate-800/40 rounded-3xl" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      
      {/* Title */}
      <div className="border-b border-slate-200 dark:border-slate-700 pb-4">
        <h1 className="text-2xl font-black">Customer Orders Management</h1>
        <p className="text-sm text-slate-400">Review sales transactions, update tracking statuses, and process cancellations.</p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8 items-start">
        
        {/* Table of Orders */}
        <div className="xl:col-span-2 bg-white dark:bg-slate-800 rounded-2xl border border-slate-105 dark:border-slate-750/80 shadow-premium overflow-hidden transition-colors">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-900 text-slate-405 font-bold border-b border-slate-105 dark:border-slate-700 text-xs">
                  <th className="p-4">Order ID</th>
                  <th className="p-4">Customer</th>
                  <th className="p-4">Price</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                {orders.map((order) => (
                  <tr key={order.id} className="hover:bg-slate-50/40 dark:hover:bg-slate-900/10 transition-colors">
                    <td className="p-4 font-bold text-slate-800 dark:text-white">#{order.id}</td>
                    <td className="p-4">
                      <p className="font-semibold text-xs">{order.shippingAddress.name}</p>
                      <p className="text-[10px] text-slate-400">{new Date(order.createdAt).toLocaleDateString()}</p>
                    </td>
                    <td className="p-4 font-semibold">${order.total.toLocaleString()}</td>
                    <td className="p-4">
                      <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                        order.status === 'delivered' ? 'bg-green-100 text-green-600 dark:bg-green-950/30 dark:text-green-400' :
                        order.status === 'cancelled' ? 'bg-red-100 text-red-600 dark:bg-red-950/30 dark:text-red-400' :
                        'bg-blue-105 text-blue-600 dark:bg-blue-950/30 dark:text-blue-400'
                      }`}>
                        {order.status}
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      <button
                        onClick={() => setActiveOrder(order)}
                        className="inline-flex items-center gap-1 text-xs font-bold text-primary-DEFAULT hover:underline cursor-pointer"
                      >
                        <FiEye /> View details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* View Details Card */}
        {activeOrder && (
          <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-slate-105 dark:border-slate-750/80 shadow-premium transition-colors space-y-5 text-xs relative">
            <button 
              onClick={() => setActiveOrder(null)} 
              className="absolute right-4 top-4 p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-700"
            >
              <FiX className="w-4.5 h-4.5" />
            </button>

            <h3 className="text-sm font-bold border-b border-slate-100 dark:border-slate-700 pb-2">
              Details: Order #{activeOrder.id}
            </h3>

            <div className="space-y-3.5">
              {/* Product items list */}
              <div className="space-y-2">
                <p className="font-bold text-slate-400 uppercase tracking-wider">Items Ordered</p>
                <div className="space-y-2.5 max-h-32 overflow-y-auto pr-1">
                  {activeOrder.items.map((item) => (
                    <div key={item.id} className="flex justify-between">
                      <span className="truncate max-w-[150px] font-semibold">{item.product.title}</span>
                      <span className="font-bold shrink-0">{item.quantity} x ${item.product.price}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Recipient info */}
              <div className="space-y-1 bg-slate-50 dark:bg-slate-900 p-3 rounded-xl border">
                <p className="font-bold">Shipping Address:</p>
                <p>{activeOrder.shippingAddress.name} ({activeOrder.shippingAddress.phone})</p>
                <p className="text-slate-500">{activeOrder.shippingAddress.streetAddress}, {activeOrder.shippingAddress.city}, {activeOrder.shippingAddress.state} - {activeOrder.shippingAddress.zipCode}</p>
              </div>

              {/* Financial stats */}
              <div className="space-y-1 border-t pt-2 text-slate-600 dark:text-slate-350">
                <div className="flex justify-between">
                  <span>Subtotal:</span>
                  <span>${activeOrder.subtotal}</span>
                </div>
                <div className="flex justify-between font-bold text-slate-800 dark:text-white">
                  <span>Total Bill:</span>
                  <span>${activeOrder.total}</span>
                </div>
                <div className="flex justify-between">
                  <span>Payment status:</span>
                  <span className="font-bold uppercase text-[10px] text-amber-600">{activeOrder.paymentStatus}</span>
                </div>
              </div>

              {/* Status Update Actions */}
              {activeOrder.status !== 'cancelled' && activeOrder.status !== 'delivered' && (
                <div className="space-y-2 pt-2 border-t">
                  <p className="font-bold text-slate-400 uppercase tracking-wider">Update Shipping Milestone</p>
                  
                  <div className="flex flex-col gap-2">
                    {activeOrder.status === 'placed' && (
                      <button
                        onClick={() => handleUpdateStatus(activeOrder.id, 'confirmed', 'Order confirmed by Admin. Stock is packed.')}
                        className="w-full h-9 bg-primary-DEFAULT hover:bg-primary-dark text-white rounded-lg font-bold flex items-center justify-center gap-1"
                      >
                        <FiCheck className="w-4 h-4" /> Confirm Order
                      </button>
                    )}
                    
                    {activeOrder.status === 'confirmed' && (
                      <button
                        onClick={() => handleUpdateStatus(activeOrder.id, 'shipped', 'Order handed over to shipping carrier. Tracking is live.')}
                        className="w-full h-9 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-bold flex items-center justify-center gap-1"
                      >
                        <FiTruck className="w-4 h-4" /> Ship Package
                      </button>
                    )}

                    {activeOrder.status === 'shipped' && (
                      <button
                        onClick={() => handleUpdateStatus(activeOrder.id, 'delivered', 'Order successfully signed for at destination.')}
                        className="w-full h-9 bg-green-600 hover:bg-green-700 text-white rounded-lg font-bold flex items-center justify-center gap-1"
                      >
                        <FiCheck className="w-4 h-4" /> Mark Delivered
                      </button>
                    )}

                    <button
                      onClick={() => handleUpdateStatus(activeOrder.id, 'cancelled', 'Order cancelled by Admin. Refund initiated.')}
                      className="w-full h-9 bg-red-50 hover:bg-red-100 border border-red-200 text-red-500 rounded-lg font-bold flex items-center justify-center gap-1"
                    >
                      <FiX className="w-4 h-4" /> Cancel Order (Refund)
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

      </div>

    </div>
  );
};
export default AdminOrders;
