import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { useSearchParams, Link } from 'react-router-dom';
import { RootState } from '../../redux/store';
import { dbFetchUserOrders, dbUpdateOrderStatus } from '../../services/db';
import { Order, TrackingStep } from '../../redux/slices/orderSlice';
import { toast } from 'react-hot-toast';
import { 
  FiShoppingBag, 
  FiCheckCircle, 
  FiFileText, 
  FiPrinter, 
  FiAlertCircle, 
  FiClock, 
  FiMapPin, 
  FiChevronDown, 
  FiChevronUp 
} from 'react-icons/fi';

export const Orders: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const successId = searchParams.get('successId');

  const { user } = useSelector((state: RootState) => state.auth);
  
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    loadOrders();
  }, [user]);

  const loadOrders = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const ords = await dbFetchUserOrders(user.uid);
      setOrders(ords);
      
      // Auto expand success order or first order
      if (successId) {
        setExpandedOrderId(successId);
      } else if (ords.length > 0) {
        setExpandedOrderId(ords[0].id);
      }
    } catch (err) {
      console.error(err);
      toast.error("Failed to load your orders.");
    } finally {
      setLoading(false);
    }
  };

  const handleCancelOrder = async (order: Order) => {
    const confirm = window.confirm("Are you sure you want to cancel this order? Stock will be returned to store inventory.");
    if (!confirm) return;

    try {
      const step: TrackingStep = {
        status: 'cancelled',
        timestamp: new Date().toISOString(),
        note: 'Order cancelled by customer.'
      };
      
      await dbUpdateOrderStatus(order.id, 'cancelled', step);
      toast.success("Order cancelled successfully! Refund initiated.");
      loadOrders();
    } catch (err) {
      toast.error("Failed to cancel order.");
    }
  };

  const toggleExpand = (id: string) => {
    setExpandedOrderId(expandedOrderId === id ? null : id);
  };

  const printInvoice = (order: Order) => {
    const w = window.open('', '_blank');
    if (!w) return;
    w.document.write(`
      <html>
        <head>
          <title>Invoice - ${order.id}</title>
          <style>
            body { font-family: sans-serif; padding: 40px; color: #333; }
            h2 { border-bottom: 2px solid #2563EB; padding-bottom: 10px; color: #2563EB; }
            .meta { display: flex; justify-content: space-between; margin-bottom: 30px; font-size: 14px; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            th, td { border: 1px solid #ddd; padding: 10px; text-align: left; font-size: 14px; }
            th { bg-color: #f5f5f5; }
            .totals { margin-top: 20px; text-align: right; font-size: 14px; }
            .totals p { margin: 5px 0; }
            .footer { margin-top: 50px; font-size: 11px; text-align: center; color: #aaa; }
          </style>
        </head>
        <body onload="window.print()">
          <h2>TECHHUB INVOICE</h2>
          <div class="meta">
            <div>
              <p><strong>Order ID:</strong> ${order.id}</p>
              <p><strong>Order Date:</strong> ${new Date(order.createdAt).toLocaleDateString()}</p>
              <p><strong>Status:</strong> ${order.status.toUpperCase()}</p>
            </div>
            <div>
              <p><strong>Customer Name:</strong> ${order.shippingAddress.name}</p>
              <p><strong>Shipping:</strong> ${order.shippingAddress.streetAddress}, ${order.shippingAddress.city}, ${order.shippingAddress.state} - ${order.shippingAddress.zipCode}</p>
            </div>
          </div>
          <table>
            <thead>
              <tr>
                <th>Item</th>
                <th>Brand</th>
                <th>Price</th>
                <th>Qty</th>
                <th>Total</th>
              </tr>
            </thead>
            <tbody>
              ${order.items.map(item => `
                <tr>
                  <td>${item.product.title}</td>
                  <td>${item.product.brand}</td>
                  <td>$${item.product.price}</td>
                  <td>${item.quantity}</td>
                  <td>$${item.product.price * item.quantity}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
          <div class="totals">
            <p>Subtotal: $${order.subtotal}</p>
            ${order.discountAmount ? `<p>Discount: -$${order.discountAmount}</p>` : ''}
            <p>Shipping: $${order.shipping}</p>
            <p>GST Tax (18%): $${order.tax}</p>
            <p><strong>Total: $${order.total}</strong></p>
          </div>
          <div class="footer">
            <p>Thank you for shopping at TechHub! For any queries support@techhub.com</p>
          </div>
        </body>
      </html>
    `);
    w.document.close();
  };

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse py-8 max-w-4xl mx-auto">
        <div className="h-10 w-48 bg-slate-200 dark:bg-slate-800 rounded-lg" />
        <div className="h-[250px] bg-slate-100 dark:bg-slate-800/40 rounded-3xl" />
        <div className="h-[150px] bg-slate-100 dark:bg-slate-800/40 rounded-3xl" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-16">
      
      {/* Checkout success celebration card */}
      {successId && (
        <div className="p-6 sm:p-8 bg-green-500 text-white rounded-3xl shadow-xl flex flex-col sm:flex-row items-center gap-6 justify-between animate-fade-in">
          <div className="space-y-2 text-center sm:text-left">
            <div className="inline-flex p-3 rounded-full bg-white/20">
              <FiCheckCircle className="w-8 h-8" />
            </div>
            <h2 className="text-xl font-bold">Order Confirmed!</h2>
            <p className="text-sm text-green-50">
              Your order <span className="font-extrabold underline">#{successId}</span> is processing and stock is booked. Estimated delivery date: 4 days.
            </p>
          </div>
          <button 
            onClick={() => setSearchParams({})}
            className="px-5 py-2.5 bg-white text-green-600 rounded-full font-bold shadow-md hover:bg-slate-50 cursor-pointer transition-all"
          >
            Dismiss Alert
          </button>
        </div>
      )}

      <h1 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
        <FiShoppingBag /> My Orders ({orders.length})
      </h1>

      {orders.length > 0 ? (
        <div className="space-y-4">
          {orders.map((order) => {
            const isExpanded = expandedOrderId === order.id;
            return (
              <div 
                key={order.id}
                className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-750/80 shadow-premium overflow-hidden transition-colors"
              >
                
                {/* Header Collapsed summary block */}
                <div 
                  onClick={() => toggleExpand(order.id)}
                  className="p-5 flex flex-wrap items-center justify-between gap-4 cursor-pointer hover:bg-slate-50/50 dark:hover:bg-slate-900/10 transition-colors"
                >
                  <div className="flex gap-6">
                    <div>
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">ORDER ID</p>
                      <p className="text-sm font-extrabold text-slate-850 dark:text-white">#{order.id}</p>
                    </div>
                    <div>
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">PLACED ON</p>
                      <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                        {new Date(order.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">TOTAL PRICE</p>
                      <p className="text-sm font-extrabold text-slate-900 dark:text-white">${order.total.toLocaleString()}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    {/* Status Badge */}
                    <span className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full ${
                      order.status === 'delivered' ? 'bg-green-100 text-green-600 dark:bg-green-950/40 dark:text-green-400' :
                      order.status === 'cancelled' ? 'bg-red-100 text-red-600 dark:bg-red-950/40 dark:text-red-400' :
                      'bg-blue-105 text-blue-600 dark:bg-blue-950/40 dark:text-blue-400'
                    }`}>
                      {order.status}
                    </span>
                    {isExpanded ? <FiChevronUp /> : <FiChevronDown />}
                  </div>
                </div>

                {/* Expanded Tracking & Products Detail */}
                {isExpanded && (
                  <div className="p-5 border-t border-slate-50 dark:border-slate-750 space-y-6">
                    
                    {/* Order tracking status tracker bar */}
                    {order.status !== 'cancelled' ? (
                      <div className="space-y-4">
                        <p className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                          <FiClock className="w-4 h-4 text-primary-DEFAULT" /> Delivery Status Progress
                        </p>
                        <div className="flex items-center justify-between text-center relative max-w-md mx-auto pt-2">
                          
                          {/* Connection line bar */}
                          <div className="absolute left-[12%] right-[12%] top-5 h-1 bg-slate-200 dark:bg-slate-700 -z-10 rounded-full" />
                          <div className={`absolute left-[12%] top-5 h-1 bg-primary-DEFAULT -z-10 rounded-full transition-all duration-300`} style={{
                            width: order.status === 'placed' ? '0%' :
                                   order.status === 'confirmed' ? '33%' :
                                   order.status === 'shipped' ? '66%' : '76%'
                          }} />

                          {[
                            { name: 'Placed', key: 'placed' },
                            { name: 'Confirmed', key: 'confirmed' },
                            { name: 'Shipped', key: 'shipped' },
                            { name: 'Delivered', key: 'delivered' }
                          ].map((step, idx) => {
                             const stepsMap: Record<string, number> = { placed: 1, confirmed: 2, shipped: 3, delivered: 4, cancelled: 0 };
                             const activeStepIdx = stepsMap[order.status];
                             const currentIdx = stepsMap[step.key];
                            const isDone = currentIdx <= activeStepIdx;
                            
                            return (
                              <div key={step.name} className="flex flex-col items-center gap-2">
                                <div className={`w-6 h-6 rounded-full border-2 bg-white dark:bg-slate-800 flex items-center justify-center font-bold text-[10px] ${
                                  isDone ? 'border-primary-DEFAULT text-primary-DEFAULT' : 'border-slate-200 text-slate-350 dark:border-slate-700'
                                }`}>
                                  {isDone ? '✓' : idx + 1}
                                </div>
                                <span className={`text-[10px] font-bold ${isDone ? 'text-slate-800 dark:text-white' : 'text-slate-400'}`}>{step.name}</span>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    ) : (
                      <div className="p-4 border border-red-200 bg-red-50 dark:bg-red-950/20 dark:border-red-900 rounded-2xl text-xs text-red-500 font-semibold flex items-center gap-2 leading-relaxed">
                        <FiAlertCircle className="w-5 h-5 shrink-0" />
                        <span>This order was cancelled. A refund for card/UPI payments has been issued to the original account source.</span>
                      </div>
                    )}

                    {/* Products details list */}
                    <div className="space-y-3.5">
                      <p className="text-xs font-bold text-slate-450 uppercase tracking-wider">Ordered Items</p>
                      <div className="divide-y divide-slate-100 dark:divide-slate-700">
                        {order.items.map((item) => (
                          <div key={item.id} className="flex items-center justify-between py-3 first:pt-0 last:pb-0 text-sm">
                            <div className="flex items-center gap-3">
                              <div className="w-12 h-12 bg-slate-50 dark:bg-slate-900 rounded-xl overflow-hidden p-1 shrink-0">
                                <img src={item.product.images[0]} alt={item.product.title} className="w-full h-full object-contain" />
                              </div>
                              <div>
                                <Link to={`/product/${item.id}`} className="font-semibold hover:text-primary-DEFAULT transition-colors line-clamp-1">
                                  {item.product.title}
                                </Link>
                                <span className="text-xs text-slate-405">Qty: {item.quantity} x ${item.product.price}</span>
                              </div>
                            </div>
                            <span className="font-extrabold text-slate-850 dark:text-white">${(item.product.price * item.quantity).toLocaleString()}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Address & Tracking Steps History logs */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-slate-50 dark:border-slate-750 text-xs">
                      {/* Shipping Dest */}
                      <div className="space-y-2">
                        <p className="font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1"><FiMapPin /> Shipping Address</p>
                        <div className="p-3.5 bg-slate-50 dark:bg-slate-900 rounded-2xl space-y-1 text-slate-650 dark:text-slate-350">
                          <p className="font-semibold text-slate-855 dark:text-white">{order.shippingAddress.name} | Phone: {order.shippingAddress.phone}</p>
                          <p>{order.shippingAddress.streetAddress}, {order.shippingAddress.city}, {order.shippingAddress.state} - {order.shippingAddress.zipCode}</p>
                          <p>Country: {order.shippingAddress.country}</p>
                        </div>
                      </div>

                      {/* Timeline status list */}
                      <div className="space-y-2">
                        <p className="font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1"><FiFileText /> Activity Log</p>
                        <div className="p-3.5 bg-slate-50 dark:bg-slate-900 rounded-2xl space-y-3 max-h-36 overflow-y-auto pr-1">
                          {order.tracking.map((step, idx) => (
                            <div key={idx} className="flex gap-2.5 items-start">
                              <span className="w-1.5 h-1.5 rounded-full bg-primary-DEFAULT shrink-0 mt-1" />
                              <div>
                                <p className="font-bold text-slate-750 dark:text-white uppercase text-[9px]">{step.status}</p>
                                <p className="text-[10px] text-slate-450">{new Date(step.timestamp).toLocaleString()}</p>
                                <p className="text-slate-550 dark:text-slate-400 leading-snug">{step.note}</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Invoice & Cancel Buttons */}
                    <div className="flex gap-4 pt-4 border-t border-slate-50 dark:border-slate-750">
                      <button
                        onClick={() => printInvoice(order)}
                        className="h-10 px-4 bg-slate-100 hover:bg-slate-205 dark:bg-slate-700 dark:hover:bg-slate-650 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer text-slate-800 dark:text-white"
                      >
                        <FiPrinter /> Print Invoice
                      </button>

                      {order.status !== 'cancelled' && order.status !== 'shipped' && order.status !== 'delivered' && (
                        <button
                          onClick={() => handleCancelOrder(order)}
                          className="h-10 px-4 bg-red-50 hover:bg-red-105 border border-red-200 dark:bg-red-950/20 dark:border-red-900 text-red-500 rounded-xl text-xs font-bold flex items-center gap-1 cursor-pointer ml-auto"
                        >
                          Cancel Order
                        </button>
                      )}
                    </div>

                  </div>
                )}

              </div>
            );
          })}
        </div>
      ) : (
        <div className="py-16 text-center space-y-4 border border-dashed border-slate-200 dark:border-slate-700 rounded-3xl">
          <div className="w-12 h-12 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-400 flex items-center justify-center mx-auto">
            <FiShoppingBag className="w-6 h-6" />
          </div>
          <h2 className="text-lg font-bold text-slate-800 dark:text-white">No Orders Placed Yet</h2>
          <p className="text-sm text-slate-500 max-w-sm mx-auto">
            Once you check out items from your cart, you can track their packing and shipping milestones here.
          </p>
        </div>
      )}

    </div>
  );
};
export default Orders;
