import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { RootState } from '../redux/store';
import { clearCart } from '../redux/slices/cartSlice';
import { 
  dbFetchAddresses, 
  dbSaveAddress, 
  dbCreateOrder 
} from '../services/db';
import { Address, Order } from '../redux/slices/orderSlice';
import { toast } from 'react-hot-toast';
import { 
  FiMapPin, 
  FiShoppingBag, 
  FiCreditCard, 
  FiCheckCircle, 
  FiPlus, 
  FiTrash2, 
  FiArrowRight, 
  FiChevronLeft 
} from 'react-icons/fi';

export const Checkout: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { user } = useSelector((state: RootState) => state.auth);
  const cartState = useSelector((state: RootState) => state.cart);

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [selectedAddress, setSelectedAddress] = useState<Address | null>(null);
  
  // Address form states
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [newAddress, setNewAddress] = useState({
    name: '',
    phone: '',
    streetAddress: '',
    city: '',
    state: '',
    zipCode: '',
    country: 'United States',
    isDefault: false,
    type: 'home' as 'home' | 'work'
  });

  // Payment states
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'upi' | 'cod'>('card');
  const [cardDetails, setCardDetails] = useState({
    number: '',
    name: '',
    expiry: '',
    cvv: ''
  });
  const [upiId, setUpiId] = useState('');
  const [processingOrder, setProcessingOrder] = useState(false);

  // Load Addresses
  useEffect(() => {
    if (!user) return;
    const loadAddresses = async () => {
      try {
        const addrs = await dbFetchAddresses(user.uid);
        setAddresses(addrs);
        const defaultAddr = addrs.find(a => a.isDefault);
        if (defaultAddr) setSelectedAddress(defaultAddr);
        else if (addrs.length > 0) setSelectedAddress(addrs[0]);
      } catch (err) {
        console.error(err);
      }
    };
    loadAddresses();
  }, [user]);

  // If cart is empty, redirect back to cart
  useEffect(() => {
    if (cartState.items.length === 0 && !processingOrder) {
      navigate('/cart');
    }
  }, [cartState.items, navigate, processingOrder]);

  const handleAddressSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    if (!newAddress.name || !newAddress.phone || !newAddress.streetAddress || !newAddress.city || !newAddress.state || !newAddress.zipCode) {
      toast.error("Please fill in all address details!");
      return;
    }

    try {
      const savedId = await dbSaveAddress(user.uid, {
        ...newAddress,
        isDefault: addresses.length === 0 ? true : newAddress.isDefault
      });

      const savedAddr: Address = { id: savedId, ...newAddress };
      
      const updatedAddrs = await dbFetchAddresses(user.uid);
      setAddresses(updatedAddrs);
      setSelectedAddress(savedAddr);
      setShowAddressForm(false);
      
      // Reset form
      setNewAddress({
        name: '',
        phone: '',
        streetAddress: '',
        city: '',
        state: '',
        zipCode: '',
        country: 'United States',
        isDefault: false,
        type: 'home'
      });
      toast.success("Address added successfully!");
    } catch (err) {
      toast.error("Failed to save address.");
    }
  };

  const handlePlaceOrder = async () => {
    if (!user || !selectedAddress) return;

    setProcessingOrder(true);
    const loadingToast = toast.loading("Processing transaction and booking stock...");

    try {
      const estDeliveryDate = new Date();
      estDeliveryDate.setDate(estDeliveryDate.getDate() + 4);

      const orderData: Omit<Order, 'id'> & { couponCode?: string } = {
        userId: user.uid,
        items: cartState.items,
        shippingAddress: selectedAddress,
        paymentMethod: paymentMethod === 'card' ? 'Credit Card' : paymentMethod === 'upi' ? 'UPI' : 'Cash on Delivery',
        paymentStatus: paymentMethod === 'cod' ? 'pending' : 'paid',
        subtotal: cartState.subtotal,
        shipping: cartState.shipping,
        tax: cartState.tax,
        discountAmount: cartState.discountAmount,
        total: cartState.total,
        status: 'placed',
        tracking: [
          { status: 'placed', timestamp: new Date().toISOString(), note: 'Order placed successfully by client.' }
        ],
        createdAt: new Date().toISOString(),
        estimatedDelivery: estDeliveryDate.toISOString()
      };

      if (cartState.coupon?.code) {
        orderData.couponCode = cartState.coupon.code;
      }

      const orderId = await dbCreateOrder(orderData);
      
      toast.dismiss(loadingToast);
      toast.success("Order placed successfully!");
      
      dispatch(clearCart());
      navigate(`/account/orders?successId=${orderId}`);
    } catch (err: any) {
      toast.dismiss(loadingToast);
      toast.error(err.message || "Failed to process order. Please try again.");
    } finally {
      setProcessingOrder(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start pb-16">
      
      {/* Active step contents wrapper */}
      <div className="lg:col-span-2 space-y-6">
        
        {/* Step Head headers */}
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-700 pb-3">
          <div className="flex gap-4 text-sm font-semibold">
            <span className={step === 1 ? "text-primary-DEFAULT" : "text-slate-400"}>1. Address</span>
            <span className="text-slate-205 dark:text-slate-650">/</span>
            <span className={step === 2 ? "text-primary-DEFAULT" : "text-slate-400"}>2. Summary</span>
            <span className="text-slate-205 dark:text-slate-650">/</span>
            <span className={step === 3 ? "text-primary-DEFAULT" : "text-slate-400"}>3. Payment</span>
          </div>
          {step > 1 && (
            <button 
              onClick={() => setStep(prev => (prev - 1) as any)}
              className="flex items-center gap-1 text-xs font-bold text-slate-500 hover:text-slate-800"
            >
              <FiChevronLeft /> Back
            </button>
          )}
        </div>

        {/* STEP 1: Address Selection */}
        {step === 1 && (
          <div className="bg-white dark:bg-slate-800 p-6 sm:p-8 rounded-3xl border border-slate-100 dark:border-slate-750 shadow-premium transition-colors space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-850 dark:text-white flex items-center gap-1.5"><FiMapPin /> Delivery Address</h3>
              <button 
                onClick={() => setShowAddressForm(!showAddressForm)}
                className="inline-flex items-center gap-1 px-3.5 py-1.5 bg-slate-100 dark:bg-slate-700 text-slate-800 dark:text-white rounded-xl text-xs font-bold hover:bg-slate-200 transition-all cursor-pointer animate-pulse"
              >
                <FiPlus /> Add New
              </button>
            </div>

            {/* Address creation form */}
            {showAddressForm && (
              <form onSubmit={handleAddressSubmit} className="p-4 border border-slate-100 dark:border-slate-700 rounded-2xl bg-slate-50 dark:bg-slate-900/40 space-y-4">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">New Address Details</h4>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400">CONTACT NAME</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. John Doe"
                      value={newAddress.name}
                      onChange={(e) => setNewAddress(prev => ({ ...prev, name: e.target.value }))}
                      className="w-full h-10 px-3 border border-slate-200 bg-white rounded-xl text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400">PHONE NUMBER</label>
                    <input
                      type="tel"
                      required
                      placeholder="10-digit mobile number"
                      value={newAddress.phone}
                      onChange={(e) => setNewAddress(prev => ({ ...prev, phone: e.target.value }))}
                      className="w-full h-10 px-3 border border-slate-200 bg-white rounded-xl text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400">STREET ADDRESS</label>
                  <input
                    type="text"
                    required
                    placeholder="Apartment, suite, unit, building, street"
                    value={newAddress.streetAddress}
                    onChange={(e) => setNewAddress(prev => ({ ...prev, streetAddress: e.target.value }))}
                    className="w-full h-10 px-3 border border-slate-200 bg-white rounded-xl text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400">CITY</label>
                    <input
                      type="text"
                      required
                      placeholder="City"
                      value={newAddress.city}
                      onChange={(e) => setNewAddress(prev => ({ ...prev, city: e.target.value }))}
                      className="w-full h-10 px-3 border border-slate-200 bg-white rounded-xl text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400">STATE</label>
                    <input
                      type="text"
                      required
                      placeholder="State"
                      value={newAddress.state}
                      onChange={(e) => setNewAddress(prev => ({ ...prev, state: e.target.value }))}
                      className="w-full h-10 px-3 border border-slate-200 bg-white rounded-xl text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400">ZIP CODE</label>
                    <input
                      type="text"
                      required
                      placeholder="ZIP Code"
                      value={newAddress.zipCode}
                      onChange={(e) => setNewAddress(prev => ({ ...prev, zipCode: e.target.value }))}
                      className="w-full h-10 px-3 border border-slate-200 bg-white rounded-xl text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                    />
                  </div>
                </div>

                <div className="flex items-center gap-4 text-xs font-semibold pt-2">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={newAddress.isDefault}
                      onChange={(e) => setNewAddress(prev => ({ ...prev, isDefault: e.target.checked }))}
                      className="rounded border-slate-350 text-primary-DEFAULT h-4 w-4"
                    />
                    <span>Set as Default address</span>
                  </label>
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="radio"
                      name="addr_type"
                      checked={newAddress.type === 'home'}
                      onChange={() => setNewAddress(prev => ({ ...prev, type: 'home' }))}
                      className="text-primary-DEFAULT h-4 w-4"
                    />
                    <span>Home</span>
                  </label>
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="radio"
                      name="addr_type"
                      checked={newAddress.type === 'work'}
                      onChange={() => setNewAddress(prev => ({ ...prev, type: 'work' }))}
                      className="text-primary-DEFAULT h-4 w-4"
                    />
                    <span>Office</span>
                  </label>
                </div>

                <div className="flex gap-3 pt-2">
                  <button type="submit" className="px-4 py-2 bg-primary-DEFAULT text-white text-xs font-bold rounded-xl hover:bg-primary-dark">Save & Use</button>
                  <button type="button" onClick={() => setShowAddressForm(false)} className="px-4 py-2 bg-slate-200 text-slate-700 text-xs font-bold rounded-xl dark:bg-slate-700 dark:text-white">Cancel</button>
                </div>
              </form>
            )}

            {/* Address Listings */}
            {addresses.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {addresses.map((addr) => (
                  <div
                    key={addr.id}
                    onClick={() => setSelectedAddress(addr)}
                    className={`p-4 rounded-2xl border-2 text-sm space-y-2 cursor-pointer transition-all ${
                      selectedAddress?.id === addr.id
                        ? 'border-primary-DEFAULT bg-primary-DEFAULT/5 dark:bg-primary-DEFAULT/10'
                        : 'border-slate-100 dark:border-slate-750 bg-slate-50/50 dark:bg-slate-800/40 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between font-bold">
                      <span className="text-slate-850 dark:text-white">{addr.name}</span>
                      <span className="text-[10px] uppercase font-bold bg-slate-200 dark:bg-slate-700 px-2 py-0.5 rounded-full">{addr.type}</span>
                    </div>
                    <p className="text-xs text-slate-500 leading-relaxed">
                      {addr.streetAddress}, {addr.city}, {addr.state} - {addr.zipCode}
                    </p>
                    <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">Phone: {addr.phone}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-slate-400 italic">No addresses found. Please add a new delivery address.</p>
            )}

            <button
              disabled={!selectedAddress}
              onClick={() => setStep(2)}
              className="w-full h-11 bg-primary-DEFAULT hover:bg-primary-dark text-white rounded-xl font-bold flex items-center justify-center gap-1.5 shadow-md disabled:opacity-50"
            >
              Continue to Summary <FiArrowRight />
            </button>
          </div>
        )}

        {/* STEP 2: Summary Page */}
        {step === 2 && (
          <div className="bg-white dark:bg-slate-800 p-6 sm:p-8 rounded-3xl border border-slate-100 dark:border-slate-750 shadow-premium transition-colors space-y-6">
            <h3 className="text-lg font-bold text-slate-850 dark:text-white flex items-center gap-1.5"><FiShoppingBag /> Order Summary</h3>
            
            <div className="divide-y divide-slate-100 dark:divide-slate-700">
              {cartState.items.map((item) => (
                <div key={item.id} className="flex gap-4 py-4 first:pt-0 last:pb-0 text-sm">
                  <div className="w-16 h-16 bg-slate-50 rounded-xl overflow-hidden shrink-0 p-1 flex items-center justify-center">
                    <img src={item.product.images[0]} alt={item.product.title} className="w-full h-full object-contain" />
                  </div>
                  <div className="flex-1 space-y-1">
                    <h4 className="font-bold line-clamp-1">{item.product.title}</h4>
                    <p className="text-xs text-slate-405">Qty: {item.quantity} x ${item.product.price}</p>
                  </div>
                  <span className="font-bold">${(item.product.price * item.quantity).toLocaleString()}</span>
                </div>
              ))}
            </div>

            <div className="p-4 bg-slate-50 dark:bg-slate-900/60 border border-slate-100 dark:border-slate-700 rounded-2xl text-xs space-y-1">
              <p className="font-bold">Shipping Destination:</p>
              <p>{selectedAddress?.name} | {selectedAddress?.phone}</p>
              <p>{selectedAddress?.streetAddress}, {selectedAddress?.city}, {selectedAddress?.state} - {selectedAddress?.zipCode}</p>
            </div>

            <button
              onClick={() => setStep(3)}
              className="w-full h-11 bg-primary-DEFAULT hover:bg-primary-dark text-white rounded-xl font-bold flex items-center justify-center gap-1.5 shadow-md"
            >
              Proceed to Payment <FiArrowRight />
            </button>
          </div>
        )}

        {/* STEP 3: Payment */}
        {step === 3 && (
          <div className="bg-white dark:bg-slate-800 p-6 sm:p-8 rounded-3xl border border-slate-100 dark:border-slate-750 shadow-premium transition-colors space-y-6">
            <h3 className="text-lg font-bold text-slate-850 dark:text-white flex items-center gap-1.5"><FiCreditCard /> Payment Options</h3>
            
            <div className="grid grid-cols-3 gap-4">
              <button
                onClick={() => setPaymentMethod('card')}
                className={`p-4 rounded-2xl border-2 flex flex-col items-center gap-2 text-xs font-bold transition-all ${
                  paymentMethod === 'card' ? 'border-primary-DEFAULT bg-primary-DEFAULT/5' : 'border-slate-100 dark:border-slate-700 hover:border-slate-350'
                }`}
              >
                <FiCreditCard className="w-5 h-5" /> Card
              </button>
              <button
                onClick={() => setPaymentMethod('upi')}
                className={`p-4 rounded-2xl border-2 flex flex-col items-center gap-2 text-xs font-bold transition-all ${
                  paymentMethod === 'upi' ? 'border-primary-DEFAULT bg-primary-DEFAULT/5' : 'border-slate-100 dark:border-slate-700 hover:border-slate-350'
                }`}
              >
                <FiCheckCircle className="w-5 h-5" /> UPI
              </button>
              <button
                onClick={() => setPaymentMethod('cod')}
                className={`p-4 rounded-2xl border-2 flex flex-col items-center gap-2 text-xs font-bold transition-all ${
                  paymentMethod === 'cod' ? 'border-primary-DEFAULT bg-primary-DEFAULT/5' : 'border-slate-100 dark:border-slate-700 hover:border-slate-350'
                }`}
              >
                <FiCheckCircle className="w-5 h-5" /> COD
              </button>
            </div>

            {/* Render Payment input form */}
            {paymentMethod === 'card' && (
              <div className="p-4 border border-slate-150 dark:border-slate-700 rounded-2xl bg-slate-50 dark:bg-slate-900/40 space-y-3">
                <h4 className="text-xs font-bold text-slate-400">Card Details (Mock Gateway)</h4>
                
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400">CARD NUMBER</label>
                  <input
                    type="text"
                    required
                    placeholder="4111 2222 3333 4444"
                    value={cardDetails.number}
                    onChange={(e) => setCardDetails(prev => ({ ...prev, number: e.target.value }))}
                    className="w-full h-10 px-3 border border-slate-200 bg-white rounded-xl text-sm dark:border-slate-700 dark:bg-slate-800"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400">EXPIRY DATE</label>
                    <input
                      type="text"
                      required
                      placeholder="MM/YY"
                      value={cardDetails.expiry}
                      onChange={(e) => setCardDetails(prev => ({ ...prev, expiry: e.target.value }))}
                      className="w-full h-10 px-3 border border-slate-200 bg-white rounded-xl text-sm dark:border-slate-700 dark:bg-slate-800"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400">CVV</label>
                    <input
                      type="password"
                      required
                      maxLength={3}
                      placeholder="***"
                      value={cardDetails.cvv}
                      onChange={(e) => setCardDetails(prev => ({ ...prev, cvv: e.target.value }))}
                      className="w-full h-10 px-3 border border-slate-200 bg-white rounded-xl text-sm dark:border-slate-700 dark:bg-slate-800"
                    />
                  </div>
                </div>
              </div>
            )}

            {paymentMethod === 'upi' && (
              <div className="p-4 border border-slate-150 dark:border-slate-700 rounded-2xl bg-slate-50 dark:bg-slate-900/40 space-y-2">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">UPI Address ID</label>
                <input
                  type="text"
                  required
                  placeholder="username@bank"
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value)}
                  className="w-full h-10 px-3 border border-slate-200 bg-white rounded-xl text-sm dark:border-slate-700 dark:bg-slate-800"
                />
              </div>
            )}

            {paymentMethod === 'cod' && (
              <div className="p-4 border border-green-200 bg-green-50 dark:bg-green-950/20 dark:border-green-900 rounded-2xl text-xs text-green-600 dark:text-green-400 font-semibold leading-relaxed">
                Cash on Delivery selected. You will pay the delivery person the exact bill amount in cash or card when package arrives at your address.
              </div>
            )}

            <button
              onClick={handlePlaceOrder}
              disabled={processingOrder || (paymentMethod === 'card' && !cardDetails.number) || (paymentMethod === 'upi' && !upiId)}
              className="w-full h-12 bg-primary-DEFAULT hover:bg-primary-dark text-white rounded-xl font-bold flex items-center justify-center gap-1.5 shadow-md disabled:opacity-50"
            >
              {processingOrder ? 'Processing Transaction...' : `Confirm & Place Order`}
            </button>
          </div>
        )}

      </div>

      {/* Bill Breakdown sticky side panel */}
      <div className="space-y-6">
        <div className="bg-white dark:bg-slate-800 p-6 rounded-3xl border border-slate-100 dark:border-slate-750 shadow-premium transition-colors space-y-4">
          <h3 className="text-lg font-bold text-slate-850 dark:text-white border-b border-slate-100 dark:border-slate-700 pb-3">Checkout Totals</h3>

          <div className="space-y-3 text-sm text-slate-650 dark:text-slate-350">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span className="font-semibold text-slate-900 dark:text-white">${cartState.subtotal.toLocaleString()}</span>
            </div>
            {cartState.coupon && (
              <div className="flex justify-between text-green-500 font-semibold">
                <span>Discount ({cartState.coupon.code})</span>
                <span>-${cartState.discountAmount.toLocaleString()}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span>Delivery Charges</span>
              <span>{cartState.shipping === 0 ? "FREE" : `$${cartState.shipping}`}</span>
            </div>
            <div className="flex justify-between">
              <span>GST Tax (18%)</span>
              <span>${cartState.tax.toLocaleString()}</span>
            </div>
            <div className="border-t border-slate-100 dark:border-slate-750 pt-3 flex justify-between text-base font-extrabold text-slate-900 dark:text-white">
              <span>Total Price</span>
              <span>${cartState.total.toLocaleString()}</span>
            </div>
          </div>
        </div>
      </div>

    </div>
  );
};
export default Checkout;
