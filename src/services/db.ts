import { 
  collection, 
  doc, 
  getDoc, 
  getDocs, 
  setDoc, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  query, 
  where, 
  orderBy, 
  limit, 
  runTransaction,
  serverTimestamp
} from 'firebase/firestore';
import { db } from '../firebase/config';
import { Product } from '../redux/slices/productSlice';
import { CartItem, Coupon } from '../redux/slices/cartSlice';
import { WishlistItem } from '../redux/slices/wishlistSlice';
import { Order, Address, TrackingStep } from '../redux/slices/orderSlice';

// ---------------- PRODUCTS SERVICES ----------------
export const dbFetchProducts = async (): Promise<Product[]> => {
  const productsCol = collection(db, 'products');
  const snapshot = await getDocs(productsCol);
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Product));
};

export const dbFetchProductById = async (productId: string): Promise<Product | null> => {
  const docRef = doc(db, 'products', productId);
  const docSnap = await getDoc(docRef);
  if (docSnap.exists()) {
    return { id: docSnap.id, ...docSnap.data() } as Product;
  }
  return null;
};

export const dbCreateProduct = async (productData: Omit<Product, 'id'>): Promise<string> => {
  const productsCol = collection(db, 'products');
  const docRef = await addDoc(productsCol, {
    ...productData,
    createdAt: new Date().toISOString()
  });
  return docRef.id;
};

export const dbUpdateProduct = async (productId: string, updates: Partial<Product>): Promise<void> => {
  const docRef = doc(db, 'products', productId);
  await updateDoc(docRef, updates);
};

export const dbDeleteProduct = async (productId: string): Promise<void> => {
  const docRef = doc(db, 'products', productId);
  await deleteDoc(docRef);
};

// ---------------- CART SERVICES ----------------
export const dbSyncCart = async (userId: string, items: CartItem[], savedForLater: CartItem[]): Promise<void> => {
  const cartRef = doc(db, 'cart', userId);
  await setDoc(cartRef, {
    items,
    savedForLater,
    updatedAt: new Date().toISOString()
  });
};

export const dbFetchCart = async (userId: string): Promise<{ items: CartItem[]; savedForLater: CartItem[] } | null> => {
  const cartRef = doc(db, 'cart', userId);
  const docSnap = await getDoc(cartRef);
  if (docSnap.exists()) {
    const data = docSnap.data();
    return {
      items: data.items || [],
      savedForLater: data.savedForLater || []
    };
  }
  return null;
};

// ---------------- WISHLIST SERVICES ----------------
export const dbSyncWishlist = async (userId: string, items: WishlistItem[]): Promise<void> => {
  const wishlistRef = doc(db, 'wishlist', userId);
  await setDoc(wishlistRef, {
    items,
    updatedAt: new Date().toISOString()
  });
};

export const dbFetchWishlist = async (userId: string): Promise<WishlistItem[]> => {
  const wishlistRef = doc(db, 'wishlist', userId);
  const docSnap = await getDoc(wishlistRef);
  if (docSnap.exists()) {
    return docSnap.data().items || [];
  }
  return [];
};

// ---------------- ADDRESS SERVICES ----------------
export const dbFetchAddresses = async (userId: string): Promise<Address[]> => {
  const addressesCol = collection(db, 'users', userId, 'addresses');
  const snapshot = await getDocs(addressesCol);
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Address));
};

export const dbSaveAddress = async (userId: string, address: Omit<Address, 'id'> & { id?: string }): Promise<string> => {
  const id = address.id || doc(collection(db, 'temp')).id;
  const addressRef = doc(db, 'users', userId, 'addresses', id);

  if (address.isDefault) {
    // Set all other addresses of this user to isDefault: false
    const addressesCol = collection(db, 'users', userId, 'addresses');
    const snapshot = await getDocs(addressesCol);
    for (const d of snapshot.docs) {
      if (d.id !== id && d.data().isDefault) {
        await updateDoc(doc(db, 'users', userId, 'addresses', d.id), { isDefault: false });
      }
    }
  }

  await setDoc(addressRef, { ...address, id }, { merge: true });
  return id;
};

export const dbDeleteAddress = async (userId: string, addressId: string): Promise<void> => {
  const addressRef = doc(db, 'users', userId, 'addresses', addressId);
  await deleteDoc(addressRef);
};

