import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '../redux/store';
import { authSignInWithEmail, authSignInWithGoogle } from '../services/auth';
import { setUser, setLoading, setError } from '../redux/slices/authSlice';
import { toast } from 'react-hot-toast';
import { FiMail, FiLock, FiAlertCircle, FiChrome } from 'react-icons/fi';
import { motion } from 'framer-motion';

export const Login: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [searchParams] = useSearchParams();

  const { isAuthenticated, error: authError, loading } = useSelector((state: RootState) => state.auth);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [signingIn, setSigningIn] = useState(false);

  // If already authenticated, redirect
  useEffect(() => {
    if (isAuthenticated) {
      const redirect = searchParams.get('redirect') || '/';
      navigate(redirect);
    }
  }, [isAuthenticated, navigate, searchParams]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      toast.error("Please fill in email and password.");
      return;
    }

    setSigningIn(true);
    dispatch(setLoading(true));
    try {
      const profile = await authSignInWithEmail(email, password);
      dispatch(setUser(profile));
      toast.success(`Welcome back, ${profile.displayName}!`);
    } catch (err: any) {
      dispatch(setError(err.message || "Failed to log in. Check credentials."));
      toast.error(err.message || "Invalid credentials.");
    } finally {
      setSigningIn(false);
    }
  };

  const handleGoogleLogin = async () => {
    dispatch(setLoading(true));
    try {
      const profile = await authSignInWithGoogle();
      dispatch(setUser(profile));
      toast.success(`Successfully signed in with Google, ${profile.displayName}!`);
    } catch (err: any) {
      dispatch(setError(err.message || "Google Authentication failed."));
      toast.error("Google sign in failed.");
    }
  };

  return (
    <div className="max-w-md mx-auto py-10">
      <div className="bg-white dark:bg-slate-800 p-8 rounded-3xl border border-slate-100 dark:border-slate-750 shadow-premium transition-colors space-y-6">
        
        <div className="text-center space-y-2">
          <h2 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white">Welcome to TechHub</h2>
          <p className="text-sm text-slate-400">Sign in to track orders, save items, and write reviews.</p>
        </div>

        {authError && (
          <div className="p-3 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900 rounded-xl text-xs text-red-500 font-semibold flex items-center gap-2">
            <FiAlertCircle className="w-4 h-4 shrink-0" />
            <span>{authError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          
          {/* Email */}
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

          {/* Password */}
          <div className="space-y-1">
            <div className="flex justify-between items-center">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Password</label>
              <Link to="/forgot-password" className="text-[11px] font-bold text-primary-DEFAULT hover:underline">Forgot password?</Link>
            </div>
            <div className="relative">
              <input
                type="password"
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full h-11 pl-10 pr-4 border border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-900 rounded-xl text-sm focus:outline-none focus:border-primary-DEFAULT focus:bg-white transition-all dark:text-white"
              />
              <FiLock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            </div>
          </div>

          <button
            type="submit"
            disabled={signingIn || loading}
            className="w-full h-11 bg-primary-DEFAULT hover:bg-primary-dark text-white rounded-xl font-bold flex items-center justify-center gap-1.5 shadow-md shadow-primary-light/10 transition-all cursor-pointer disabled:opacity-50"
          >
            {signingIn ? 'Signing In...' : 'Sign In'}
          </button>
        </form>

        {/* Separator */}
        <div className="relative flex py-2 items-center">
          <div className="flex-grow border-t border-slate-100 dark:border-slate-700"></div>
          <span className="flex-shrink mx-4 text-xs font-bold text-slate-400 uppercase">OR</span>
          <div className="flex-grow border-t border-slate-100 dark:border-slate-700"></div>
        </div>

        {/* Google OAuth */}
        <button
          type="button"
          onClick={handleGoogleLogin}
          className="w-full h-11 bg-white hover:bg-slate-50 dark:bg-slate-900 dark:hover:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-white rounded-xl font-bold flex items-center justify-center gap-2.5 transition-all shadow-sm cursor-pointer"
        >
          <FiChrome className="w-4.5 h-4.5 text-red-500" /> Sign in with Google
        </button>

        {/* Registration redirect */}
        <p className="text-center text-xs text-slate-500 pt-2">
          New to TechHub?{' '}
          <Link to="/register" className="font-bold text-primary-DEFAULT hover:underline">
            Create an account
          </Link>
        </p>

      </div>
    </div>
  );
};
export default Login;
