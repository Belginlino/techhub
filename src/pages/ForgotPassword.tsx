import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { authSendPasswordReset } from '../services/auth';
import { toast } from 'react-hot-toast';
import { FiMail, FiArrowLeft, FiAlertCircle } from 'react-icons/fi';

export const ForgotPassword: React.FC = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      toast.error("Please enter your email address.");
      return;
    }

    setLoading(true);
    try {
      await authSendPasswordReset(email);
      setSent(true);
      toast.success("Password reset email sent! Please check your inbox.");
    } catch (err: any) {
      toast.error(err.message || "Failed to send reset email.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto py-12">
      <div className="bg-white dark:bg-slate-800 p-8 rounded-3xl border border-slate-100 dark:border-slate-750 shadow-premium transition-colors space-y-6">
        
        <div className="space-y-2 text-center">
          <h2 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white">Reset Password</h2>
          <p className="text-sm text-slate-400">
            Enter your email and we'll send you a secure link to update your password.
          </p>
        </div>

        {!sent ? (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Email Address</label>
              <div className="relative">
                <input
                  type="email"
                  required
                  placeholder="email@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full h-11 pl-10 pr-4 border border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-900 rounded-xl text-sm focus:outline-none focus:border-primary-DEFAULT focus:bg-white transition-all dark:text-white"
                />
                <FiMail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full h-11 bg-primary-DEFAULT hover:bg-primary-dark text-white rounded-xl font-bold flex items-center justify-center gap-1.5 shadow-md shadow-primary-light/10 transition-all cursor-pointer disabled:opacity-50"
            >
              {loading ? 'Sending Request...' : 'Send Reset Link'}
            </button>
          </form>
        ) : (
          <div className="p-4 bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-900 rounded-2xl text-center text-xs text-green-600 dark:text-green-400 font-semibold space-y-2">
            <p>Email successfully dispatched! Please check your spam/junk folders if you do not receive it shortly.</p>
            <button 
              onClick={() => setSent(false)} 
              className="text-primary-DEFAULT font-bold hover:underline cursor-pointer"
            >
              Resend email
            </button>
          </div>
        )}

        <div className="pt-2 text-center">
          <Link to="/login" className="inline-flex items-center gap-1 text-xs font-bold text-slate-500 hover:text-slate-800 transition-colors">
            <FiArrowLeft className="w-3.5 h-3.5" /> Back to Login
          </Link>
        </div>

      </div>
    </div>
  );
};
export default ForgotPassword;
