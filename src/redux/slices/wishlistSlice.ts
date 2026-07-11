import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Product } from './productSlice';

export interface WishlistItem {
  id: string;
  product: Pick<Product, 'id' | 'title' | 'price' | 'mrp' | 'discount' | 'images' | 'stock' | 'inStock' | 'brand' | 'category' | 'rating'>;
}

interface WishlistState {
  items: WishlistItem[];
  loading: boolean;
}

const initialState: WishlistState = {
  items: [],
  loading: false,
};

const wishlistSlice = createSlice({
  name: 'wishlist',
  initialState,
  reducers: {
    setWishlistState: (state, action: PayloadAction<WishlistItem[]>) => {
      state.items = action.payload;
      state.loading = false;
    },
    addToWishlist: (state, action: PayloadAction<Product>) => {
      const product = action.payload;
      const exists = state.items.some(item => item.id === product.id);
      if (!exists) {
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
            rating: product.rating,
          },
        });
      }
    },
    removeFromWishlist: (state, action: PayloadAction<string>) => {
      state.items = state.items.filter(item => item.id !== action.payload);
    },
    setWishlistLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload;
    },
    clearWishlist: (state) => {
      state.items = [];
    },
  },
});

export const {
  setWishlistState,
  addToWishlist,
  removeFromWishlist,
  setWishlistLoading,
  clearWishlist,
} = wishlistSlice.actions;

export default wishlistSlice.reducer;
