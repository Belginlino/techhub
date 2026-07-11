import React, { useEffect, useState } from 'react';
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { RootState } from '../redux/store';
import { useTheme } from '../context/ThemeContext';
import { 
  FiGrid, 
  FiBox, 
  FiShoppingBag, 
  FiPercent, 
  FiStar, 
  FiHome, 
  FiMenu, 
  FiX, 
  FiSun, 
  FiMoon 
} from 'react-icons/fi';
import { motion, AnimatePresence } from 'framer-motion';

export const AdminLayout: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, isAuthenticated, loading } = useSelector((state: RootState) => state.auth);
  const { darkMode, toggleDarkMode } = useTheme();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Authorization check
  useEffect(() => {
    if (!loading) {
      if (!isAuthenticated || !user) {
        navigate('/login');
      } else if (user.role !== 'admin') {
        navigate('/403'); // Forbidden page
      }
    }
  }, [isAuthenticated, user, loading, navigate]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-900">
        <div className="w-12 h-12 border-4 border-primary-DEFAULT border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!user || user.role !== 'admin') {
    return null; // Don't render while redirecting
  }

  const navLinks = [
    { name: 'Dashboard', path: '/admin/dashboard', icon: FiGrid },
    { name: 'Products Catalog', path: '/admin/products', icon: FiBox },
    { name: 'Orders Management', path: '/admin/orders', icon: FiShoppingBag },
    { name: 'Coupons Manager', path: '/admin/coupons', icon: FiPercent },
    { name: 'Reviews Moderator', path: '/admin/reviews', icon: FiStar },
  ];

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-800 dark:bg-slate-900 dark:text-slate-100 transition-colors duration-200">
      
      {/* Sidebar - Desktop */}
      <aside className="hidden lg:flex flex-col w-64 border-r border-slate-200 bg-white dark:bg-slate-800 dark:border-slate-700 shrink-0">
        <div className="h-16 flex items-center px-6 border-b border-slate-200 dark:border-slate-700 gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-amber-500 flex items-center justify-center text-white font-bold">
            TH
          </div>
          <span className="font-bold text-lg text-slate-800 dark:text-white">Admin Control</span>
        </div>

        <nav className="flex-1 px-4 py-6 space-y-1.5">
          {navLinks.map((link) => {
            const Icon = link.icon;
            const isActive = location.pathname === link.path;
            return (
              <Link
                key={link.name}
                to={link.path}
                className={`flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-xl transition-colors ${
                  isActive 
                    ? 'bg-primary-DEFAULT text-white shadow-md shadow-primary-light/10' 
                    : 'text-slate-600 hover:bg-slate-50 dark:text-slate-350 dark:hover:bg-slate-750'
                }`}
              >
                <Icon className="w-5 h-5 shrink-0" />
                <span>{link.name}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-200 dark:border-slate-700 space-y-2">
          <Link
            to="/"
            className="flex items-center gap-3 px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50 rounded-xl dark:text-slate-350 dark:hover:bg-slate-750"
          >
            <FiHome className="w-4.5 h-4.5" />
            <span>Go to Storefront</span>
          </Link>
          <div className="flex items-center justify-between px-4 py-2 text-xs text-slate-400">
            <span>Theme: {darkMode ? 'Dark' : 'Light'}</span>
            <button 
              onClick={toggleDarkMode}
              className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-700 dark:text-white"
            >
              {darkMode ? <FiSun className="w-4 h-4" /> : <FiMoon className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Header / Sidebar */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="lg:hidden h-16 flex items-center justify-between px-6 border-b border-slate-250 bg-white dark:bg-slate-800 dark:border-slate-700 shadow-sm shrink-0">
          <button 
            onClick={() => setSidebarOpen(true)}
            className="p-1.5 rounded-lg text-slate-650 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-750"
          >
            <FiMenu className="w-6 h-6" />
          </button>
          <span className="font-bold text-slate-800 dark:text-white">Admin Control</span>
          <Link to="/" className="p-2 rounded-lg text-slate-600 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-750">
            <FiHome className="w-5 h-5" />
          </Link>
        </header>

        {/* Sliding Sidebar Drawer - Mobile */}
        <AnimatePresence>
          {sidebarOpen && (
            <>
              {/* Backdrop */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 0.5 }}
                exit={{ opacity: 0 }}
                onClick={() => setSidebarOpen(false)}
                className="fixed inset-0 z-40 bg-black lg:hidden"
              />

              {/* Sidebar */}
              <motion.aside
                initial={{ x: '-100%' }}
                animate={{ x: 0 }}
                exit={{ x: '-100%' }}
                transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                className="fixed inset-y-0 left-0 z-50 w-64 bg-white dark:bg-slate-800 border-r border-slate-200 dark:border-slate-700 flex flex-col shadow-2xl lg:hidden"
              >
                <div className="h-16 flex items-center justify-between px-6 border-b border-slate-200 dark:border-slate-700">
                  <span className="font-bold text-slate-800 dark:text-white">TechHub Admin</span>
                  <button 
                    onClick={() => setSidebarOpen(false)}
                    className="p-1.5 rounded-lg text-slate-600 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-750"
                  >
                    <FiX className="w-5 h-5" />
                  </button>
                </div>

                <nav className="flex-1 px-4 py-6 space-y-1.5">
                  {navLinks.map((link) => {
                    const Icon = link.icon;
                    const isActive = location.pathname === link.path;
                    return (
                      <Link
                        key={link.name}
                        to={link.path}
                        onClick={() => setSidebarOpen(false)}
                        className={`flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-xl transition-colors ${
                          isActive 
                            ? 'bg-primary-DEFAULT text-white shadow-md' 
                            : 'text-slate-600 hover:bg-slate-50 dark:text-slate-350 dark:hover:bg-slate-750'
                        }`}
                      >
                        <Icon className="w-5 h-5 shrink-0" />
                        <span>{link.name}</span>
                      </Link>
                    );
                  })}
                </nav>

                <div className="p-4 border-t border-slate-200 dark:border-slate-700 space-y-3">
                  <Link
                    to="/"
                    onClick={() => setSidebarOpen(false)}
                    className="flex items-center gap-3 px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50 rounded-xl dark:text-slate-350 dark:hover:bg-slate-750"
                  >
                    <FiHome className="w-4.5 h-4.5" />
                    <span>Go to Storefront</span>
                  </Link>
                  <button 
                    onClick={toggleDarkMode}
                    className="w-full flex items-center justify-between px-4 py-2 text-sm text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-750 rounded-xl"
                  >
                    <span>DarkMode: {darkMode ? 'ON' : 'OFF'}</span>
                    {darkMode ? <FiSun className="w-4 h-4" /> : <FiMoon className="w-4 h-4" />}
                  </button>
                </div>
              </motion.aside>
            </>
          )}
        </AnimatePresence>

        {/* Viewport for sub-routes */}
        <main className="flex-1 overflow-y-auto px-6 py-8">
          <div className="max-w-6xl mx-auto">
            <Outlet />
          </div>
        </main>
      </div>

    </div>
  );
};
export default AdminLayout;
