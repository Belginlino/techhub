import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Product } from './productSlice';

export interface CartItem {
  id: string; // matches product id
  product: Pick<Product, 'id' | 'title' | 'price' | 'mrp' | 'discount' | 'images' | 'stock' | 'inStock' | 'brand' | 'category'>;
  quantity: number;
}

export interface Coupon {
  code: string;
  discountType: 'percentage' | 'fixed';
  value: number;
  minPurchase: number;
}

interface CartState {
  items: CartItem[];
  savedForLater: CartItem[];
  coupon: Coupon | null;
  shipping: number;
  taxRate: number; // 0.18 for 18% GST/Tax
  subtotal: number;
  discountAmount: number;
  tax: number;
  total: number;
}

const initialState: CartState = {
  items: [],
  savedForLater: [],
  coupon: null,
  shipping: 0,
  taxRate: 0.18,
  subtotal: 0,
  discountAmount: 0,
  tax: 0,
  total: 0,
};

const calculateTotals = (state: CartState) => {
  const subtotal = state.items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  state.subtotal = subtotal;

  // Coupon calculations
  if (state.coupon && subtotal >= state.coupon.minPurchase) {
    if (state.coupon.discountType === 'percentage') {
      state.discountAmount = Math.round(subtotal * (state.coupon.value / 100));
    } else {
      state.discountAmount = Math.min(state.coupon.value, subtotal);
    }
  } else {
    state.coupon = null;
    state.discountAmount = 0;
  }

  // Shipping (free shipping above $500, else $50)
  state.shipping = subtotal > 500 || subtotal === 0 ? 0 : 50;

  // Tax on subtotal after discount
  const taxableAmount = Math.max(0, subtotal - state.discountAmount);
  state.tax = Math.round(taxableAmount * state.taxRate);

  // Total
  state.total = taxableAmount + state.shipping + state.tax;
};

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    setCartState: (state, action: PayloadAction<{ items: CartItem[]; savedForLater?: CartItem[] }>) => {
      state.items = action.payload.items;
      if (action.payload.savedForLater) {
        state.savedForLater = action.payload.savedForLater;
      }
      calculateTotals(state);
    },
    addToCart: (state, action: PayloadAction<{ product: Product; quantity?: number }>) => {
      const { product, quantity = 1 } = action.payload;
      const existingItem = state.items.find(item => item.id === product.id);

      if (existingItem) {
        const newQty = existingItem.quantity + quantity;
        existingItem.quantity = Math.min(newQty, product.stock);
      } else {
        state.items.push({
          id: product.id,
          product: {
            id: product.id,
            title: product.title,
            price: product.price,
            mrp: product.mrp,
            discount: product.discount,
            images: product.images,
            stock: product.stock,
            inStock: product.inStock,
            brand: product.brand,
            category: product.category,
          },
          quantity: Math.min(quantity, product.stock),
        });
      }
      calculateTotals(state);
    },
    updateQuantity: (state, action: PayloadAction<{ id: string; quantity: number }>) => {
      const item = state.items.find(i => i.id === action.payload.id);
      if (item) {
        item.quantity = Math.max(1, Math.min(action.payload.quantity, item.product.stock));
      }
      calculateTotals(state);
    },
    removeFromCart: (state, action: PayloadAction<string>) => {
      state.items = state.items.filter(item => item.id !== action.payload);
      calculateTotals(state);
    },
    saveForLater: (state, action: PayloadAction<string>) => {
      const itemIndex = state.items.findIndex(i => i.id === action.payload);
      if (itemIndex > -1) {
        const item = state.items[itemIndex];
        state.savedForLater.push(item);
        state.items.splice(itemIndex, 1);
      }
      calculateTotals(state);
    },
    moveToCart: (state, action: PayloadAction<string>) => {
      const itemIndex = state.savedForLater.findIndex(i => i.id === action.payload);
      if (itemIndex > -1) {
        const item = state.savedForLater[itemIndex];
        state.items.push(item);
        state.savedForLater.splice(itemIndex, 1);
      }
      calculateTotals(state);
    },
    removeFromSaved: (state, action: PayloadAction<string>) => {
      state.savedForLater = state.savedForLater.filter(item => item.id !== action.payload);
    },
    applyCoupon: (state, action: PayloadAction<Coupon>) => {
      state.coupon = action.payload;
      calculateTotals(state);
    },
    removeCoupon: (state) => {
      state.coupon = null;
      state.discountAmount = 0;
      calculateTotals(state);
    },
    clearCart: (state) => {
      state.items = [];
      state.coupon = null;
      state.discountAmount = 0;
      state.shipping = 0;
      state.subtotal = 0;
      state.tax = 0;
      state.total = 0;
    },
  },
});

export const {
  setCartState,
  addToCart,
  updateQuantity,
  removeFromCart,
  saveForLater,
  moveToCart,
  removeFromSaved,
  applyCoupon,
  removeCoupon,
  clearCart,
} = cartSlice.actions;

export default cartSlice.reducer;
