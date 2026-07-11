import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '../../redux/store';
import { useTheme } from '../../context/ThemeContext';
import { setSearchQuery, setCategoryFilter } from '../../redux/slices/productSlice';
import { authSignOut } from '../../services/auth';
import { logout } from '../../redux/slices/authSlice';
import { clearCart } from '../../redux/slices/cartSlice';
import { clearWishlist } from '../../redux/slices/wishlistSlice';
import { toast } from 'react-hot-toast';
import { 
  FiSearch, 
  FiShoppingCart, 
  FiHeart, 
  FiUser, 
  FiSun, 
  FiMoon, 
  FiChevronDown, 
  FiMenu, 
  FiX, 
  FiBell,
  FiTrendingUp,
  FiClock,
  FiShoppingBag,
  FiLogOut
} from 'react-icons/fi';
import { motion, AnimatePresence } from 'framer-motion';

export const Header: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();
  const { darkMode, toggleDarkMode } = useTheme();

  const { user, isAuthenticated } = useSelector((state: RootState) => state.auth);
  const { items: cartItems } = useSelector((state: RootState) => state.cart);
  const { items: wishlistItems } = useSelector((state: RootState) => state.wishlist);
  const { products } = useSelector((state: RootState) => state.products);

  const [searchVal, setSearchVal] = useState('');
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [recentSearches, setRecentSearches] = useState<string[]>(() => {
    const saved = localStorage.getItem('recentSearches');
    return saved ? JSON.parse(saved) : [];
  });

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const [categoriesDropdownOpen, setCategoriesDropdownOpen] = useState(false);

  const suggestionRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);
  const categoryRef = useRef<HTMLDivElement>(null);

  const categories = [
    "Mobiles", "Laptops", "Gaming", "PC Components", "Keyboard", 
    "Mouse", "SSD", "Monitor", "Smart Watch", "Tablet", "Accessories"
  ];

  // Close suggestions and dropdowns on click outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (suggestionRef.current && !suggestionRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
      }
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setProfileDropdownOpen(false);
      }
      if (categoryRef.current && !categoryRef.current.contains(event.target as Node)) {
        setCategoriesDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Update suggestions on search input change
  useEffect(() => {
    if (searchVal.trim().length > 1) {
      const filtered = products
        .filter(p => p.title.toLowerCase().includes(searchVal.toLowerCase()) || p.brand.toLowerCase().includes(searchVal.toLowerCase()))
        .map(p => p.title)
        .slice(0, 5);
      
      const brandFiltered = products
        .filter(p => p.brand.toLowerCase().includes(searchVal.toLowerCase()))
        .map(p => p.brand);
        
      const uniqueSuggs = Array.from(new Set([...brandFiltered, ...filtered])).slice(0, 6);
      setSuggestions(uniqueSuggs);
    } else {
      setSuggestions([]);
    }
  }, [searchVal, products]);

  // Sync searchVal with global store if path is search
  useEffect(() => {
    if (!location.pathname.startsWith('/search') && !location.pathname.startsWith('/category')) {
      setSearchVal('');
    }
  }, [location]);

  const handleSearchSubmit = (e?: React.FormEvent, valueToSearch?: string) => {
    if (e) e.preventDefault();
    const queryStr = valueToSearch !== undefined ? valueToSearch : searchVal;
    if (queryStr.trim()) {
      // Save to recent searches
      const updatedSearches = [queryStr, ...recentSearches.filter(s => s !== queryStr)].slice(0, 5);
      setRecentSearches(updatedSearches);
      localStorage.setItem('recentSearches', JSON.stringify(updatedSearches));

      dispatch(setSearchQuery(queryStr));
      dispatch(setCategoryFilter('All'));
      setShowSuggestions(false);
      setMobileMenuOpen(false);
      navigate(`/search?q=${encodeURIComponent(queryStr)}`);
    }
  };

  const handleCategorySelect = (category: string) => {
    dispatch(setCategoryFilter(category));
    dispatch(setSearchQuery(''));
    setCategoriesDropdownOpen(false);
    setMobileMenuOpen(false);
    navigate(`/category/${category.toLowerCase().replace(/\s+/g, '-')}`);
  };

  const handleLogout = async () => {
    try {
      await authSignOut();
      dispatch(logout());
      dispatch(clearCart());
      dispatch(clearWishlist());
      toast.success("Successfully logged out!");
      navigate('/');
    } catch (error) {
      toast.error("Logout failed. Please try again.");
    }
  };

  return (
    <header className="sticky top-0 z-50 w-full transition-shadow duration-300 shadow-premium border-b border-slate-100 bg-white/95 dark:bg-slate-900/95 dark:border-slate-800 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2 shrink-0 group">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-primary-DEFAULT to-indigo-600 flex items-center justify-center text-white shadow-md shadow-primary-light/20">
            <FiShoppingBag className="w-5 h-5 group-hover:scale-110 transition-transform duration-200" />
          </div>
          <span className="text-xl font-bold bg-gradient-to-r from-slate-900 via-primary-DEFAULT to-indigo-600 dark:from-white dark:via-primary-light dark:to-indigo-400 bg-clip-text text-transparent tracking-tight">
            TechHub
          </span>
        </Link>

        {/* Categories Dropdown Desktop */}
        <div className="hidden md:block shrink-0" ref={categoryRef}>
          <button 
            onClick={() => setCategoriesDropdownOpen(!categoriesDropdownOpen)}
            className="flex items-center gap-1.5 px-3 py-2 text-sm font-medium rounded-lg text-slate-700 hover:text-primary-DEFAULT hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800 transition-colors"
          >
            <span>Categories</span>
            <FiChevronDown className={`w-4 h-4 transition-transform duration-200 ${categoriesDropdownOpen ? 'rotate-180' : ''}`} />
          </button>

          <AnimatePresence>
            {categoriesDropdownOpen && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                transition={{ duration: 0.15 }}
                className="absolute top-14 left-44 w-60 rounded-xl border border-slate-100 bg-white shadow-xl py-2 dark:bg-slate-800 dark:border-slate-700"
              >
                {categories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => handleCategorySelect(cat)}
                    className="w-full text-left px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50 hover:text-primary-DEFAULT dark:text-slate-300 dark:hover:bg-slate-750 transition-colors"
                  >
                    {cat}
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Search Bar */}
        <div className="flex-1 max-w-lg relative" ref={suggestionRef}>
          <form onSubmit={(e) => handleSearchSubmit(e)} className="w-full relative">
            <input
              type="text"
              placeholder="Search gadgets, accessories, brands..."
              value={searchVal}
              onChange={(e) => {
                setSearchVal(e.target.value);
                setShowSuggestions(true);
              }}
              onFocus={() => setShowSuggestions(true)}
              className="w-full h-10 pl-4 pr-10 rounded-full text-sm border border-slate-200 bg-slate-50 text-slate-900 focus:outline-none focus:border-primary-DEFAULT focus:ring-1 focus:ring-primary-DEFAULT focus:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:focus:bg-slate-900 transition-all"
            />
            <button 
              type="submit"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-primary-DEFAULT dark:hover:text-primary-light"
            >
              <FiSearch className="w-5 h-5" />
            </button>
          </form>

          {/* Autocomplete / Search History */}
          <AnimatePresence>
            {showSuggestions && (searchVal.trim().length > 0 || recentSearches.length > 0) && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                className="absolute left-0 right-0 top-12 rounded-2xl border border-slate-100 bg-white/95 dark:bg-slate-800/95 dark:border-slate-700 shadow-xl overflow-hidden backdrop-blur-md"
              >
                {/* Search Suggestions */}
                {suggestions.length > 0 && (
                  <div className="py-2">
                    <div className="px-4 py-1.5 text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                      <FiTrendingUp className="w-3.5 h-3.5" /> Suggestions
                    </div>
                    {suggestions.map((item, index) => (
                      <button
                        key={index}
                        onClick={() => {
                          setSearchVal(item);
                          handleSearchSubmit(undefined, item);
                        }}
                        className="w-full text-left px-4 py-2.5 text-sm hover:bg-slate-50 dark:hover:bg-slate-700 flex items-center gap-2.5 text-slate-700 dark:text-slate-300 transition-colors"
                      >
                        <FiSearch className="w-4 h-4 text-slate-400" />
                        <span>{item}</span>
                      </button>
                    ))}
                  </div>
                )}

                {/* Recent Searches */}
                {recentSearches.length > 0 && (
                  <div className="border-t border-slate-50 dark:border-slate-750 py-2">
                    <div className="px-4 py-1.5 text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                      <FiClock className="w-3.5 h-3.5" /> Recent Searches
                    </div>
                    {recentSearches.map((item, index) => (
                      <button
                        key={index}
                        onClick={() => {
                          setSearchVal(item);
                          handleSearchSubmit(undefined, item);
                        }}
                        className="w-full text-left px-4 py-2.5 text-sm hover:bg-slate-50 dark:hover:bg-slate-700 flex items-center gap-2.5 text-slate-600 dark:text-slate-400 transition-colors"
                      >
                        <FiClock className="w-4 h-4 text-slate-400" />
                        <span>{item}</span>
                      </button>
                    ))}
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Desktop Navigation Controls */}
        <div className="hidden lg:flex items-center gap-1">
          {/* Dark Mode Toggle */}
          <button
            onClick={toggleDarkMode}
            className="p-2.5 rounded-full text-slate-600 hover:text-primary-DEFAULT hover:bg-slate-50 dark:text-slate-300 dark:hover:text-primary-light dark:hover:bg-slate-800 transition-colors"
            aria-label="Toggle dark mode"
          >
            {darkMode ? <FiSun className="w-5 h-5" /> : <FiMoon className="w-5 h-5" />}
          </button>

          {/* Wishlist Icon */}
          <Link
            to="/wishlist"
            className="p-2.5 rounded-full text-slate-600 hover:text-primary-DEFAULT hover:bg-slate-50 dark:text-slate-300 dark:hover:text-primary-light dark:hover:bg-slate-800 transition-colors relative"
            aria-label="Wishlist"
          >
            <FiHeart className="w-5 h-5" />
            {wishlistItems.length > 0 && (
              <span className="absolute top-1.5 right-1.5 w-4 h-4 bg-accent-DEFAULT text-white text-[10px] font-bold rounded-full flex items-center justify-center animate-pulse">
                {wishlistItems.length}
              </span>
            )}
          </Link>

          {/* Cart Icon */}
          <Link
            to="/cart"
            className="p-2.5 rounded-full text-slate-600 hover:text-primary-DEFAULT hover:bg-slate-50 dark:text-slate-300 dark:hover:text-primary-light dark:hover:bg-slate-800 transition-colors relative"
            aria-label="Cart"
          >
            <FiShoppingCart className="w-5 h-5" />
            {cartItems.length > 0 && (
              <span className="absolute top-1.5 right-1.5 w-4 h-4 bg-primary-DEFAULT text-white text-[10px] font-bold rounded-full flex items-center justify-center animate-bounce">
                {cartItems.reduce((acc, item) => acc + item.quantity, 0)}
              </span>
            )}
          </Link>

          {/* Profile Menu Dropdown */}
          <div className="relative ml-2" ref={profileRef}>
            {isAuthenticated && user ? (
              <>
                <button
                  onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                  className="flex items-center gap-1.5 focus:outline-none"
                >
                  <img
                    src={user.photoURL || `https://api.dicebear.com/7.x/adventurer/svg?seed=${user.uid}`}
                    alt={user.displayName || "User"}
                    className="w-8 h-8 rounded-full border-2 border-primary-DEFAULT shadow-sm bg-slate-100"
                  />
                  <FiChevronDown className="w-4 h-4 text-slate-500" />
                </button>

                <AnimatePresence>
                  {profileDropdownOpen && (
                    <motion.div 
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 10 }}
                      className="absolute right-0 top-10 w-52 rounded-xl border border-slate-100 bg-white py-2 dark:bg-slate-800 dark:border-slate-700 shadow-xl overflow-hidden"
                    >
                      <div className="px-4 py-2 border-b border-slate-50 dark:border-slate-750">
                        <p className="text-xs font-semibold text-slate-400">Signed in as</p>
                        <p className="text-sm font-medium text-slate-800 dark:text-white truncate">{user.displayName || 'TechHub User'}</p>
                      </div>
                      
                      {user.role === 'admin' && (
                        <Link
                          to="/admin/dashboard"
                          onClick={() => setProfileDropdownOpen(false)}
                          className="block px-4 py-2.5 text-sm text-amber-600 font-semibold hover:bg-slate-50 dark:hover:bg-slate-750"
                        >
                          Admin Panel
                        </Link>
                      )}

                      <Link
                        to="/account/dashboard"
                        onClick={() => setProfileDropdownOpen(false)}
                        className="block px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-750"
                      >
                        My Account
                      </Link>

                      <Link
                        to="/account/orders"
                        onClick={() => setProfileDropdownOpen(false)}
                        className="block px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-750"
                      >
                        My Orders
                      </Link>

                      <button
                        onClick={() => {
                          setProfileDropdownOpen(false);
                          handleLogout();
                        }}
                        className="w-full text-left px-4 py-2.5 text-sm text-red-600 hover:bg-slate-50 dark:hover:bg-slate-750 font-medium flex items-center gap-2"
                      >
                        <FiLogOut className="w-4 h-4" /> Sign Out
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </>
            ) : (
              <Link
                to="/login"
                className="inline-flex items-center justify-center px-4 py-2 text-sm font-semibold text-white bg-primary-DEFAULT hover:bg-primary-dark rounded-full shadow-md shadow-primary-light/10 transition-all"
              >
                Sign In
              </Link>
            )}
          </div>
        </div>

        {/* Mobile menu trigger */}
        <div className="flex items-center gap-2 lg:hidden">
          {/* Dark Mode Mobile */}
          <button
            onClick={toggleDarkMode}
            className="p-2 rounded-lg text-slate-600 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            {darkMode ? <FiSun className="w-5 h-5" /> : <FiMoon className="w-5 h-5" />}
          </button>
          
          {/* Cart Icon Mobile */}
          <Link
            to="/cart"
            className="p-2 rounded-lg text-slate-600 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800 relative"
          >
            <FiShoppingCart className="w-5 h-5" />
            {cartItems.length > 0 && (
              <span className="absolute top-1 right-1 w-4 h-4 bg-primary-DEFAULT text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                {cartItems.reduce((acc, item) => acc + item.quantity, 0)}
              </span>
            )}
          </Link>

          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 rounded-lg text-slate-600 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            {mobileMenuOpen ? <FiX className="w-6 h-6" /> : <FiMenu className="w-6 h-6" />}
          </button>
        </div>

      </div>

      {/* Mobile Drawer menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="lg:hidden border-t border-slate-100 bg-white dark:bg-slate-900 dark:border-slate-800 overflow-hidden shadow-inner"
          >
            <div className="px-4 py-4 space-y-3">
              {/* Profile Card if Logged in */}
              {isAuthenticated && user ? (
                <div className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-slate-800 rounded-xl">
                  <img
                    src={user.photoURL || `https://api.dicebear.com/7.x/adventurer/svg?seed=${user.uid}`}
                    alt="profile"
                    className="w-10 h-10 rounded-full border border-primary-DEFAULT bg-white"
                  />
                  <div>
                    <h4 className="text-sm font-semibold text-slate-800 dark:text-white">{user.displayName}</h4>
                    <p className="text-xs text-slate-400">{user.email}</p>
                  </div>
                </div>
              ) : null}

              {/* Category links */}
              <div>
                <h3 className="px-3 text-xs font-semibold text-slate-400 uppercase tracking-wider">Categories</h3>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  {categories.map((cat) => (
                    <button
                      key={cat}
                      onClick={() => handleCategorySelect(cat)}
                      className="text-left px-3 py-2 rounded-lg text-sm text-slate-700 hover:bg-slate-50 hover:text-primary-DEFAULT dark:text-slate-300 dark:hover:bg-slate-800"
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              {/* Navigation Links */}
              <div className="border-t border-slate-100 dark:border-slate-800 pt-3 space-y-1">
                {isAuthenticated ? (
                  <>
                    {user?.role === 'admin' && (
                      <Link
                        to="/admin/dashboard"
                        onClick={() => setMobileMenuOpen(false)}
                        className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium text-amber-600 hover:bg-slate-50 dark:hover:bg-slate-800"
                      >
                        Admin Dashboard
                      </Link>
                    )}
                    <Link
                      to="/account/dashboard"
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800"
                    >
                      <FiUser className="w-4.5 h-4.5" /> My Account
                    </Link>
                    <Link
                      to="/account/orders"
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800"
                    >
                      <FiShoppingBag className="w-4.5 h-4.5" /> My Orders
                    </Link>
                    <Link
                      to="/wishlist"
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800"
                    >
                      <FiHeart className="w-4.5 h-4.5" /> Wishlist ({wishlistItems.length})
                    </Link>
                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium text-red-600 hover:bg-slate-50 dark:hover:bg-slate-800"
                    >
                      <FiLogOut className="w-4.5 h-4.5" /> Sign Out
                    </button>
                  </>
                ) : (
                  <Link
                    to="/login"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex w-full items-center justify-center px-4 py-2.5 text-sm font-semibold text-white bg-primary-DEFAULT hover:bg-primary-dark rounded-xl"
                  >
                    Sign In
                  </Link>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};
