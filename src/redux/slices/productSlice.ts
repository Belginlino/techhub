import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface ProductSpec {
  ram?: string;
  storage?: string;
  processor?: string;
  screenSize?: string;
  os?: string;
  [key: string]: string | undefined;
}

export interface Product {
  id: string;
  title: string;
  brand: string;
  category: string;
  price: number;
  mrp: number; // Maximum Retail Price (for discounts)
  discount: number; // In percentage
  images: string[];
  videos?: string[];
  description: string;
  highlights: string[];
  specifications: ProductSpec;
  rating: number;
  reviewCount: number;
  stock: number;
  inStock: boolean;
  warranty: string;
  returnPolicy: string;
  sellerInfo: string;
  isDealOfTheDay?: boolean;
  isTrending?: boolean;
  isBestSeller?: boolean;
  isNewArrival?: boolean;
  tags?: string[];
}

export interface ProductFilters {
  category: string;
  brand: string[];
  priceRange: [number, number];
  ram: string[];
  storage: string[];
  processor: string[];
  screenSize: string[];
  os: string[];
  availability: 'all' | 'inStock';
}

interface ProductState {
  products: Product[];
  filteredProducts: Product[];
  categories: string[];
  brands: string[];
  selectedProduct: Product | null;
  filters: ProductFilters;
  searchQuery: string;
  sortBy: 'popularity' | 'newest' | 'priceLowToHigh' | 'priceHighToLow' | 'rating';
  loading: boolean;
  error: string | null;
}

const defaultFilters: ProductFilters = {
  category: 'All',
  brand: [],
  priceRange: [0, 5000], // Default max, will be dynamically calculated
  ram: [],
  storage: [],
  processor: [],
  screenSize: [],
  os: [],
  availability: 'all',
};

const initialState: ProductState = {
  products: [],
  filteredProducts: [],
  categories: [],
  brands: [],
  selectedProduct: null,
  filters: defaultFilters,
  searchQuery: '',
  sortBy: 'popularity',
  loading: false,
  error: null,
};

const productSlice = createSlice({
  name: 'products',
  initialState,
  reducers: {
    setProducts: (state, action: PayloadAction<Product[]>) => {
      state.products = action.payload;
      state.loading = false;
      state.error = null;

      // Extract unique categories and brands dynamically
      state.categories = ['All', ...Array.from(new Set(action.payload.map(p => p.category)))];
      state.brands = Array.from(new Set(action.payload.map(p => p.brand)));

      // Set max price dynamically
      const maxPrice = action.payload.reduce((max, p) => p.price > max ? p.price : max, 5000);
      state.filters.priceRange = [0, maxPrice];

      // Reapply filters
      productSlice.caseReducers.applyFiltersAndSort(state);
    },
    setSelectedProduct: (state, action: PayloadAction<Product | null>) => {
      state.selectedProduct = action.payload;
    },
    setProductsLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload;
    },
    setProductsError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
      state.loading = false;
    },
    setSearchQuery: (state, action: PayloadAction<string>) => {
      state.searchQuery = action.payload;
      productSlice.caseReducers.applyFiltersAndSort(state);
    },
    setCategoryFilter: (state, action: PayloadAction<string>) => {
      state.filters.category = action.payload;
      productSlice.caseReducers.applyFiltersAndSort(state);
    },
    updateFilters: (state, action: PayloadAction<Partial<ProductFilters>>) => {
      state.filters = { ...state.filters, ...action.payload };
      productSlice.caseReducers.applyFiltersAndSort(state);
    },
    resetFilters: (state) => {
      const maxPrice = state.products.reduce((max, p) => p.price > max ? p.price : max, 5000);
      state.filters = {
        ...defaultFilters,
        priceRange: [0, maxPrice],
      };
      state.searchQuery = '';
      state.sortBy = 'popularity';
      productSlice.caseReducers.applyFiltersAndSort(state);
    },
    setSortBy: (state, action: PayloadAction<ProductState['sortBy']>) => {
      state.sortBy = action.payload;
      productSlice.caseReducers.applyFiltersAndSort(state);
    },
    applyFiltersAndSort: (state) => {
      let result = [...state.products];

      // 1. Search Query Filter
      if (state.searchQuery.trim()) {
        const query = state.searchQuery.toLowerCase().trim();
        result = result.filter(p => 
          p.title.toLowerCase().includes(query) ||
          p.brand.toLowerCase().includes(query) ||
          p.category.toLowerCase().includes(query) ||
          (p.tags && p.tags.some(t => t.toLowerCase().includes(query)))
        );
      }

      // 2. Category Filter
      if (state.filters.category !== 'All') {
        result = result.filter(p => p.category.toLowerCase() === state.filters.category.toLowerCase());
      }

      // 3. Brand Filter
      if (state.filters.brand.length > 0) {
        result = result.filter(p => state.filters.brand.includes(p.brand));
      }

      // 4. Price Filter
      result = result.filter(p => p.price >= state.filters.priceRange[0] && p.price <= state.filters.priceRange[1]);

      // 5. Specification Filters (RAM, Storage, OS, Processor, Screen Size)
      if (state.filters.ram.length > 0) {
        result = result.filter(p => p.specifications.ram && state.filters.ram.includes(p.specifications.ram));
      }
      if (state.filters.storage.length > 0) {
        result = result.filter(p => p.specifications.storage && state.filters.storage.includes(p.specifications.storage));
      }
      if (state.filters.processor.length > 0) {
        result = result.filter(p => p.specifications.processor && state.filters.processor.includes(p.specifications.processor));
      }
      if (state.filters.screenSize.length > 0) {
        result = result.filter(p => p.specifications.screenSize && state.filters.screenSize.includes(p.specifications.screenSize));
      }
      if (state.filters.os.length > 0) {
        result = result.filter(p => p.specifications.os && state.filters.os.includes(p.specifications.os));
      }

      // 6. Availability Filter
      if (state.filters.availability === 'inStock') {
        result = result.filter(p => p.inStock && p.stock > 0);
      }

      // 7. Sort
      switch (state.sortBy) {
        case 'newest':
          result.sort((a, b) => (a.isNewArrival === b.isNewArrival ? 0 : a.isNewArrival ? -1 : 1));
          break;
        case 'priceLowToHigh':
          result.sort((a, b) => a.price - b.price);
          break;
        case 'priceHighToLow':
          result.sort((a, b) => b.price - a.price);
          break;
        case 'rating':
          result.sort((a, b) => b.rating - a.rating);
          break;
        case 'popularity':
        default:
          result.sort((a, b) => (b.reviewCount || 0) - (a.reviewCount || 0));
          break;
      }

      state.filteredProducts = result;
    }
  },
});

export const {
  setProducts,
  setSelectedProduct,
  setProductsLoading,
  setProductsError,
  setSearchQuery,
  setCategoryFilter,
  updateFilters,
  resetFilters,
  setSortBy
} = productSlice.actions;

export default productSlice.reducer;
