import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useSearchParams, useParams, Link } from 'react-router-dom';
import { RootState } from '../redux/store';
import { 
  updateFilters, 
  resetFilters, 
  setSortBy, 
  setSearchQuery, 
  setCategoryFilter, 
  Product,
  ProductFilters
} from '../redux/slices/productSlice';
import { addToCart } from '../redux/slices/cartSlice';
import { addToWishlist, removeFromWishlist } from '../redux/slices/wishlistSlice';
import { toast } from 'react-hot-toast';
import { 
  FiFilter, 
  FiX, 
  FiSliders, 
  FiHeart, 
  FiShoppingBag, 
  FiChevronRight, 
  FiGrid, 
  FiList 
} from 'react-icons/fi';
import { motion, AnimatePresence } from 'framer-motion';

export const Search: React.FC = () => {
  const dispatch = useDispatch();
  const [searchParams] = useSearchParams();
  const { category: routeCategory } = useParams();

  const { filteredProducts, products, filters, sortBy, searchQuery, brands, categories } = useSelector((state: RootState) => state.products);
  const wishlistItems = useSelector((state: RootState) => state.wishlist.items);

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [maxPriceLimit, setMaxPriceLimit] = useState(5000);

  // Sync Search Query from URL parameter
  useEffect(() => {
    const q = searchParams.get('q');
    if (q) {
      dispatch(setSearchQuery(q));
    }
  }, [searchParams, dispatch]);

  // Sync Category from Route parameters
  useEffect(() => {
    if (routeCategory) {
      // Map route-category slug back to proper casing
      const formatted = routeCategory.replace(/-/g, ' ');
      const match = categories.find(c => c.toLowerCase() === formatted.toLowerCase());
      if (match) {
        dispatch(setCategoryFilter(match));
      }
    } else if (!searchParams.get('q')) {
      dispatch(setCategoryFilter('All'));
    }
  }, [routeCategory, categories, searchParams, dispatch]);

  // Dynamically compute specifications options based on selected products in this category
  const [availableBrands, setAvailableBrands] = useState<string[]>([]);
  const [availableSpecs, setAvailableSpecs] = useState<{
    ram: string[];
    storage: string[];
    os: string[];
    processor: string[];
    screenSize: string[];
  }>({ ram: [], storage: [], os: [], processor: [], screenSize: [] });

  useEffect(() => {
    // If category is set, filter metadata options based on it
    const activeProducts = products.filter(p => 
      filters.category === 'All' || p.category === filters.category
    );

    const b = Array.from(new Set(activeProducts.map(p => p.brand)));
    setAvailableBrands(b);

    const rams = Array.from(new Set(activeProducts.map(p => p.specifications?.ram).filter(Boolean))) as string[];
    const storages = Array.from(new Set(activeProducts.map(p => p.specifications?.storage).filter(Boolean))) as string[];
    const processors = Array.from(new Set(activeProducts.map(p => p.specifications?.processor).filter(Boolean))) as string[];
    const oss = Array.from(new Set(activeProducts.map(p => p.specifications?.os).filter(Boolean))) as string[];
    const screenSizes = Array.from(new Set(activeProducts.map(p => p.specifications?.screenSize).filter(Boolean))) as string[];

    setAvailableSpecs({ ram: rams, storage: storages, os: oss, processor: processors, screenSize: screenSizes });

    // Calculate max price
    if (activeProducts.length > 0) {
      const max = Math.max(...activeProducts.map(p => p.price));
      setMaxPriceLimit(max);
    }
  }, [filters.category, products]);

  const handleFilterToggle = (key: keyof ProductFilters, value: any) => {
    const currentList = filters[key] as any;
    if (Array.isArray(currentList)) {
      const updated = currentList.includes(value)
        ? currentList.filter(item => item !== value)
        : [...currentList, value];
      dispatch(updateFilters({ [key]: updated }));
    }
  };

  const handleAddToCart = (product: Product, e: React.MouseEvent) => {
    e.preventDefault();
    if (product.stock === 0) {
      toast.error("Product is currently out of stock!");
      return;
    }
    dispatch(addToCart({ product, quantity: 1 }));
    toast.success(`${product.title} added to cart!`);
  };

  const handleWishlistToggle = (product: Product, e: React.MouseEvent) => {
    e.preventDefault();
    const isWishlisted = wishlistItems.some(item => item.id === product.id);
    if (isWishlisted) {
      dispatch(removeFromWishlist(product.id));
      toast.success("Removed from wishlist!");
    } else {
      dispatch(addToWishlist(product));
      toast.success("Added to wishlist!");
    }
  };

  return (
    <div className="flex flex-col lg:flex-row gap-8 items-start relative pb-12">
      
      {/* Filters Sidebar - Desktop */}
      <aside className="hidden lg:block w-64 shrink-0 bg-white dark:bg-slate-800 p-6 rounded-2xl border border-slate-100 dark:border-slate-750 shadow-premium transition-colors">
        {renderFilters()}
      </aside>

      {/* Mobile Filters Drawer */}
      <AnimatePresence>
        {sidebarOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              onClick={() => setSidebarOpen(false)}
              className="fixed inset-0 z-40 bg-black lg:hidden"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed inset-y-0 left-0 z-50 w-72 bg-white dark:bg-slate-800 p-6 overflow-y-auto flex flex-col shadow-2xl lg:hidden"
            >
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-700 pb-4 mb-4">
                <span className="font-bold text-slate-850 dark:text-white flex items-center gap-1.5"><FiSliders /> Filters</span>
                <button onClick={() => setSidebarOpen(false)} className="p-1 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-750">
                  <FiX className="w-5 h-5" />
                </button>
              </div>
              {renderFilters(() => setSidebarOpen(false))}
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main product display section */}
      <div className="flex-1 space-y-6 w-full">
        {/* Top bar controls */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-750 shadow-premium transition-colors">
          <div className="space-y-1">
            <h1 className="text-lg font-bold text-slate-800 dark:text-white">
              {filters.category !== 'All' ? `${filters.category}` : 'All Products'}
              {searchQuery && ` for "${searchQuery}"`}
            </h1>
            <p className="text-xs text-slate-400">
              Showing {filteredProducts.length} of {products.length} products
            </p>
          </div>

          <div className="flex items-center gap-2.5 w-full sm:w-auto shrink-0 justify-between sm:justify-end">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden flex items-center gap-1.5 px-4 py-2 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-medium hover:bg-slate-50 dark:hover:bg-slate-750"
            >
              <FiFilter /> Filters
            </button>

            {/* Sort Selector */}
            <div className="flex items-center gap-1 text-sm">
              <span className="text-slate-400 hidden sm:inline">Sort:</span>
              <select
                value={sortBy}
                onChange={(e) => dispatch(setSortBy(e.target.value as any))}
                className="px-3 py-1.5 rounded-xl border border-slate-200 bg-transparent text-slate-700 dark:border-slate-700 dark:text-slate-350 dark:bg-slate-800 focus:outline-none"
              >
                <option value="popularity">Popularity</option>
                <option value="newest">New Arrivals</option>
                <option value="priceLowToHigh">Price: Low to High</option>
                <option value="priceHighToLow">Price: High to Low</option>
                <option value="rating">Customer Rating</option>
              </select>
            </div>
          </div>
        </div>

        {/* Product Grid */}
        {filteredProducts.length > 0 ? (
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProducts.map((product) => {
              const isWishlisted = wishlistItems.some(item => item.id === product.id);
              return (
                <Link
                  key={product.id}
                  to={`/product/${product.id}`}
                  className="group relative bg-white dark:bg-slate-800 rounded-2xl overflow-hidden border border-slate-100 dark:border-slate-750/60 shadow-premium hover:shadow-premium-hover transition-all duration-300 flex flex-col h-full"
                >
                  {/* Wishlist Button */}
                  <button
                    onClick={(e) => handleWishlistToggle(product, e)}
                    className="absolute right-3.5 top-3.5 z-10 w-9 h-9 rounded-full bg-white/80 dark:bg-slate-800/80 backdrop-blur-md border border-slate-100 dark:border-slate-700 flex items-center justify-center text-slate-500 hover:text-red-500 transition-colors shadow-sm"
                  >
                    <FiHeart className={`w-4.5 h-4.5 transition-transform ${isWishlisted ? 'text-red-500 fill-red-500 scale-110' : 'text-slate-500'}`} />
                  </button>

                  {/* Product Image */}
                  <div className="w-full pt-[90%] bg-slate-50 dark:bg-slate-900 relative overflow-hidden shrink-0">
                    <img
                      src={product.images[0]}
                      alt={product.title}
                      className="absolute inset-0 w-full h-full object-contain p-4 group-hover:scale-105 transition-transform duration-350"
                    />
                    {product.discount > 0 && (
                      <div className="absolute left-3.5 top-3.5 bg-red-500 text-white text-[10px] font-extrabold px-2.5 py-0.5 rounded-full shadow-sm">
                        {product.discount}% OFF
                      </div>
                    )}
                    {product.stock === 0 && (
                      <div className="absolute inset-0 bg-slate-950/40 backdrop-blur-xs flex items-center justify-center text-white text-xs font-bold uppercase tracking-wider">
                        Out of Stock
                      </div>
                    )}
                  </div>

                  {/* Product Info */}
                  <div className="p-4 flex flex-col flex-1 justify-between gap-3">
                    <div className="space-y-1.5">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{product.brand}</span>
                      <h3 className="text-sm font-semibold text-slate-850 dark:text-white line-clamp-2 leading-snug group-hover:text-primary-DEFAULT transition-colors">
                        {product.title}
                      </h3>

                      {/* Rating */}
                      <div className="flex items-center gap-1">
                        <div className="flex text-amber-400">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <svg key={i} className={`w-3.5 h-3.5 ${i < Math.round(product.rating) ? 'fill-current' : 'text-slate-200 dark:text-slate-700'}`} viewBox="0 0 20 20">
                              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                            </svg>
                          ))}
                        </div>
                        <span className="text-[11px] font-medium text-slate-450 dark:text-slate-400">({product.reviewCount || 0})</span>
                      </div>
                    </div>

                    <div className="flex items-end justify-between mt-auto">
                      {/* Pricing */}
                      <div className="space-y-0.5">
                        <div className="flex items-baseline gap-1.5">
                          <span className="text-base font-extrabold text-slate-900 dark:text-white">${product.price.toLocaleString()}</span>
                          {product.mrp > product.price && (
                            <span className="text-xs text-slate-400 line-through">${product.mrp.toLocaleString()}</span>
                          )}
                        </div>
                      </div>

                      {/* Quick Add Cart */}
                      <button
                        disabled={product.stock === 0}
                        onClick={(e) => handleAddToCart(product, e)}
                        className="w-8 h-8 rounded-lg bg-primary-DEFAULT text-white flex items-center justify-center hover:bg-primary-dark active:scale-95 disabled:bg-slate-200 dark:disabled:bg-slate-700 disabled:text-slate-400 dark:disabled:text-slate-500 transition-all cursor-pointer"
                      >
                        <FiShoppingBag className="w-4.5 h-4.5" />
                      </button>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        ) : (
          <div className="p-12 text-center bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-750 shadow-premium transition-colors space-y-4">
            <span className="inline-flex p-4 rounded-full bg-slate-50 dark:bg-slate-900 text-slate-400">
              <FiX className="w-8 h-8 animate-pulse" />
            </span>
            <h2 className="text-xl font-bold text-slate-850 dark:text-white">No products found</h2>
            <p className="text-sm text-slate-550 dark:text-slate-400 max-w-sm mx-auto">
              We couldn't match any tech items to your filter criteria. Try adjusting the tags, prices, or search keywords.
            </p>
            <button
              onClick={() => dispatch(resetFilters())}
              className="px-5 py-2 bg-primary-DEFAULT text-white rounded-full hover:bg-primary-dark font-medium shadow-md cursor-pointer transition-all"
            >
              Reset Filters
            </button>
          </div>
        )}
      </div>

    </div>
  );

  // Filters Renderer Component
  function renderFilters(onApply?: () => void) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-700 pb-3">
          <h3 className="font-bold text-slate-850 dark:text-white flex items-center gap-1.5"><FiFilter className="w-4 h-4" /> Filters</h3>
          <button 
            onClick={() => {
              dispatch(resetFilters());
              if (onApply) onApply();
            }}
            className="text-xs font-semibold text-primary-DEFAULT hover:underline cursor-pointer"
          >
            Clear All
          </button>
        </div>

        {/* Category list */}
        <div className="space-y-2">
          <h4 className="text-xs font-bold text-slate-405 uppercase tracking-wider">Category</h4>
          <div className="space-y-1 max-h-48 overflow-y-auto pr-1">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => {
                  dispatch(setCategoryFilter(cat));
                  if (onApply) onApply();
                }}
                className={`w-full text-left px-2 py-1.5 rounded-lg text-sm transition-colors ${
                  filters.category === cat 
                    ? 'bg-primary-DEFAULT/10 text-primary-DEFAULT font-semibold dark:bg-primary-DEFAULT/20' 
                    : 'text-slate-650 hover:bg-slate-50 dark:text-slate-350 dark:hover:bg-slate-750'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Brand Checklist */}
        {availableBrands.length > 0 && (
          <div className="space-y-2.5">
            <h4 className="text-xs font-bold text-slate-405 uppercase tracking-wider">Brand</h4>
            <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
              {availableBrands.map((brand) => (
                <label key={brand} className="flex items-center gap-2 text-sm text-slate-650 dark:text-slate-350 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={filters.brand.includes(brand)}
                    onChange={() => handleFilterToggle('brand', brand)}
                    className="rounded border-slate-300 text-primary-DEFAULT focus:ring-primary-DEFAULT h-4 w-4"
                  />
                  <span>{brand}</span>
                </label>
              ))}
            </div>
          </div>
        )}

        {/* Price Slider */}
        <div className="space-y-2.5">
          <h4 className="text-xs font-bold text-slate-405 uppercase tracking-wider">Price Range</h4>
          <div className="space-y-2">
            <input
              type="range"
              min={0}
              max={maxPriceLimit}
              value={filters.priceRange[1]}
              onChange={(e) => dispatch(updateFilters({ priceRange: [filters.priceRange[0], parseInt(e.target.value)] }))}
              className="w-full h-1.5 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-primary-DEFAULT"
            />
            <div className="flex items-center justify-between text-xs font-semibold text-slate-550 dark:text-slate-400">
              <span>$0</span>
              <span>Max: ${filters.priceRange[1].toLocaleString()}</span>
            </div>
          </div>
        </div>

        {/* RAM Option (if items exist) */}
        {availableSpecs.ram.length > 0 && (
          <div className="space-y-2.5">
            <h4 className="text-xs font-bold text-slate-405 uppercase tracking-wider">System Memory (RAM)</h4>
            <div className="space-y-2">
              {availableSpecs.ram.map((val) => (
                <label key={val} className="flex items-center gap-2 text-sm text-slate-650 dark:text-slate-350 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={filters.ram.includes(val)}
                    onChange={() => handleFilterToggle('ram', val)}
                    className="rounded border-slate-300 text-primary-DEFAULT h-4 w-4"
                  />
                  <span>{val}</span>
                </label>
              ))}
            </div>
          </div>
        )}

        {/* Storage Option (if items exist) */}
        {availableSpecs.storage.length > 0 && (
          <div className="space-y-2.5">
            <h4 className="text-xs font-bold text-slate-405 uppercase tracking-wider">Internal Storage</h4>
            <div className="space-y-2">
              {availableSpecs.storage.map((val) => (
                <label key={val} className="flex items-center gap-2 text-sm text-slate-650 dark:text-slate-350 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={filters.storage.includes(val)}
                    onChange={() => handleFilterToggle('storage', val)}
                    className="rounded border-slate-300 text-primary-DEFAULT h-4 w-4"
                  />
                  <span>{val}</span>
                </label>
              ))}
            </div>
          </div>
        )}

        {/* Processor Option (if items exist) */}
        {availableSpecs.processor.length > 0 && (
          <div className="space-y-2.5">
            <h4 className="text-xs font-bold text-slate-405 uppercase tracking-wider">Processor</h4>
            <div className="space-y-2">
              {availableSpecs.processor.map((val) => (
                <label key={val} className="flex items-center gap-2 text-sm text-slate-650 dark:text-slate-350 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={filters.processor.includes(val)}
                    onChange={() => handleFilterToggle('processor', val)}
                    className="rounded border-slate-300 text-primary-DEFAULT h-4 w-4"
                  />
                  <span>{val}</span>
                </label>
              ))}
            </div>
          </div>
        )}

        {/* Availability Switch */}
        <div className="space-y-2.5 border-t border-slate-100 dark:border-slate-700 pt-4">
          <h4 className="text-xs font-bold text-slate-405 uppercase tracking-wider">Availability</h4>
          <label className="flex items-center gap-2 text-sm text-slate-650 dark:text-slate-350 cursor-pointer">
            <input
              type="checkbox"
              checked={filters.availability === 'inStock'}
              onChange={(e) => dispatch(updateFilters({ availability: e.target.checked ? 'inStock' : 'all' }))}
              className="rounded border-slate-300 text-primary-DEFAULT h-4 w-4"
            />
            <span>Exclude Out of Stock</span>
          </label>
        </div>

        {onApply && (
          <button
            onClick={onApply}
            className="w-full py-2 bg-primary-DEFAULT text-white rounded-xl font-bold hover:bg-primary-dark shadow-md"
          >
            Apply Filters
          </button>
        )}
      </div>
    );
  }
};
export default Search;
