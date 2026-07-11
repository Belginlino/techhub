import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { RootState } from '../redux/store';
import { Product, setCategoryFilter } from '../redux/slices/productSlice';
import { addToCart } from '../redux/slices/cartSlice';
import { addToWishlist, removeFromWishlist } from '../redux/slices/wishlistSlice';
import { seedDatabase } from '../utils/seed';
import { setProducts } from '../redux/slices/productSlice';
import { dbFetchProducts } from '../services/db';
import { toast } from 'react-hot-toast';
import { 
  FiClock, 
  FiHeart, 
  FiShoppingBag, 
  FiChevronLeft, 
  FiChevronRight, 
  FiTrendingUp, 
  FiZap, 
  FiShield, 
  FiTruck, 
  FiRotateCcw,
  FiDatabase
} from 'react-icons/fi';
import { motion, AnimatePresence } from 'framer-motion';

export const Home: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { products, loading } = useSelector((state: RootState) => state.products);
  const wishlistItems = useSelector((state: RootState) => state.wishlist.items);

  // Hero Slider State
  const [currentSlide, setCurrentSlide] = useState(0);
  const heroSlides = [
    {
      title: "Supercharged MacBook Pro M3",
      subtitle: "Unprecedented speed. Desktop class graphic power on the go.",
      image: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=1200&auto=format&fit=crop&q=80",
      link: "/category/laptops",
      badge: "NEW LAUNCH",
      color: "from-blue-600 to-indigo-850"
    },
    {
      title: "iPhone 15 Pro Titanium",
      subtitle: "Strong. Light. Titanium design. Experience the pro 5x zoom camera.",
      image: "https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=1200&auto=format&fit=crop&q=80",
      link: "/category/mobiles",
      badge: "FEATURED DEAL",
      color: "from-slate-800 to-slate-950"
    },
    {
      title: "PlayStation 5 Console",
      subtitle: "Next-gen immersion. Near-instant load times with ultra-speed SSD.",
      image: "https://images.unsplash.com/photo-1606813907291-d86efa9b94db?w=1200&auto=format&fit=crop&q=80",
      link: "/category/gaming",
      badge: "LIMITED STOCK",
      color: "from-purple-600 to-indigo-950"
    }
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide(prev => (prev + 1) % heroSlides.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [heroSlides.length]);

  const handleSeed = async () => {
    const loadingToast = toast.loading("Seeding sample database...");
    const res = await seedDatabase();
    toast.dismiss(loadingToast);
    if (res.success) {
      toast.success(res.message);
      // Re-fetch products to update store
      const catalog = await dbFetchProducts();
      dispatch(setProducts(catalog));
    } else {
      toast.error(res.message);
    }
  };

  const handleCategorySelect = (category: string) => {
    dispatch(setCategoryFilter(category));
    navigate(`/category/${category.toLowerCase().replace(/\s+/g, '-')}`);
  };

  const handleAddToCart = (product: Product, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (product.stock === 0) {
      toast.error("Product is currently out of stock!");
      return;
    }
    dispatch(addToCart({ product, quantity: 1 }));
    toast.success(`${product.title} added to cart!`);
  };

  const handleWishlistToggle = (product: Product, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const isWishlisted = wishlistItems.some(item => item.id === product.id);
    if (isWishlisted) {
      dispatch(removeFromWishlist(product.id));
      toast.success("Removed from wishlist!");
    } else {
      dispatch(addToWishlist(product));
      toast.success("Added to wishlist!");
    }
  };

  // Sections filtering
  const deals = products.filter(p => p.isDealOfTheDay).slice(0, 4);
  const trending = products.filter(p => p.isTrending).slice(0, 4);
  const laptops = products.filter(p => p.category === 'Laptops').slice(0, 4);
  const gaming = products.filter(p => p.category === 'Gaming').slice(0, 4);

  // Fallback if DB is empty
  const isDbEmpty = !loading && products.length === 0;

  return (
    <div className="space-y-12 pb-12">
      
      {/* Seeding banner for empty database */}
      {isDbEmpty && (
        <motion.div 
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="p-8 border border-amber-200 bg-amber-50 dark:bg-slate-800 dark:border-amber-900 rounded-3xl text-center space-y-4"
        >
          <div className="mx-auto w-12 h-12 rounded-full bg-amber-100 dark:bg-amber-950 flex items-center justify-center text-amber-600 dark:text-amber-400">
            <FiDatabase className="w-6 h-6 animate-bounce" />
          </div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">Firestore Database is Empty</h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 max-w-md mx-auto">
            Get started by seeding TechHub's catalog with 15+ premium products, categories, coupons, and customer reviews.
          </p>
          <button
            onClick={handleSeed}
            className="inline-flex items-center gap-2 px-6 py-2.5 bg-primary-DEFAULT hover:bg-primary-dark text-white rounded-full font-semibold shadow-md transition-all cursor-pointer"
          >
            <FiDatabase className="w-4 h-4" /> Seed Database
          </button>
        </motion.div>
      )}

      {/* Hero Carousel */}
      <div className="relative w-full h-[320px] sm:h-[450px] rounded-3xl overflow-hidden shadow-premium">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentSlide}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6 }}
            className={`absolute inset-0 bg-gradient-to-r ${heroSlides[currentSlide].color} flex items-center`}
          >
            <div className="absolute inset-0 opacity-40 bg-cover bg-center" style={{ backgroundImage: `url(${heroSlides[currentSlide].image})` }} />
            <div className="absolute inset-0 bg-slate-950/20 dark:bg-slate-950/40" />
            
            <div className="relative z-10 max-w-2xl px-8 sm:px-16 text-white space-y-4 sm:space-y-6">
              <span className="inline-block px-3 py-1 bg-white/20 text-[10px] font-bold rounded-full tracking-widest backdrop-blur-md">
                {heroSlides[currentSlide].badge}
              </span>
              <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight">
                {heroSlides[currentSlide].title}
              </h1>
              <p className="text-sm sm:text-lg text-slate-200">
                {heroSlides[currentSlide].subtitle}
              </p>
              <div>
                <Link
                  to={heroSlides[currentSlide].link}
                  className="inline-flex items-center justify-center px-6 py-3 bg-white text-slate-900 font-bold rounded-full hover:bg-slate-100 transition-colors shadow-lg"
                >
                  Shop Now
                </Link>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Controls */}
        <button
          onClick={() => setCurrentSlide(prev => (prev - 1 + heroSlides.length) % heroSlides.length)}
          className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/20 hover:bg-white/40 backdrop-blur-md flex items-center justify-center text-white"
        >
          <FiChevronLeft className="w-6 h-6" />
        </button>
        <button
          onClick={() => setCurrentSlide(prev => (prev + 1) % heroSlides.length)}
          className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/20 hover:bg-white/40 backdrop-blur-md flex items-center justify-center text-white"
        >
          <FiChevronRight className="w-6 h-6" />
        </button>
      </div>

      {/* Trust Badges */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 p-6 bg-white dark:bg-slate-800 rounded-2xl shadow-premium border border-slate-100 dark:border-slate-750 transition-colors">
        <div className="flex items-center gap-3.5 px-2">
          <FiTruck className="w-6 h-6 text-primary-DEFAULT shrink-0" />
          <div>
            <h4 className="text-sm font-bold text-slate-800 dark:text-white">Free Fast Shipping</h4>
            <p className="text-xs text-slate-400">On all orders above $500</p>
          </div>
        </div>
        <div className="flex items-center gap-3.5 px-2 border-l border-slate-105 dark:border-slate-700 max-lg:border-none">
          <FiShield className="w-6 h-6 text-primary-DEFAULT shrink-0" />
          <div>
            <h4 className="text-sm font-bold text-slate-800 dark:text-white">Secure Payments</h4>
            <p className="text-xs text-slate-400">SSL encrypted card details</p>
          </div>
        </div>
        <div className="flex items-center gap-3.5 px-2 border-l border-slate-105 dark:border-slate-700 max-lg:border-none">
          <FiRotateCcw className="w-6 h-6 text-primary-DEFAULT shrink-0" />
          <div>
            <h4 className="text-sm font-bold text-slate-800 dark:text-white">7 Days Return</h4>
            <p className="text-xs text-slate-400">Easy replacement window</p>
          </div>
        </div>
        <div className="flex items-center gap-3.5 px-2 border-l border-slate-105 dark:border-slate-700 max-lg:border-none">
          <FiZap className="w-6 h-6 text-primary-DEFAULT shrink-0" />
          <div>
            <h4 className="text-sm font-bold text-slate-800 dark:text-white">Brand Warranty</h4>
            <p className="text-xs text-slate-400">100% original product warranty</p>
          </div>
        </div>
      </div>

      {/* Dynamic Product Catalog Skeletons */}
      {loading && (
        <div className="space-y-8">
          <div className="h-6 w-48 bg-slate-200 dark:bg-slate-800 animate-pulse rounded-lg" />
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map(idx => (
              <div key={idx} className="h-80 bg-slate-100 dark:bg-slate-800/50 rounded-2xl animate-pulse" />
            ))}
          </div>
        </div>
      )}

      {/* Deals of the Day */}
      {!loading && deals.length > 0 && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
              <FiZap className="text-amber-500 fill-amber-500" /> Today's Deals
            </h2>
            <div className="flex items-center gap-1.5 text-xs text-red-500 font-semibold bg-red-50 dark:bg-red-950/40 px-3 py-1 rounded-full border border-red-100 dark:border-red-900 animate-pulse">
              <FiClock className="w-4 h-4" /> Limited Time Offers
            </div>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {deals.map(prod => renderProductCard(prod))}
          </div>
        </div>
      )}

      {/* Banner Advertisement */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="relative h-48 rounded-2xl overflow-hidden bg-gradient-to-r from-cyan-500 to-blue-600 flex items-center p-8 text-white shadow-premium group">
          <div className="absolute right-4 bottom-0 opacity-20 w-40 h-40 bg-[url('https://images.unsplash.com/photo-1603302576837-37561b2e2302?w=300')] bg-cover group-hover:scale-110 transition-transform duration-300" />
          <div className="space-y-2 z-10 max-w-sm">
            <span className="text-[10px] font-bold tracking-widest bg-white/20 px-2 py-0.5 rounded-full">UP TO 25% OFF</span>
            <h3 className="text-xl font-bold">Premium Gaming Gear</h3>
            <p className="text-xs text-cyan-50">Equip your gaming den with the best mechanical keyboards and mice.</p>
            <button onClick={() => handleCategorySelect("Gaming")} className="text-xs font-bold underline cursor-pointer hover:text-cyan-200">Shop Collection</button>
          </div>
        </div>

        <div className="relative h-48 rounded-2xl overflow-hidden bg-gradient-to-r from-amber-500 to-orange-600 flex items-center p-8 text-white shadow-premium group">
          <div className="absolute right-4 bottom-0 opacity-20 w-40 h-40 bg-[url('https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=300')] bg-cover group-hover:scale-110 transition-transform duration-300" />
          <div className="space-y-2 z-10 max-w-sm">
            <span className="text-[10px] font-bold tracking-widest bg-white/20 px-2 py-0.5 rounded-full">MUST HAVE</span>
            <h3 className="text-xl font-bold">Apple Ecosystem Deals</h3>
            <p className="text-xs text-amber-50">Save big on iPad Air, Apple Watch Ultra 2, and MacBook series.</p>
            <button onClick={() => handleCategorySelect("Tablet")} className="text-xs font-bold underline cursor-pointer hover:text-amber-200">Shop Tablets</button>
          </div>
        </div>
      </div>

      {/* Trending Products */}
      {!loading && trending.length > 0 && (
        <div className="space-y-6">
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
            <FiTrendingUp className="text-primary-DEFAULT" /> Trending Products
          </h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {trending.map(prod => renderProductCard(prod))}
          </div>
        </div>
      )}

      {/* Laptops Collection */}
      {!loading && laptops.length > 0 && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">Laptops Collection</h2>
            <button onClick={() => handleCategorySelect("Laptops")} className="text-sm font-semibold text-primary-DEFAULT hover:underline cursor-pointer">
              View All Laptops
            </button>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {laptops.map(prod => renderProductCard(prod))}
          </div>
        </div>
      )}

      {/* Gaming Collection */}
      {!loading && gaming.length > 0 && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">Gaming Zone</h2>
            <button onClick={() => handleCategorySelect("Gaming")} className="text-sm font-semibold text-primary-DEFAULT hover:underline cursor-pointer">
              Explore Gaming Gear
            </button>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {gaming.map(prod => renderProductCard(prod))}
          </div>
        </div>
      )}

      {/* Brand Logos banner */}
      <div className="py-6 border-y border-slate-100 dark:border-slate-800 transition-colors">
        <h3 className="text-center text-xs font-semibold uppercase tracking-wider text-slate-400 mb-6">
          Partnered Brands
        </h3>
        <div className="flex flex-wrap items-center justify-center gap-8 md:gap-16 opacity-60 dark:opacity-40">
          <span className="text-lg font-bold">APPLE</span>
          <span className="text-lg font-bold">SAMSUNG</span>
          <span className="text-lg font-bold">LOGITECH</span>
          <span className="text-lg font-bold">ASUS</span>
          <span className="text-lg font-bold">DELL</span>
          <span className="text-lg font-bold">SONY</span>
        </div>
      </div>

    </div>
  );

  // Helper renderer to keep code clean and modular
  function renderProductCard(product: Product) {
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
          className="absolute right-3.5 top-3.5 z-10 w-9 h-9 rounded-full bg-white/80 dark:bg-slate-800/80 backdrop-blur-md border border-slate-100 dark:border-slate-700 flex items-center justify-center text-slate-450 hover:text-red-500 transition-colors shadow-sm"
        >
          <FiHeart className={`w-4.5 h-4.5 transition-transform ${isWishlisted ? 'text-red-500 fill-red-500 scale-110' : 'text-slate-500'}`} />
        </button>

        {/* Product Image */}
        <div className="w-full pt-[90%] bg-slate-50 dark:bg-slate-900 relative overflow-hidden shrink-0">
          <img
            src={product.images[0]}
            alt={product.title}
            className="absolute inset-0 w-full h-full object-contain p-4 group-hover:scale-105 transition-transform duration-300"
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
  }
};
export default Home;
