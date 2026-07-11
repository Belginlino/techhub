import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { CartItem } from './cartSlice';

export interface Address {
  id: string;
  name: string;
  phone: string;
  streetAddress: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
  isDefault: boolean;
  type: 'home' | 'work';
}

export interface TrackingStep {
  status: 'placed' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled';
  timestamp: string;
  note: string;
}

export interface Order {
  id: string;
  userId: string;
  items: CartItem[];
  shippingAddress: Address;
  paymentMethod: string;
  paymentStatus: 'pending' | 'paid' | 'refunded' | 'failed';
  subtotal: number;
  shipping: number;
  tax: number;
  discountAmount: number;
  total: number;
  couponCode?: string;
  status: 'placed' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled';
  tracking: TrackingStep[];
  createdAt: string;
  estimatedDelivery: string;
}

interface OrderState {
  orders: Order[];
  currentOrder: Order | null;
  addresses: Address[];
  loading: boolean;
  error: string | null;
}

const initialState: OrderState = {
  orders: [],
  currentOrder: null,
  addresses: [],
  loading: false,
  error: null,
};

const orderSlice = createSlice({
  name: 'orders',
  initialState,
  reducers: {
    setOrders: (state, action: PayloadAction<Order[]>) => {
      state.orders = action.payload;
      state.loading = false;
      state.error = null;
    },
    setCurrentOrder: (state, action: PayloadAction<Order | null>) => {
      state.currentOrder = action.payload;
    },
    setAddresses: (state, action: PayloadAction<Address[]>) => {
      state.addresses = action.payload;
    },
    addAddressState: (state, action: PayloadAction<Address>) => {
      if (action.payload.isDefault) {
        state.addresses = state.addresses.map(addr => ({ ...addr, isDefault: false }));
      }
      state.addresses.push(action.payload);
    },
    updateAddressState: (state, action: PayloadAction<Address>) => {
      if (action.payload.isDefault) {
        state.addresses = state.addresses.map(addr => 
          addr.id === action.payload.id ? action.payload : { ...addr, isDefault: false }
        );
      } else {
        state.addresses = state.addresses.map(addr => 
          addr.id === action.payload.id ? action.payload : addr
        );
      }
    },
    deleteAddressState: (state, action: PayloadAction<string>) => {
      state.addresses = state.addresses.filter(addr => addr.id !== action.payload);
    },
    setOrderLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload;
    },
    setOrderError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
      state.loading = false;
    },
    updateOrderStatusState: (state, action: PayloadAction<{ orderId: string; status: Order['status']; trackingStep: TrackingStep }>) => {
      const { orderId, status, trackingStep } = action.payload;
      const orderIndex = state.orders.findIndex(o => o.id === orderId);
      if (orderIndex > -1) {
        state.orders[orderIndex].status = status;
        state.orders[orderIndex].tracking.push(trackingStep);
      }
      if (state.currentOrder && state.currentOrder.id === orderId) {
        state.currentOrder.status = status;
        state.currentOrder.tracking.push(trackingStep);
      }
    },
  },
});

export const {
  setOrders,
  setCurrentOrder,
  setAddresses,
  addAddressState,
  updateAddressState,
  deleteAddressState,
  setOrderLoading,
  setOrderError,
  updateOrderStatusState,
} = orderSlice.actions;

export default orderSlice.reducer;