// ---------------- ORDERS SERVICES ----------------
export const dbCreateOrder = async (orderData: Omit<Order, 'id'>): Promise<string> => {
  const orderId = 'ORD' + Math.floor(100000 + Math.random() * 900000);
  const orderRef = doc(db, 'orders', orderId);

  await runTransaction(db, async (transaction) => {
    // 1. Perform ALL Reads first
    const productRefsAndSnaps = [];
    for (const item of orderData.items) {
      const productRef = doc(db, 'products', item.id);
      const productSnap = await transaction.get(productRef);
      if (!productSnap.exists()) {
        throw new Error(`Product ${item.product.title} does not exist!`);
      }
      productRefsAndSnaps.push({ item, productSnap, productRef });
    }

    // 2. Perform ALL Writes after reads
    for (const { item, productSnap, productRef } of productRefsAndSnaps) {
      const productData = productSnap.data() as Product;
      if (productData.stock < item.quantity) {
        throw new Error(`Insufficient stock for ${item.product.title}. Remaining: ${productData.stock}`);
      }

      const newStock = productData.stock - item.quantity;
      transaction.update(productRef, {
        stock: newStock,
        inStock: newStock > 0
      });
    }

    // Write the order
    transaction.set(orderRef, {
      ...orderData,
      id: orderId,
      createdAt: new Date().toISOString()
    });
  });

  return orderId;
};

export const dbFetchUserOrders = async (userId: string): Promise<Order[]> => {
  const ordersCol = collection(db, 'orders');
  const q = query(ordersCol, where('userId', '==', userId));
  const snapshot = await getDocs(q);
  const ords = snapshot.docs.map(doc => doc.data() as Order);
  // Sort in memory by date descending to bypass Firestore composite indexing requirement
  return ords.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
};

export const dbFetchAllOrders = async (): Promise<Order[]> => {
  const ordersCol = collection(db, 'orders');
  const q = query(ordersCol, orderBy('createdAt', 'desc'));
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => doc.data() as Order);
};

export const dbUpdateOrderStatus = async (orderId: string, status: Order['status'], step: TrackingStep): Promise<void> => {
  const orderRef = doc(db, 'orders', orderId);
  const docSnap = await getDoc(orderRef);
  if (docSnap.exists()) {
    const data = docSnap.data() as Order;
    const tracking = [...data.tracking, step];
    
    const updates: any = { status, tracking };
    if (status === 'delivered') {
      updates.paymentStatus = 'paid';
    } else if (status === 'cancelled') {
      updates.paymentStatus = 'refunded';
      
      // Return stock on cancel
      for (const item of data.items) {
        const prodRef = doc(db, 'products', item.id);
        const prodSnap = await getDoc(prodRef);
        if (prodSnap.exists()) {
          const prodData = prodSnap.data() as Product;
          await updateDoc(prodRef, {
            stock: prodData.stock + item.quantity,
            inStock: true
          });
        }
      }
    }
    
    await updateDoc(orderRef, updates);
  }
};

// ---------------- REVIEWS SERVICES ----------------
export interface Review {
  id: string;
  productId: string;
  userId: string;
  userName: string;
  userPhoto?: string;
  rating: number;
  comment: string;
  images?: string[];
  videos?: string[];
  likes: string[]; // List of user IDs who liked it
  createdAt: string;
}

export const dbFetchReviews = async (productId: string): Promise<Review[]> => {
  const reviewsCol = collection(db, 'reviews');
  const q = query(reviewsCol, where('productId', '==', productId));
  const snapshot = await getDocs(q);
  const revs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Review));
  // Sort in memory by date descending to bypass Firestore composite indexing requirement
  return revs.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
};

export const dbAddReview = async (reviewData: Omit<Review, 'id' | 'likes' | 'createdAt'>): Promise<string> => {
  const reviewsCol = collection(db, 'reviews');
  const reviewId = doc(reviewsCol).id;
  const newReview: Review = {
    ...reviewData,
    id: reviewId,
    likes: [],
    createdAt: new Date().toISOString()
  };

  await runTransaction(db, async (transaction) => {
    // 1. Perform ALL Reads first
    const prodRef = doc(db, 'products', reviewData.productId);
    const prodSnap = await transaction.get(prodRef);

    // 2. Perform WRITES (set and update) after reads
    transaction.set(doc(db, 'reviews', reviewId), newReview);

    if (prodSnap.exists()) {
      const prod = prodSnap.data() as Product;
      const totalCount = (prod.reviewCount || 0) + 1;
      const totalRatingSum = ((prod.rating || 0) * (prod.reviewCount || 0)) + reviewData.rating;
      const newRating = Math.round((totalRatingSum / totalCount) * 10) / 10;

      transaction.update(prodRef, {
        rating: newRating,
        reviewCount: totalCount
      });
    }
  });

  return reviewId;
};

