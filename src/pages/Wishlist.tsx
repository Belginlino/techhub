import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Link } from 'react-router-dom';
import { RootState } from '../redux/store';
import { removeFromWishlist } from '../redux/slices/wishlistSlice';
import { addToCart } from '../redux/slices/cartSlice';
import { toast } from 'react-hot-toast';
import { FiHeart, FiShoppingCart, FiTrash2, FiArrowRight, FiStar } from 'react-icons/fi';
import { Product } from '../redux/slices/productSlice';

export const Wishlist: React.FC = () => {
  const dispatch = useDispatch();
  const wishlistItems = useSelector((state: RootState) => state.wishlist.items);

  const handleMoveToCart = (product: any) => {
    if (product.stock === 0) {
      toast.error("This item is out of stock and cannot be added to the cart.");
      return;
    }
    // Cast appropriately or create dummy Product
    const fullProduct = { ...product } as Product;
    dispatch(addToCart({ product: fullProduct, quantity: 1 }));
    dispatch(removeFromWishlist(product.id));
    toast.success("Item moved to shopping cart!");
  };

  if (wishlistItems.length === 0) {
    return (
      <div className="py-16 text-center space-y-4 max-w-md mx-auto">
        <div className="w-16 h-16 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-400 flex items-center justify-center mx-auto">
          <FiHeart className="w-8 h-8" />
        </div>
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">Your Wishlist is Empty</h2>
        <p className="text-sm text-slate-500">
          Save your favorite laptops, gadgets, and accessories here to keep track of them.
        </p>
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 px-6 py-2.5 bg-primary-DEFAULT hover:bg-primary-dark text-white rounded-full font-bold shadow-md shadow-primary-light/15 transition-all"
        >
          Explore Catalog <FiArrowRight />
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-16">
      <h1 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
        My Wishlist ({wishlistItems.length} items)
      </h1>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
        {wishlistItems.map((item) => {
          const prod = item.product;
          return (
            <div
              key={prod.id}
              className="group relative bg-white dark:bg-slate-800 rounded-2xl overflow-hidden border border-slate-100 dark:border-slate-750 shadow-premium hover:shadow-premium-hover transition-all duration-300 flex flex-col h-full"
            >
              {/* Delete from wishlist button */}
              <button
                onClick={() => {
                  dispatch(removeFromWishlist(prod.id));
                  toast.success("Item removed from wishlist.");
                }}
                className="absolute right-3 top-3 z-10 w-8 h-8 rounded-full bg-white/90 dark:bg-slate-800/90 border border-slate-100 dark:border-slate-750 flex items-center justify-center text-slate-405 hover:text-red-500 transition-colors shadow-sm"
              >
                <FiTrash2 className="w-4 h-4" />
              </button>

              {/* Product Image */}
              <div className="w-full pt-[90%] bg-slate-50 dark:bg-slate-900 relative overflow-hidden shrink-0">
                <img
                  src={prod.images[0]}
                  alt={prod.title}
                  className="absolute inset-0 w-full h-full object-contain p-4 group-hover:scale-105 transition-transform duration-300"
                />
                {prod.stock === 0 && (
                  <div className="absolute inset-0 bg-slate-950/40 backdrop-blur-xs flex items-center justify-center text-white text-xs font-bold uppercase tracking-wider">
                    Out of Stock
                  </div>
                )}
              </div>

              {/* Product Info */}
              <div className="p-4 flex flex-col justify-between flex-1 gap-3">
                <div className="space-y-1">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{prod.brand}</span>
                  <Link to={`/product/${prod.id}`} className="block text-sm font-bold hover:text-primary-DEFAULT transition-colors line-clamp-2 leading-snug">
                    {prod.title}
                  </Link>

                  {/* Rating */}
                  <div className="flex items-center gap-1">
                    <span className="text-xs font-bold text-amber-500 flex items-center gap-0.5"><FiStar className="fill-current" /> {prod.rating}</span>
                  </div>
                </div>

                <div className="space-y-3 pt-2">
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-base font-extrabold text-slate-900 dark:text-white">${prod.price.toLocaleString()}</span>
                    {prod.mrp > prod.price && (
                      <span className="text-xs text-slate-400 line-through">${prod.mrp.toLocaleString()}</span>
                    )}
                  </div>

                  <button
                    disabled={prod.stock === 0}
                    onClick={() => handleMoveToCart(prod)}
                    className="w-full h-9 bg-primary-DEFAULT hover:bg-primary-dark text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 shadow-sm disabled:opacity-40"
                  >
                    <FiShoppingCart className="w-4 h-4" /> Move to Cart
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
export default Wishlist;
