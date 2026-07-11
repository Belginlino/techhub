import React, { useEffect, useState } from 'react';
import { getDocs, collection, query, orderBy } from 'firebase/firestore';
import { db } from '../../firebase/config';
import { dbDeleteReview, Review } from '../../services/db';
import { toast } from 'react-hot-toast';
import { FiTrash2, FiStar, FiInfo } from 'react-icons/fi';

export const AdminReviews: React.FC = () => {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAllReviews();
  }, []);

  const loadAllReviews = async () => {
    setLoading(true);
    try {
      const q = query(collection(db, 'reviews'), orderBy('createdAt', 'desc'));
      const snapshot = await getDocs(q);
      const revs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Review));
      setReviews(revs);
    } catch (err) {
      console.error(err);
      toast.error("Failed to load customer reviews.");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (reviewId: string, productId: string) => {
    const confirm = window.confirm("Are you sure you want to delete this customer review? The product average rating will be adjusted.");
    if (!confirm) return;

    try {
      await dbDeleteReview(reviewId, productId);
      toast.success("Review deleted successfully.");
      setReviews(reviews.filter(r => r.id !== reviewId));
    } catch (err) {
      toast.error("Failed to delete review.");
    }
  };

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse py-6">
        <div className="h-8 w-48 bg-slate-205 dark:bg-slate-800 rounded-lg" />
        <div className="h-[250px] bg-slate-100 dark:bg-slate-800/40 rounded-3xl" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      
      {/* Title */}
      <div className="border-b border-slate-200 dark:border-slate-700 pb-4">
        <h1 className="text-2xl font-black">Reviews Moderation</h1>
        <p className="text-sm text-slate-400">Moderate product listings reviews, flag abusive text, and adjust rating counts.</p>
      </div>

      {reviews.length > 0 ? (
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-105 dark:border-slate-750/80 shadow-premium overflow-hidden transition-colors">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-900 text-slate-405 font-bold border-b border-slate-105 dark:border-slate-700 text-xs">
                  <th className="p-4">Customer Details</th>
                  <th className="p-4">Rating</th>
                  <th className="p-4">Comment</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                {reviews.map((rev) => (
                  <tr key={rev.id} className="hover:bg-slate-50/40 dark:hover:bg-slate-900/10 transition-colors">
                    <td className="p-4 shrink-0">
                      <div className="flex items-center gap-2">
                        <img src={rev.userPhoto || `https://api.dicebear.com/7.x/adventurer/svg?seed=${rev.userId}`} alt={rev.userName} className="w-8 h-8 rounded-full border bg-white" />
                        <div>
                          <p className="font-semibold text-xs">{rev.userName}</p>
                          <p className="text-[10px] text-slate-400">{new Date(rev.createdAt).toLocaleDateString()}</p>
                        </div>
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="flex text-amber-450">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <FiStar key={i} className={`w-3.5 h-3.5 ${i < rev.rating ? 'fill-current text-amber-455' : 'text-slate-200 dark:text-slate-700'}`} />
                        ))}
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="space-y-1">
                        <p className="text-xs text-slate-650 dark:text-slate-350 leading-relaxed max-w-lg line-clamp-2">{rev.comment}</p>
                        <p className="text-[9px] text-slate-400">Product ID Ref: <span className="font-bold">{rev.productId}</span></p>
                      </div>
                    </td>
                    <td className="p-4 text-right">
                      <button
                        onClick={() => handleDelete(rev.id, rev.productId)}
                        className="p-1.5 rounded-lg border border-slate-100 text-red-500 hover:bg-red-50"
                        title="Delete review"
                      >
                        <FiTrash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <p className="text-sm text-slate-405 italic">No customer reviews submitted yet.</p>
      )}

    </div>
  );
};
export default AdminReviews;
