import React, { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { RootState } from '../redux/store';
import { 
  updateQuantity, 
  removeFromCart, 
  saveForLater, 
  moveToCart, 
  removeFromSaved, 
  applyCoupon, 
  removeCoupon 
} from '../redux/slices/cartSlice';
import { dbFetchCoupons } from '../services/db';
import { toast } from 'react-hot-toast';
import { 
  FiTrash2, 
  FiHeart, 
  FiMinus, 
  FiPlus, 
  FiShoppingBag, 
  FiArrowRight, 
  FiTag, 
  FiX 
} from 'react-icons/fi';

export const Cart: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { items, savedForLater, coupon, subtotal, discountAmount, shipping, tax, total } = useSelector(
    (state: RootState) => state.cart
  );
  const { isAuthenticated } = useSelector((state: RootState) => state.auth);

  const [couponCode, setCouponCode] = useState('');
  const [validatingCoupon, setValidatingCoupon] = useState(false);

  const handleQtyChange = (id: string, currentQty: number, change: number) => {
    dispatch(updateQuantity({ id, quantity: currentQty + change }));
  };

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponCode.trim()) return;

    setValidatingCoupon(true);
    try {
      const dbCoupons = await dbFetchCoupons();
      const codeUpper = couponCode.toUpperCase().trim();
      const match = dbCoupons.find(c => c.code.toUpperCase() === codeUpper);

      if (match) {
        if (subtotal >= match.minPurchase) {
          dispatch(applyCoupon(match));
          toast.success(`Coupon ${match.code} applied successfully!`);
          setCouponCode('');
        } else {
          toast.error(`Minimum purchase of $${match.minPurchase} required for this coupon.`);
        }
      } else {
        toast.error("Invalid coupon code. Try WELCOME10, TECH20, or FLAT150.");
      }
    } catch (err) {
      console.error(err);
      toast.error("Failed to validate coupon.");
    } finally {
      setValidatingCoupon(false);
    }
  };

  const handleCheckoutRedirect = () => {
    if (!isAuthenticated) {
      toast.error("You must sign in to proceed with checkout.");
      navigate('/login?redirect=checkout');
    } else {
      navigate('/checkout');
    }
  };

  if (items.length === 0 && savedForLater.length === 0) {
    return (
      <div className="py-16 text-center space-y-4 max-w-md mx-auto">
        <div className="w-16 h-16 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-400 flex items-center justify-center mx-auto">
          <FiShoppingBag className="w-8 h-8" />
        </div>
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">Your Cart is Empty</h2>
        <p className="text-sm text-slate-500">
          Looks like you haven't added any tech items to your cart yet. Take a look around our latest collections.
        </p>
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 px-6 py-2.5 bg-primary-DEFAULT hover:bg-primary-dark text-white rounded-full font-bold shadow-md shadow-primary-light/15 transition-all"
        >
          Go Shopping <FiArrowRight />
        </Link>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start pb-16">
      
      {/* Cart Items List */}
      <div className="lg:col-span-2 space-y-6">
        
        {items.length > 0 ? (
          <div className="bg-white dark:bg-slate-800 p-6 sm:p-8 rounded-3xl border border-slate-100 dark:border-slate-750 shadow-premium transition-colors space-y-6">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
              Shopping Cart ({items.length} items)
            </h2>

            <div className="divide-y divide-slate-100 dark:divide-slate-700">
              {items.map((item) => (
                <div key={item.id} className="flex flex-col sm:flex-row gap-5 py-5 first:pt-0 last:pb-0">
                  {/* Image */}
                  <div className="w-24 h-24 bg-slate-50 dark:bg-slate-900 rounded-xl overflow-hidden shrink-0 flex items-center justify-center p-2 border border-slate-100 dark:border-slate-750">
                    <img src={item.product.images[0]} alt={item.product.title} className="w-full h-full object-contain" />
                  </div>

                  {/* Info details */}
                  <div className="flex-1 flex flex-col justify-between gap-2.5">
                    <div className="space-y-1">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{item.product.brand}</span>
                      <Link to={`/product/${item.id}`} className="block text-sm font-bold hover:text-primary-DEFAULT transition-colors line-clamp-1">
                        {item.product.title}
                      </Link>
                      <div className="flex items-center gap-1.5 text-xs text-green-500">
                        {item.product.stock > 0 ? `In Stock` : `Out of Stock`}
                      </div>
                    </div>

                    {/* Actions controls */}
                    <div className="flex items-center justify-between border-t border-slate-50 dark:border-slate-750 pt-2 text-xs text-slate-400">
                      <div className="flex items-center gap-3">
                        <button 
                          onClick={() => dispatch(removeFromCart(item.id))}
                          className="flex items-center gap-1 hover:text-red-500 font-medium transition-colors"
                        >
                          <FiTrash2 className="w-3.5 h-3.5" /> Remove
                        </button>
                        <button 
                          onClick={() => dispatch(saveForLater(item.id))}
                          className="flex items-center gap-1 hover:text-primary-DEFAULT font-medium transition-colors"
                        >
                          <FiHeart className="w-3.5 h-3.5" /> Save for Later
                        </button>
                      </div>

                      {/* Quantity */}
                      <div className="flex items-center gap-2 border border-slate-200 dark:border-slate-700 rounded-lg p-0.5 bg-slate-50 dark:bg-slate-900 shrink-0">
                        <button 
                          disabled={item.quantity <= 1}
                          onClick={() => handleQtyChange(item.id, item.quantity, -1)}
                          className="w-6 h-6 rounded flex items-center justify-center hover:bg-slate-200 dark:hover:bg-slate-750 text-slate-500 disabled:opacity-40"
                        >
                          <FiMinus className="w-3 h-3" />
                        </button>
                        <span className="w-6 text-center text-xs font-bold text-slate-800 dark:text-white">{item.quantity}</span>
                        <button 
                          disabled={item.quantity >= item.product.stock}
                          onClick={() => handleQtyChange(item.id, item.quantity, 1)}
                          className="w-6 h-6 rounded flex items-center justify-center hover:bg-slate-200 dark:hover:bg-slate-750 text-slate-500 disabled:opacity-40"
                        >
                          <FiPlus className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Price info */}
                  <div className="sm:text-right shrink-0">
                    <span className="text-base font-extrabold text-slate-900 dark:text-white">
                      ${(item.product.price * item.quantity).toLocaleString()}
                    </span>
                    {item.quantity > 1 && (
                      <p className="text-[10px] text-slate-400">${item.product.price} each</p>
                    )}
                  </div>
                </div>
              ))}
            </div>

          </div>
        ) : (
          <div className="bg-white dark:bg-slate-800 p-6 rounded-3xl border border-slate-100 dark:border-slate-750 text-center py-10 transition-colors">
            <h3 className="font-bold text-slate-400 text-sm">Your active cart is empty.</h3>
          </div>
        )}

        {/* Save for later Shelf */}
        {savedForLater.length > 0 && (
          <div className="bg-white dark:bg-slate-800 p-6 sm:p-8 rounded-3xl border border-slate-100 dark:border-slate-750 shadow-premium transition-colors space-y-6">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              Saved for Later ({savedForLater.length} items)
            </h3>

            <div className="divide-y divide-slate-100 dark:divide-slate-700">
              {savedForLater.map((item) => (
                <div key={item.id} className="flex gap-4 py-4 first:pt-0 last:pb-0">
                  <div className="w-20 h-20 bg-slate-50 dark:bg-slate-900 rounded-xl overflow-hidden shrink-0 flex items-center justify-center p-2">
                    <img src={item.product.images[0]} alt={item.product.title} className="w-full h-full object-contain" />
                  </div>
                  <div className="flex-1 space-y-1">
                    <h4 className="text-sm font-bold">{item.product.title}</h4>
                    <p className="text-xs text-slate-400">Price: ${item.product.price.toLocaleString()}</p>
                    <div className="flex items-center gap-3 pt-2 text-xs">
                      <button 
                        onClick={() => dispatch(moveToCart(item.id))}
                        className="text-primary-DEFAULT font-bold hover:underline cursor-pointer"
                      >
                        Move to Cart
                      </button>
                      <button 
                        onClick={() => dispatch(removeFromSaved(item.id))}
                        className="text-red-500 hover:underline cursor-pointer"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>

      {/* Bill Breakdown & Coupon side card */}
      <div className="space-y-6">
        
        {/* Checkout Bill card */}
        {items.length > 0 && (
          <div className="bg-white dark:bg-slate-800 p-6 rounded-3xl border border-slate-100 dark:border-slate-750 shadow-premium transition-colors space-y-6">
            <h3 className="text-lg font-bold text-slate-850 dark:text-white border-b border-slate-100 dark:border-slate-700 pb-3">Price Details</h3>
            
            <div className="space-y-3.5 text-sm text-slate-650 dark:text-slate-350">
              <div className="flex justify-between">
                <span>Subtotal ({items.reduce((s, i) => s + i.quantity, 0)} items)</span>
                <span className="font-semibold text-slate-900 dark:text-white">${subtotal.toLocaleString()}</span>
              </div>

              {coupon && (
                <div className="flex justify-between text-green-500 font-medium">
                  <span className="flex items-center gap-1"><FiTag /> Discount ({coupon.code})</span>
                  <span>-${discountAmount.toLocaleString()}</span>
                </div>
              )}

              <div className="flex justify-between">
                <span>Delivery Charges</span>
                <span>
                  {shipping === 0 ? (
                    <span className="text-green-500 font-medium">FREE Delivery</span>
                  ) : (
                    `$${shipping}`
                  )}
                </span>
              </div>

              <div className="flex justify-between">
                <span>GST Tax (18%)</span>
                <span>${tax.toLocaleString()}</span>
              </div>

              <div className="border-t border-slate-100 dark:border-slate-750 pt-3 flex justify-between text-base font-extrabold text-slate-900 dark:text-white">
                <span>Total Amount</span>
                <span>${total.toLocaleString()}</span>
              </div>
            </div>

            {/* Coupons selection input */}
            {!coupon ? (
              <form onSubmit={handleApplyCoupon} className="flex gap-2">
                <input
                  type="text"
                  placeholder="COUPON CODE"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value)}
                  className="flex-1 h-10 px-3 border border-slate-200 bg-slate-50 rounded-xl text-sm focus:outline-none focus:border-primary-DEFAULT dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                />
                <button
                  type="submit"
                  disabled={validatingCoupon}
                  className="px-4 py-2 bg-slate-900 hover:bg-slate-950 dark:bg-slate-705 dark:hover:bg-slate-700 text-white rounded-xl text-sm font-bold cursor-pointer disabled:opacity-50"
                >
                  {validatingCoupon ? 'Apply' : 'Apply'}
                </button>
              </form>
            ) : (
              <div className="flex items-center justify-between p-3 border border-green-200 bg-green-50 dark:bg-green-950/20 dark:border-green-900 rounded-xl text-xs">
                <div className="text-green-600 dark:text-green-400 font-semibold space-y-0.5">
                  <p>Coupon "{coupon.code}" active!</p>
                  <p>Saved you ${discountAmount.toLocaleString()}</p>
                </div>
                <button 
                  onClick={() => dispatch(removeCoupon())}
                  className="p-1 rounded bg-green-105 hover:bg-green-200 dark:bg-green-950 text-green-600 dark:text-green-400"
                >
                  <FiX className="w-4 h-4" />
                </button>
              </div>
            )}

            <button
              onClick={handleCheckoutRedirect}
              className="w-full h-12 bg-primary-DEFAULT hover:bg-primary-dark text-white rounded-xl font-bold flex items-center justify-center gap-1.5 shadow-md shadow-primary-light/10 cursor-pointer transition-all active:scale-98"
            >
              Proceed to Checkout <FiArrowRight className="w-5 h-5" />
            </button>
          </div>
        )}

      </div>

    </div>
  );
};
export default Cart;
