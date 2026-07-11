import React from 'react';
import { Link } from 'react-router-dom';
import { FiAlertOctagon, FiArrowLeft } from 'react-icons/fi';

export const Forbidden: React.FC = () => {
  return (
    <div className="py-16 text-center space-y-4 max-w-md mx-auto">
      <div className="w-16 h-16 rounded-full bg-amber-50 dark:bg-amber-950/40 text-amber-500 flex items-center justify-center mx-auto border border-amber-100 dark:border-amber-900 animate-pulse">
        <FiAlertOctagon className="w-8 h-8" />
      </div>
      <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">Access Forbidden</h2>
      <p className="text-sm text-slate-500 leading-relaxed">
        You do not have the required administrative permissions to access this dashboard. Normal accounts cannot review database settings or adjust catalog listings.
      </p>
      <Link
        to="/"
        className="inline-flex items-center gap-1.5 px-6 py-2.5 bg-primary-DEFAULT hover:bg-primary-dark text-white rounded-full font-bold shadow-md shadow-primary-light/15 transition-all"
      >
        <FiArrowLeft /> Back to Storefront
      </Link>
    </div>
  );
};
export default Forbidden;
