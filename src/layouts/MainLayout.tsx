import React, { useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '../firebase/config';
import { saveUserProfileInDb } from '../services/auth';
import { setUser, setLoading } from '../redux/slices/authSlice';
import { dbFetchProducts, dbFetchCart, dbFetchWishlist, dbSyncCart, dbSyncWishlist } from '../services/db';
import { setProducts, setProductsLoading, setProductsError } from '../redux/slices/productSlice';
import { setCartState, clearCart } from '../redux/slices/cartSlice';
import { setWishlistState, clearWishlist } from '../redux/slices/wishlistSlice';
import { Header } from '../components/layout/Header';
import { Footer } from '../components/layout/Footer';
import { Toaster } from 'react-hot-toast';
import { RootState } from '../redux/store';

export const MainLayout: React.FC = () => {
  const dispatch = useDispatch();
  const authState = useSelector((state: RootState) => state.auth);
  const cartState = useSelector((state: RootState) => state.cart);
  const wishlistState = useSelector((state: RootState) => state.wishlist);

  // 1. Fetch products once on app initialization
  useEffect(() => {
    const fetchCatalog = async () => {
      dispatch(setProductsLoading(true));
      try {
        const catalog = await dbFetchProducts();
        dispatch(setProducts(catalog));
      } catch (error: any) {
        console.error("Error fetching catalog: ", error);
        dispatch(setProductsError(error.message || "Failed to load catalog. Please check connection."));
      }
    };
    fetchCatalog();
  }, [dispatch]);

  // 2. Subscribe to Firebase Authentication state change
  useEffect(() => {
    dispatch(setLoading(true));
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        try {
          // Sync profile details
          const profile = await saveUserProfileInDb(firebaseUser);
          dispatch(setUser(profile));

          // Sync cart from Firestore
          const dbCart = await dbFetchCart(firebaseUser.uid);
          if (dbCart) {
            dispatch(setCartState({
              items: dbCart.items,
              savedForLater: dbCart.savedForLater
            }));
          } else {
            // If Firestore is empty, see if we have local guest items and sync them
            const guestCart = localStorage.getItem('guest_cart');
            const guestSaved = localStorage.getItem('guest_saved_later');
            const items = guestCart ? JSON.parse(guestCart) : [];
            const savedForLater = guestSaved ? JSON.parse(guestSaved) : [];
            
            if (items.length > 0 || savedForLater.length > 0) {
              await dbSyncCart(firebaseUser.uid, items, savedForLater);
              dispatch(setCartState({ items, savedForLater }));
              localStorage.removeItem('guest_cart');
              localStorage.removeItem('guest_saved_later');
            }
          }

          // Sync wishlist from Firestore
          const dbWishlist = await dbFetchWishlist(firebaseUser.uid);
          dispatch(setWishlistState(dbWishlist));

        } catch (error) {
          console.error("Auth state synchronization error: ", error);
          dispatch(setUser(null));
        }
      } else {
        // Handle guest user
        dispatch(setUser(null));
        dispatch(clearCart());
        dispatch(clearWishlist());
        
        // Restore local storage guest items if present
        const guestCart = localStorage.getItem('guest_cart');
        const guestSaved = localStorage.getItem('guest_saved_later');
        const items = guestCart ? JSON.parse(guestCart) : [];
        const savedForLater = guestSaved ? JSON.parse(guestSaved) : [];
        dispatch(setCartState({ items, savedForLater }));
        
        const guestWish = localStorage.getItem('guest_wishlist');
        const wishlistItems = guestWish ? JSON.parse(guestWish) : [];
        dispatch(setWishlistState(wishlistItems));
      }
    });

    return () => unsubscribe();
  }, [dispatch]);

  // 3. Write cart and wishlist changes to database (sync state)
  // For authenticated users, sync to Firestore. For guest users, save to LocalStorage.
  useEffect(() => {
    if (authState.isAuthenticated && authState.user) {
      dbSyncCart(authState.user.uid, cartState.items, cartState.savedForLater);
    } else if (!authState.loading) {
      localStorage.setItem('guest_cart', JSON.stringify(cartState.items));
      localStorage.setItem('guest_saved_later', JSON.stringify(cartState.savedForLater));
    }
  }, [cartState.items, cartState.savedForLater, authState.isAuthenticated, authState.user, authState.loading]);

  useEffect(() => {
    if (authState.isAuthenticated && authState.user) {
      dbSyncWishlist(authState.user.uid, wishlistState.items);
    } else if (!authState.loading) {
      localStorage.setItem('guest_wishlist', JSON.stringify(wishlistState.items));
    }
  }, [wishlistState.items, authState.isAuthenticated, authState.user, authState.loading]);

  return (
    <div className="flex flex-col min-h-screen bg-slate-50 text-slate-800 dark:bg-slate-900 dark:text-slate-100 transition-colors duration-200">
      <Header />
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <Outlet />
      </main>
      <Footer />
      
      {/* Toast Notification Container */}
      <Toaster 
        position="top-right" 
        toastOptions={{
          className: 'dark:bg-slate-800 dark:text-white dark:border dark:border-slate-700 font-sans shadow-md',
          duration: 3500,
          style: {
            borderRadius: '12px',
          }
        }} 
      />
    </div>
  );
};
export default MainLayout;
