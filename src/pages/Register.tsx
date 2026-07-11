import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '../redux/store';
import { authSignUpWithEmail } from '../services/auth';
import { setUser, setLoading, setError } from '../redux/slices/authSlice';
import { toast } from 'react-hot-toast';
import { FiUser, FiMail, FiLock, FiAlertCircle } from 'react-icons/fi';

export const Register: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [searchParams] = useSearchParams();

  const { isAuthenticated, error: authError, loading } = useSelector((state: RootState) => state.auth);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [signingUp, setSigningUp] = useState(false);

  // If already authenticated, redirect
  useEffect(() => {
    if (isAuthenticated) {
      const redirect = searchParams.get('redirect') || '/';
      navigate(redirect);
    }
  }, [isAuthenticated, navigate, searchParams]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!name || !email || !password || !confirmPassword) {
      toast.error("Please fill in all input fields.");
      return;
    }

    if (password.length < 6) {
      toast.error("Password must be at least 6 characters.");
      return;
    }

    if (password !== confirmPassword) {
      toast.error("Passwords do not match!");
      return;
    }

    setSigningUp(true);
    dispatch(setLoading(true));
    try {
      const profile = await authSignUpWithEmail(email, password, name);
      dispatch(setUser(profile));
      toast.success(`Welcome to TechHub, ${profile.displayName}! A verification email has been sent.`);
    } catch (err: any) {
      dispatch(setError(err.message || "Registration failed. Try again."));
      toast.error(err.message || "Failed to create account.");
    } finally {
      setSigningUp(false);
    }
  };

  return (
    <div className="max-w-md mx-auto py-10">
      <div className="bg-white dark:bg-slate-800 p-8 rounded-3xl border border-slate-100 dark:border-slate-750 shadow-premium transition-colors space-y-6">
        
        <div className="text-center space-y-2">
          <h2 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white">Create Account</h2>
          <p className="text-sm text-slate-400">Join TechHub and get access to exclusive tech deals.</p>
        </div>

        {authError && (
          <div className="p-3 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900 rounded-xl text-xs text-red-500 font-semibold flex items-center gap-2">
            <FiAlertCircle className="w-4 h-4 shrink-0" />
            <span>{authError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          
          {/* Name */}
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Full Name</label>
            <div className="relative">
              <input
                type="text"
                required
                placeholder="e.g. Jane Doe"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full h-11 pl-10 pr-4 border border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-900 rounded-xl text-sm focus:outline-none focus:border-primary-DEFAULT focus:bg-white transition-all dark:text-white"
              />
              <FiUser className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            </div>
          </div>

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
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Password</label>
            <div className="relative">
              <input
                type="password"
                required
                placeholder="Min 6 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full h-11 pl-10 pr-4 border border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-900 rounded-xl text-sm focus:outline-none focus:border-primary-DEFAULT focus:bg-white transition-all dark:text-white"
              />
              <FiLock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            </div>
          </div>

          {/* Confirm Password */}
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Confirm Password</label>
            <div className="relative">
              <input
                type="password"
                required
                placeholder="Retype password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full h-11 pl-10 pr-4 border border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-900 rounded-xl text-sm focus:outline-none focus:border-primary-DEFAULT focus:bg-white transition-all dark:text-white"
              />
              <FiLock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            </div>
          </div>

          <button
            type="submit"
            disabled={signingUp || loading}
            className="w-full h-11 bg-primary-DEFAULT hover:bg-primary-dark text-white rounded-xl font-bold flex items-center justify-center gap-1.5 shadow-md shadow-primary-light/10 transition-all cursor-pointer disabled:opacity-50"
          >
            {signingUp ? 'Creating Account...' : 'Sign Up'}
          </button>
        </form>

        <p className="text-center text-xs text-slate-500 pt-2">
          Already have an account?{' '}
          <Link to="/login" className="font-bold text-primary-DEFAULT hover:underline">
            Sign in
          </Link>
        </p>

      </div>
    </div>
  );
};
export default Register;
