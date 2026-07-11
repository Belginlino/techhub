import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '../redux/store';
import { Product } from '../redux/slices/productSlice';
import { addToCart } from '../redux/slices/cartSlice';
import { addToWishlist, removeFromWishlist } from '../redux/slices/wishlistSlice';
import { 
  dbFetchProductById, 
  dbFetchReviews, 
  dbAddReview, 
  dbDeleteReview, 
  dbLikeReview,
  Review 
} from '../services/db';
import { toast } from 'react-hot-toast';
import { 
  FiHeart, 
  FiShoppingCart, 
  FiShield, 
  FiTruck, 
  FiRotateCcw, 
  FiShare2, 
  FiThumbsUp, 
  FiTrash2, 
  FiStar,
  FiZap
} from 'react-icons/fi';
import { motion } from 'framer-motion';

export const ProductDetails: React.FC = () => {
  const { productId } = useParams<{ productId: string }>();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { user, isAuthenticated } = useSelector((state: RootState) => state.auth);
  const wishlistItems = useSelector((state: RootState) => state.wishlist.items);
  const { products } = useSelector((state: RootState) => state.products);

  const [product, setProduct] = useState<Product | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeImage, setActiveImage] = useState('');
  const [zoomStyle, setZoomStyle] = useState<React.CSSProperties>({});

  // Review submission state
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  // Related products
  const [related, setRelated] = useState<Product[]>([]);

  useEffect(() => {
    const loadProductData = async () => {
      if (!productId) return;
      setLoading(true);
      try {
        const prod = await dbFetchProductById(productId);
        if (prod) {
          setProduct(prod);
          setActiveImage(prod.images[0]);
          
          // Load Reviews
          const revs = await dbFetchReviews(productId);
          setReviews(revs);

          // Find related products in store
          const rel = products
            .filter(p => p.category === prod.category && p.id !== prod.id)
            .slice(0, 4);
          setRelated(rel);
        } else {
          toast.error("Product not found!");
          navigate('/404');
        }
      } catch (err) {
        console.error(err);
        toast.error("Error loading product details.");
      } finally {
        setLoading(false);
      }
    };

    loadProductData();
  }, [productId, products, navigate]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const { left, top, width, height } = e.currentTarget.getBoundingClientRect();
    const x = ((e.pageX - window.scrollX - left) / width) * 100;
    const y = ((e.pageY - window.scrollY - top) / height) * 100;
    setZoomStyle({
      transformOrigin: `${x}% ${y}%`,
      transform: 'scale(1.8)',
    });
  };

  const handleMouseLeave = () => {
    setZoomStyle({
      transformOrigin: 'center',
      transform: 'scale(1)',
    });
  };

  const handleAddToCart = (directBuy = false) => {
    if (!product) return;
    if (product.stock === 0) {
      toast.error("This item is currently sold out.");
      return;
    }
    dispatch(addToCart({ product, quantity: 1 }));
    toast.success(`${product.title} added to cart!`);
    if (directBuy) {
      navigate('/cart');
    }
  };

  const handleWishlistToggle = () => {
    if (!product) return;
    const isWishlisted = wishlistItems.some(item => item.id === product.id);
    if (isWishlisted) {
      dispatch(removeFromWishlist(product.id));
      toast.success("Removed from wishlist!");
    } else {
      dispatch(addToWishlist(product));
      toast.success("Added to wishlist!");
    }
  };

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    toast.success("Product URL copied to clipboard!");
  };

  // Submit Review
  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!product || !user) return;
    if (!comment.trim()) {
      toast.error("Please add a comment for your review!");
      return;
    }

    setSubmittingReview(true);
    try {
      const reviewId = await dbAddReview({
        productId: product.id,
        userId: user.uid,
        userName: user.displayName || "TechHub Customer",
        userPhoto: user.photoURL || undefined,
        rating,
        comment
      });

      toast.success("Review submitted successfully!");
      setComment('');
      setRating(5);

      // Re-fetch reviews and product details to update average scores
      const revs = await dbFetchReviews(product.id);
      setReviews(revs);
      const updatedProd = await dbFetchProductById(product.id);
      if (updatedProd) setProduct(updatedProd);

    } catch (err: any) {
      toast.error(err.message || "Failed to submit review.");
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleDeleteReview = async (reviewId: string) => {
    if (!product) return;
    const confirm = window.confirm("Are you sure you want to delete this review?");
    if (!confirm) return;

    try {
      await dbDeleteReview(reviewId, product.id);
      toast.success("Review deleted.");
      
      // Update local states
      setReviews(reviews.filter(r => r.id !== reviewId));
      const updatedProd = await dbFetchProductById(product.id);
      if (updatedProd) setProduct(updatedProd);
    } catch (err) {
      toast.error("Failed to delete review.");
    }
  };

  const handleLikeReview = async (reviewId: string) => {
    if (!user) {
      toast.error("Please log in to like reviews.");
      return;
    }
    try {
      await dbLikeReview(reviewId, user.uid);
      // Toggle locally
      setReviews(reviews.map(r => {
        if (r.id === reviewId) {
          const likes = r.likes || [];
          const hasLiked = likes.includes(user.uid);
          return {
            ...r,
            likes: hasLiked ? likes.filter(id => id !== user.uid) : [...likes, user.uid]
          };
        }
        return r;
      }));
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) {
    return (
      <div className="space-y-10 animate-pulse py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
          <div className="h-[400px] bg-slate-200 dark:bg-slate-800 rounded-3xl" />
          <div className="space-y-6">
            <div className="h-6 w-32 bg-slate-200 dark:bg-slate-800 rounded-md" />
            <div className="h-10 w-full bg-slate-200 dark:bg-slate-800 rounded-md" />
            <div className="h-6 w-40 bg-slate-200 dark:bg-slate-800 rounded-md" />
            <div className="h-16 w-full bg-slate-200 dark:bg-slate-800 rounded-md" />
            <div className="h-[150px] w-full bg-slate-200 dark:bg-slate-800 rounded-md" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) return null;

  const isWishlisted = wishlistItems.some(item => item.id === product.id);

  // Group specs keys
  const specsEntries = Object.entries(product.specifications || {});

  return (
    <div className="space-y-12 pb-16">
      
      {/* Product Details Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-start bg-white dark:bg-slate-800 p-6 sm:p-8 rounded-3xl border border-slate-100 dark:border-slate-750 shadow-premium transition-colors">
        
        {/* Left Column: Image Gallery */}
        <div className="space-y-4">
          <div 
            className="w-full pt-[90%] bg-slate-50 dark:bg-slate-900 rounded-2xl relative overflow-hidden border border-slate-100 dark:border-slate-750 cursor-zoom-in"
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
          >
            <img
              src={activeImage}
              alt={product.title}
              style={zoomStyle}
              className="absolute inset-0 w-full h-full object-contain p-6 transition-transform duration-75"
            />
            {product.discount > 0 && (
              <div className="absolute left-4 top-4 bg-red-500 text-white text-xs font-extrabold px-3 py-1 rounded-full shadow-md">
                {product.discount}% OFF
              </div>
            )}
          </div>

          {/* Sub Images selector */}
          {product.images.length > 1 && (
            <div className="flex gap-3 overflow-x-auto py-1">
              {product.images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveImage(img)}
                  className={`w-20 h-20 rounded-xl bg-slate-50 dark:bg-slate-900 border-2 overflow-hidden flex items-center justify-center p-2 transition-all ${
                    activeImage === img ? 'border-primary-DEFAULT' : 'border-slate-100 dark:border-slate-700 hover:border-slate-350'
                  }`}
                >
                  <img src={img} alt={`${product.title}-${idx}`} className="w-full h-full object-contain" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right Column: Details Info */}
        <div className="space-y-6">
          <div className="space-y-2 border-b border-slate-100 dark:border-slate-700 pb-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">{product.brand}</span>
              <div className="flex items-center gap-2">
                <button onClick={handleShare} className="p-2 rounded-full hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-550 dark:text-slate-400" title="Share link">
                  <FiShare2 className="w-4.5 h-4.5" />
                </button>
                <button onClick={handleWishlistToggle} className="p-2 rounded-full hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-550 dark:text-slate-400" title="Wishlist">
                  <FiHeart className={`w-4.5 h-4.5 ${isWishlisted ? 'text-red-500 fill-red-500' : ''}`} />
                </button>
              </div>
            </div>
            
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white leading-tight">
              {product.title}
            </h1>

            {/* Rating summary */}
            <div className="flex items-center gap-2 pt-1.5">
              <div className="flex text-amber-400">
                {Array.from({ length: 5 }).map((_, i) => (
                  <FiStar key={i} className={`w-4 h-4 ${i < Math.round(product.rating) ? 'fill-current text-amber-400' : 'text-slate-200 dark:text-slate-700'}`} />
                ))}
              </div>
              <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">{product.rating}</span>
              <span className="text-xs text-slate-400">|</span>
              <span className="text-xs text-slate-400 font-medium">{product.reviewCount || 0} customer reviews</span>
            </div>
          </div>

          {/* Pricing */}
          <div className="space-y-2">
            <div className="flex items-baseline gap-2.5">
              <span className="text-3xl font-black text-slate-900 dark:text-white">${product.price.toLocaleString()}</span>
              {product.mrp > product.price && (
                <>
                  <span className="text-sm text-slate-400 line-through">${product.mrp.toLocaleString()}</span>
                  <span className="text-sm font-bold text-red-500">Save ${(product.mrp - product.price).toLocaleString()} ({product.discount}%)</span>
                </>
              )}
            </div>
            <p className="text-xs text-slate-400">Inclusive of all taxes. Available for EMI payments from $45/month.</p>
          </div>

          {/* Highlights */}
          {product.highlights && product.highlights.length > 0 && (
            <div className="space-y-2 bg-slate-50 dark:bg-slate-900/60 p-4 rounded-2xl border border-slate-100/50 dark:border-slate-750">
              <h4 className="text-xs font-bold text-slate-405 uppercase tracking-wider">Product Highlights</h4>
              <ul className="list-disc list-inside text-sm text-slate-650 dark:text-slate-350 space-y-1.5">
                {product.highlights.map((h, i) => (
                  <li key={i}>{h}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Delivery & Warranty info */}
          <div className="grid grid-cols-3 gap-3 border-y border-slate-100 dark:border-slate-700 py-4 text-center">
            <div className="space-y-1 flex flex-col items-center">
              <FiTruck className="w-5 h-5 text-primary-DEFAULT" />
              <span className="text-xs font-bold text-slate-800 dark:text-slate-200">Fast Delivery</span>
              <span className="text-[10px] text-slate-400">3-4 business days</span>
            </div>
            <div className="space-y-1 flex flex-col items-center border-x border-slate-100 dark:border-slate-700">
              <FiShield className="w-5 h-5 text-primary-DEFAULT" />
              <span className="text-xs font-bold text-slate-800 dark:text-slate-200">Brand Warranty</span>
              <span className="text-[10px] text-slate-400">{product.warranty}</span>
            </div>
            <div className="space-y-1 flex flex-col items-center">
              <FiRotateCcw className="w-5 h-5 text-primary-DEFAULT" />
              <span className="text-xs font-bold text-slate-800 dark:text-slate-200">Return Policy</span>
              <span className="text-[10px] text-slate-400">{product.returnPolicy}</span>
            </div>
          </div>

          {/* Cart / Buy Now actions */}
          <div className="space-y-3 pt-2">
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold">Availability:</span>
              {product.stock > 0 ? (
                <span className="text-sm font-bold text-green-500 bg-green-50 dark:bg-green-950/30 px-2.5 py-0.5 rounded-full">In Stock ({product.stock} items left)</span>
              ) : (
                <span className="text-sm font-bold text-red-500 bg-red-50 dark:bg-red-950/30 px-2.5 py-0.5 rounded-full">Sold Out</span>
              )}
            </div>

            <div className="flex flex-col sm:flex-row gap-4">
              <button
                disabled={product.stock === 0}
                onClick={() => handleAddToCart(false)}
                className="flex-1 h-12 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-800 dark:text-white font-bold flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <FiShoppingCart className="w-5 h-5" /> Add to Cart
              </button>
              <button
                disabled={product.stock === 0}
                onClick={() => handleAddToCart(true)}
                className="flex-1 h-12 rounded-xl bg-primary-DEFAULT hover:bg-primary-dark text-white font-bold flex items-center justify-center gap-2 transition-all shadow-md shadow-primary-light/10 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <FiZap className="w-5 h-5 fill-current" /> Buy Now
              </button>
            </div>
          </div>

          <div className="text-xs text-slate-400 space-y-1">
            <p>Seller: <span className="font-semibold text-slate-600 dark:text-slate-350">{product.sellerInfo}</span></p>
            <p>100% genuine products with manufacturer billing details.</p>
          </div>
        </div>

      </div>

      {/* Description & Technical Specifications */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        {/* Description */}
        <div className="lg:col-span-2 space-y-4 bg-white dark:bg-slate-800 p-6 sm:p-8 rounded-3xl border border-slate-100 dark:border-slate-750 shadow-premium transition-colors">
          <h3 className="text-lg font-bold text-slate-850 dark:text-white pb-3 border-b border-slate-100 dark:border-slate-700">Product Description</h3>
          <p className="text-sm text-slate-600 dark:text-slate-350 leading-relaxed whitespace-pre-line">{product.description}</p>
        </div>

        {/* Tech Specs */}
        <div className="space-y-4 bg-white dark:bg-slate-800 p-6 sm:p-8 rounded-3xl border border-slate-100 dark:border-slate-750 shadow-premium transition-colors">
          <h3 className="text-lg font-bold text-slate-850 dark:text-white pb-3 border-b border-slate-100 dark:border-slate-700">Specifications</h3>
          
          {specsEntries.length > 0 ? (
            <div className="divide-y divide-slate-100 dark:divide-slate-700">
              {specsEntries.map(([key, value]) => (
                <div key={key} className="grid grid-cols-2 py-2.5 text-xs">
                  <span className="font-bold text-slate-400 uppercase tracking-wider shrink-0">{key}</span>
                  <span className="font-medium text-slate-700 dark:text-slate-200">{value}</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-slate-400">No specifications listed.</p>
          )}
        </div>
      </div>

      {/* Reviews Section */}
      <div className="bg-white dark:bg-slate-800 p-6 sm:p-8 rounded-3xl border border-slate-100 dark:border-slate-750 shadow-premium transition-colors space-y-8">
        <h3 className="text-lg font-bold text-slate-850 dark:text-white pb-3 border-b border-slate-100 dark:border-slate-700">Customer Ratings & Reviews</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-start">
          {/* Average metrics card */}
          <div className="p-6 bg-slate-50 dark:bg-slate-900 rounded-2xl border border-slate-100/50 dark:border-slate-750 text-center space-y-3">
            <span className="text-5xl font-black text-slate-900 dark:text-white">{product.rating}</span>
            <div className="flex justify-center text-amber-400">
              {Array.from({ length: 5 }).map((_, i) => (
                <FiStar key={i} className={`w-5 h-5 ${i < Math.round(product.rating) ? 'fill-current text-amber-400' : 'text-slate-200 dark:text-slate-750'}`} />
              ))}
            </div>
            <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Average Customer Rating</p>
            <p className="text-xs text-slate-400">Based on {reviews.length} reviews</p>
          </div>

          {/* Reviews list */}
          <div className="md:col-span-2 space-y-6">
            <h4 className="text-sm font-bold text-slate-450 uppercase tracking-wider">Review Comments ({reviews.length})</h4>

            {reviews.length > 0 ? (
              <div className="space-y-4">
                {reviews.map((rev) => (
                  <div key={rev.id} className="p-4 bg-slate-50 dark:bg-slate-900 rounded-2xl space-y-2.5">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <img src={rev.userPhoto || `https://api.dicebear.com/7.x/adventurer/svg?seed=${rev.userId}`} alt={rev.userName} className="w-8 h-8 rounded-full border bg-white" />
                        <div>
                          <h5 className="text-xs font-bold">{rev.userName}</h5>
                          <span className="text-[10px] text-slate-400">{new Date(rev.createdAt).toLocaleDateString()}</span>
                        </div>
                      </div>

                      {/* Ratings stars */}
                      <div className="flex text-amber-450">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <FiStar key={i} className={`w-3.5 h-3.5 ${i < rev.rating ? 'fill-current text-amber-450' : 'text-slate-200 dark:text-slate-700'}`} />
                        ))}
                      </div>
                    </div>

                    <p className="text-sm text-slate-650 dark:text-slate-300 leading-relaxed">{rev.comment}</p>

                    <div className="flex items-center justify-between border-t border-slate-100 dark:border-slate-800 pt-2 text-xs">
                      {/* Likes count */}
                      <button 
                        onClick={() => handleLikeReview(rev.id)}
                        className={`flex items-center gap-1.5 font-medium transition-colors ${
                          user && rev.likes?.includes(user.uid) 
                            ? 'text-primary-DEFAULT' 
                            : 'text-slate-400 hover:text-primary-DEFAULT'
                        }`}
                      >
                        <FiThumbsUp className="w-3.5 h-3.5" /> 
                        <span>Helpful ({rev.likes?.length || 0})</span>
                      </button>

                      {/* Delete option if admin or review owner */}
                      {(user?.role === 'admin' || (user && user.uid === rev.userId)) && (
                        <button 
                          onClick={() => handleDeleteReview(rev.id)}
                          className="flex items-center gap-1 text-red-500 hover:underline"
                        >
                          <FiTrash2 className="w-3.5 h-3.5" /> Delete
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-slate-400 italic">No reviews have been written for this product yet.</p>
            )}

            {/* Write a Review Section */}
            <div className="border-t border-slate-100 dark:border-slate-700 pt-6 space-y-4">
              <h4 className="text-sm font-bold text-slate-450 uppercase tracking-wider">Write a Review</h4>
              
              {isAuthenticated && user ? (
                <form onSubmit={handleReviewSubmit} className="space-y-4">
                  {/* Rating Selector */}
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold">Your Rating:</span>
                    <div className="flex text-amber-400">
                      {[1, 2, 3, 4, 5].map((val) => (
                        <button
                          type="button"
                          key={val}
                          onClick={() => setRating(val)}
                          className="p-0.5 transition-transform hover:scale-110"
                        >
                          <FiStar className={`w-6 h-6 ${val <= rating ? 'fill-current text-amber-400' : 'text-slate-200 dark:text-slate-700'}`} />
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Comment */}
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Review Comments</label>
                    <textarea
                      rows={4}
                      required
                      placeholder="Share your detailed feedback about the performance, features, and styling..."
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-900 p-4 text-sm text-slate-900 focus:outline-none focus:border-primary-DEFAULT focus:ring-1 focus:ring-primary-DEFAULT focus:bg-white transition-all dark:text-white"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submittingReview}
                    className="px-6 py-2.5 bg-primary-DEFAULT hover:bg-primary-dark text-white rounded-xl font-bold shadow-md shadow-primary-light/10 transition-all cursor-pointer disabled:opacity-50"
                  >
                    {submittingReview ? 'Submitting...' : 'Submit Review'}
                  </button>
                </form>
              ) : (
                <div className="p-4 bg-slate-50 dark:bg-slate-900/60 rounded-2xl text-center border border-dashed border-slate-200 dark:border-slate-700">
                  <p className="text-sm text-slate-500">
                    You must be logged in to write a review. <Link to="/login" className="text-primary-DEFAULT font-bold hover:underline">Log in here</Link>.
                  </p>
                </div>
              )}
            </div>

          </div>
        </div>

      </div>

      {/* Frequently Bought / Related Products */}
      {related.length > 0 && (
        <div className="space-y-6">
          <h3 className="text-lg font-bold text-slate-850 dark:text-white">Related Products</h3>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {related.map(prod => (
              <Link 
                key={prod.id}
                to={`/product/${prod.id}`}
                className="group bg-white dark:bg-slate-800 rounded-2xl overflow-hidden border border-slate-100 dark:border-slate-750/60 shadow-premium hover:shadow-premium-hover transition-all duration-300 flex flex-col h-full"
              >
                <div className="w-full pt-[90%] bg-slate-50 dark:bg-slate-900 relative overflow-hidden">
                  <img src={prod.images[0]} alt={prod.title} className="absolute inset-0 w-full h-full object-contain p-4 group-hover:scale-105 transition-transform duration-300" />
                </div>
                <div className="p-4 flex flex-col justify-between flex-1 gap-2.5">
                  <h4 className="text-xs font-semibold text-slate-850 dark:text-white line-clamp-2">{prod.title}</h4>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold">${prod.price}</span>
                    <span className="text-[10px] text-amber-500 font-bold flex items-center gap-0.5"><FiStar className="fill-current text-amber-500" /> {prod.rating}</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}

    </div>
  );
};
export default ProductDetails;
