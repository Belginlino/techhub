import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { 
  FiMail, 
  FiGithub, 
  FiTwitter, 
  FiInstagram, 
  FiLinkedin,
  FiMapPin,
  FiPhone,
  FiShoppingBag
} from 'react-icons/fi';

export const Footer: React.FC = () => {
  const [email, setEmail] = useState('');

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (email.trim()) {
      toast.success("Thank you for subscribing! Check your inbox for tech deals.");
      setEmail('');
    } else {
      toast.error("Please enter a valid email address.");
    }
  };

  return (
    <footer className="bg-slate-900 text-slate-400 border-t border-slate-800 pt-16 pb-8 transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Footer Top grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 mb-12">
          
          {/* Brand block */}
          <div className="space-y-4">
            <Link to="/" className="flex items-center gap-2 group">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-primary-DEFAULT to-indigo-600 flex items-center justify-center text-white shadow-md shadow-primary-light/20">
                <FiShoppingBag className="w-5 h-5 group-hover:scale-110 transition-transform duration-200" />
              </div>
              <span className="text-xl font-bold bg-gradient-to-r from-white via-primary-light to-indigo-400 bg-clip-text text-transparent tracking-tight">
                TechHub
              </span>
            </Link>
            <p className="text-sm text-slate-400 leading-relaxed">
              Your ultimate destination for premium laptops, mobiles, gaming gear, PC components, and smart gadgets. Experience quality technology, fast delivery, and world-class support.
            </p>
            <div className="flex gap-4 pt-2">
              <a href="#" className="w-8 h-8 rounded-lg bg-slate-850 hover:bg-primary-DEFAULT hover:text-white flex items-center justify-center transition-colors">
                <FiTwitter className="w-4 h-4" />
              </a>
              <a href="#" className="w-8 h-8 rounded-lg bg-slate-850 hover:bg-primary-DEFAULT hover:text-white flex items-center justify-center transition-colors">
                <FiInstagram className="w-4 h-4" />
              </a>
              <a href="#" className="w-8 h-8 rounded-lg bg-slate-850 hover:bg-primary-DEFAULT hover:text-white flex items-center justify-center transition-colors">
                <FiLinkedin className="w-4 h-4" />
              </a>
              <a href="#" className="w-8 h-8 rounded-lg bg-slate-850 hover:bg-primary-DEFAULT hover:text-white flex items-center justify-center transition-colors">
                <FiGithub className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Quick links block */}
          <div>
            <h4 className="text-sm font-semibold text-white tracking-wider uppercase mb-4">Shop Categories</h4>
            <ul className="space-y-2.5 text-sm">
              <li><Link to="/category/mobiles" className="hover:text-primary-light transition-colors">Mobiles & Tablets</Link></li>
              <li><Link to="/category/laptops" className="hover:text-primary-light transition-colors">Laptops & PCs</Link></li>
              <li><Link to="/category/gaming" className="hover:text-primary-light transition-colors">Gaming Consoles & Gear</Link></li>
              <li><Link to="/category/accessories" className="hover:text-primary-light transition-colors">Computer Accessories</Link></li>
              <li><Link to="/category/smart-watch" className="hover:text-primary-light transition-colors">Smart Watches & Wearables</Link></li>
            </ul>
          </div>

          {/* Legal / Policy block */}
          <div>
            <h4 className="text-sm font-semibold text-white tracking-wider uppercase mb-4">Customer Support</h4>
            <ul className="space-y-2.5 text-sm">
              <li><Link to="/about" className="hover:text-primary-light transition-colors">About Us</Link></li>
              <li><Link to="/contact" className="hover:text-primary-light transition-colors">Contact Support</Link></li>
              <li><Link to="/faq" className="hover:text-primary-light transition-colors">FAQs & Help</Link></li>
              <li><Link to="/return-policy" className="hover:text-primary-light transition-colors">Returns & Refunds</Link></li>
              <li><Link to="/privacy-policy" className="hover:text-primary-light transition-colors">Privacy Policy</Link></li>
              <li><Link to="/terms-conditions" className="hover:text-primary-light transition-colors">Terms of Service</Link></li>
            </ul>
          </div>

          {/* Newsletter block */}
          <div className="space-y-4">
            <h4 className="text-sm font-semibold text-white tracking-wider uppercase">Subscribe to Newsletter</h4>
            <p className="text-sm text-slate-400 leading-relaxed">
              Get the latest updates on new tech releases, flash sales, and exclusive discount coupons.
            </p>
            <form onSubmit={handleSubscribe} className="space-y-2.5">
              <div className="relative">
                <input
                  type="email"
                  required
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full h-10 pl-4 pr-10 rounded-lg text-sm bg-slate-800 border border-slate-700 text-white focus:outline-none focus:border-primary-DEFAULT focus:ring-1 focus:ring-primary-DEFAULT transition-all"
                />
                <button
                  type="submit"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-primary-light"
                >
                  <FiMail className="w-5 h-5" />
                </button>
              </div>
            </form>

            <div className="text-xs space-y-2 pt-2 border-t border-slate-800 text-slate-500">
              <div className="flex items-center gap-2">
                <FiMapPin className="w-3.5 h-3.5 shrink-0" />
                <span>100 Tech Park, Silicon Valley, CA, USA</span>
              </div>
              <div className="flex items-center gap-2">
                <FiPhone className="w-3.5 h-3.5 shrink-0" />
                <span>+1 (555) 019-2834 (Toll Free)</span>
              </div>
            </div>
          </div>

        </div>

        {/* Footer bottom */}
        <div className="border-t border-slate-800 pt-8 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} TechHub Inc. All rights reserved.</p>
          <div className="flex gap-4">
            <span>Security: SSL Encrypted</span>
            <span>Payments: VISA, MasterCard, PayPal, UPI</span>
          </div>
        </div>

      </div>
    </footer>
  );
};
