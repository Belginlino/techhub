import React from 'react';
import { Link } from 'react-router-dom';
import { FiHelpCircle, FiArrowLeft } from 'react-icons/fi';

export const NotFound: React.FC = () => {
  return (
    <div className="py-16 text-center space-y-4 max-w-md mx-auto">
      <div className="w-16 h-16 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-400 flex items-center justify-center mx-auto">
        <FiHelpCircle className="w-8 h-8" />
      </div>
      <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">404 - Page Not Found</h2>
      <p className="text-sm text-slate-500 leading-relaxed">
        The page you are looking for does not exist, or has been moved to a different catalog category. Please double check the URL.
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
export default NotFound;