export const dbDeleteReview = async (reviewId: string, productId: string): Promise<void> => {
  await runTransaction(db, async (transaction) => {
    const reviewRef = doc(db, 'reviews', reviewId);
    const prodRef = doc(db, 'products', productId);

    // 1. Perform ALL Reads first
    const reviewSnap = await transaction.get(reviewRef);
    const prodSnap = await transaction.get(prodRef);

    if (!reviewSnap.exists()) return;
    const reviewData = reviewSnap.data() as Review;

    // 2. Perform WRITES (delete and update) after reads
    transaction.delete(reviewRef);

    if (prodSnap.exists()) {
      const prod = prodSnap.data() as Product;
      const totalCount = Math.max(0, (prod.reviewCount || 0) - 1);
      
      let newRating = 0;
      if (totalCount > 0) {
        const totalRatingSum = Math.max(0, ((prod.rating || 0) * (prod.reviewCount || 0)) - reviewData.rating);
        newRating = Math.round((totalRatingSum / totalCount) * 10) / 10;
      }

      transaction.update(prodRef, {
        rating: newRating,
        reviewCount: totalCount
      });
    }
  });
};

export const dbLikeReview = async (reviewId: string, userId: string): Promise<void> => {
  const reviewRef = doc(db, 'reviews', reviewId);
  const docSnap = await getDoc(reviewRef);
  if (docSnap.exists()) {
    const data = docSnap.data() as Review;
    const likes = data.likes || [];
    const hasLiked = likes.includes(userId);
    const updatedLikes = hasLiked 
      ? likes.filter(id => id !== userId) 
      : [...likes, userId];
    await updateDoc(reviewRef, { likes: updatedLikes });
  }
};

// ---------------- COUPONS SERVICES ----------------
export const dbFetchCoupons = async (): Promise<Coupon[]> => {
  const couponsCol = collection(db, 'coupons');
  const snapshot = await getDocs(couponsCol);
  return snapshot.docs.map(doc => doc.data() as Coupon);
};

export const dbCreateCoupon = async (coupon: Coupon): Promise<void> => {
  const couponRef = doc(db, 'coupons', coupon.code.toUpperCase());
  await setDoc(couponRef, coupon);
};

export const dbDeleteCoupon = async (code: string): Promise<void> => {
  const couponRef = doc(db, 'coupons', code.toUpperCase());
  await deleteDoc(couponRef);
};

// ---------------- ANALYTICS & DASHBOARD SERVICES ----------------
export interface AnalyticsData {
  totalSales: number;
  totalOrders: number;
  totalProducts: number;
  totalCustomers: number;
  salesByCategory: { [category: string]: number };
  recentActivity: { id: string; type: string; title: string; timestamp: string }[];
}

export const dbFetchAnalytics = async (): Promise<AnalyticsData> => {
  const orders = await dbFetchAllOrders();
  const products = await dbFetchProducts();
  
  // Calculate analytics
  const totalSales = orders.reduce((sum, o) => o.status !== 'cancelled' ? sum + o.total : sum, 0);
  const totalOrders = orders.length;
  const totalProducts = products.length;
  
  // Extract unique customer count
  const customerIds = new Set(orders.map(o => o.userId));
  const totalCustomers = customerIds.size;

  // Sales by Category
  const salesByCategory: { [category: string]: number } = {};
  orders.forEach(order => {
    if (order.status !== 'cancelled') {
      order.items.forEach(item => {
        const cat = item.product.category || 'Uncategorized';
        salesByCategory[cat] = (salesByCategory[cat] || 0) + (item.product.price * item.quantity);
      });
    }
  });

  // Recent Activity log
  const recentActivity = orders.slice(0, 10).map(o => ({
    id: o.id,
    type: 'order',
    title: `Order #${o.id} placed by user`,
    timestamp: o.createdAt
  }));

  return {
    totalSales,
    totalOrders,
    totalProducts,
    totalCustomers,
    salesByCategory,
    recentActivity
  };
};
