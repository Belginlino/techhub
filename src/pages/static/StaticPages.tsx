import React, { useState } from 'react';
import { toast } from 'react-hot-toast';
import { FiMail, FiPhone, FiMapPin, FiCheck } from 'react-icons/fi';

// ---------------- ABOUT PAGE ----------------
export const About: React.FC = () => {
  return (
    <div className="max-w-3xl mx-auto space-y-6 py-8">
      <h1 className="text-3xl font-black tracking-tight text-slate-900 dark:text-white">About TechHub</h1>
      <p className="text-sm text-slate-600 dark:text-slate-350 leading-relaxed">
        Founded in 2026, TechHub is a premier online retail storefront focused on bringing high-performance devices, premium gaming setups, computer accessories, smartwear, and tech components directly to developers, creators, and enthusiasts.
      </p>
      <p className="text-sm text-slate-600 dark:text-slate-350 leading-relaxed">
        Our core mission is catalog simplicity, robust buyer confidence, and lightning-fast logistics. By leveraging direct brand partnerships, we ensure every listed product is 100% authentic and carries manufacturer support billing details.
      </p>
      <div className="grid grid-cols-3 gap-6 pt-4 text-center">
        <div className="p-4 bg-white dark:bg-slate-800 rounded-2xl border">
          <p className="text-2xl font-black text-primary-DEFAULT">24/7</p>
          <p className="text-xs text-slate-400">Customer Support</p>
        </div>
        <div className="p-4 bg-white dark:bg-slate-800 rounded-2xl border">
          <p className="text-2xl font-black text-primary-DEFAULT">100%</p>
          <p className="text-xs text-slate-400">Genuine Brands</p>
        </div>
        <div className="p-4 bg-white dark:bg-slate-800 rounded-2xl border">
          <p className="text-2xl font-black text-primary-DEFAULT">4.8★</p>
          <p className="text-xs text-slate-400">Store Rating</p>
        </div>
      </div>
    </div>
  );
};

// ---------------- CONTACT PAGE ----------------
export const Contact: React.FC = () => {
  const [formData, setFormData] = useState({ name: '', email: '', message: '' });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.name && formData.email && formData.message) {
      toast.success("Message dispatched! Support agent will reach out in 24 hours.");
      setFormData({ name: '', email: '', message: '' });
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-10 max-w-4xl mx-auto py-8">
      <div className="space-y-6">
        <div className="space-y-2">
          <h1 className="text-3xl font-black text-slate-900 dark:text-white">Contact Us</h1>
          <p className="text-sm text-slate-500">Need help with an order, invoice, or spec validation? Reach out.</p>
        </div>

        <div className="space-y-4 text-sm text-slate-650 dark:text-slate-350">
          <div className="flex items-center gap-3">
            <FiMail className="w-5 h-5 text-primary-DEFAULT" />
            <span>support@techhub.com (24-hour SLA)</span>
          </div>
          <div className="flex items-center gap-3">
            <FiPhone className="w-5 h-5 text-primary-DEFAULT" />
            <span>+1 (555) 019-2834 (Toll Free support line)</span>
          </div>
          <div className="flex items-center gap-3">
            <FiMapPin className="w-5 h-5 text-primary-DEFAULT" />
            <span>100 Tech Park, Silicon Valley, CA, USA</span>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="bg-white dark:bg-slate-800 p-6 rounded-3xl border space-y-4">
        <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400">Leave a Message</h3>
        
        <div className="space-y-1">
          <label className="text-[10px] font-bold text-slate-450 uppercase">Name</label>
          <input
            type="text"
            required
            value={formData.name}
            onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
            className="w-full h-10 px-3 border border-slate-205 bg-slate-50 dark:border-slate-700 dark:bg-slate-900 rounded-xl"
          />
        </div>
        <div className="space-y-1">
          <label className="text-[10px] font-bold text-slate-450 uppercase">Email</label>
          <input
            type="email"
            required
            value={formData.email}
            onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
            className="w-full h-10 px-3 border border-slate-205 bg-slate-50 dark:border-slate-700 dark:bg-slate-900 rounded-xl"
          />
        </div>
        <div className="space-y-1">
          <label className="text-[10px] font-bold text-slate-450 uppercase">Message</label>
          <textarea
            rows={4}
            required
            value={formData.message}
            onChange={(e) => setFormData(prev => ({ ...prev, message: e.target.value }))}
            className="w-full p-3 border border-slate-205 bg-slate-50 dark:border-slate-700 dark:bg-slate-900 rounded-xl"
          />
        </div>
        <button type="submit" className="w-full py-2.5 bg-primary-DEFAULT text-white font-bold rounded-xl shadow-md">
          Send Message
        </button>
      </form>
    </div>
  );
};

// ---------------- FAQ PAGE ----------------
export const FAQ: React.FC = () => {
  const [activeIdx, setActiveIdx] = useState<number | null>(null);

  const faqsList = [
    { q: "Are all products original?", a: "Yes. TechHub only sells 100% genuine products with manufacturer warranty bills." },
    { q: "How long does shipping take?", a: "Orders are dispatched within 24 hours. Standard delivery takes 3 to 4 business days. Free shipping applies on orders over $500." },
    { q: "Can I return a defective item?", a: "Yes. We offer a 7-day replacement window for defective components or electronics. Some items like consoles might be marked non-returnable under developer agreements." },
    { q: "How does the coupon system work?", a: "Enter discount vouchers like WELCOME10 or TECH20 at checkouts. Eligibility is calculated based on subtotal boundaries before shipping fees." }
  ];

  return (
    <div className="max-w-2xl mx-auto space-y-6 py-8">
      <h1 className="text-3xl font-black text-slate-900 dark:text-white">Frequently Asked Questions</h1>
      
      <div className="space-y-3.5">
        {faqsList.map((item, idx) => (
          <div 
            key={idx} 
            className="border border-slate-200 dark:border-slate-700 rounded-2xl overflow-hidden cursor-pointer"
            onClick={() => setActiveIdx(activeIdx === idx ? null : idx)}
          >
            <div className="p-4 bg-white dark:bg-slate-800 flex justify-between items-center">
              <span className="font-bold text-sm">{item.q}</span>
              <span>{activeIdx === idx ? "-" : "+"}</span>
            </div>
            {activeIdx === idx && (
              <div className="p-4 bg-slate-50 dark:bg-slate-900 border-t text-xs leading-relaxed text-slate-500">
                {item.a}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

// ---------------- PRIVACY POLICY ----------------
export const PrivacyPolicy: React.FC = () => {
  return (
    <div className="max-w-2xl mx-auto space-y-4 py-8">
      <h1 className="text-2xl font-black">Privacy Policy</h1>
      <p className="text-xs text-slate-500 leading-relaxed">
        At TechHub, we prioritize visitor confidentiality. We collect user information like names, delivery addresses, and emails solely to process checkout orders and manage profile accounts. No transaction details or credit card information is stored locally; all data is managed securely via Firebase.
      </p>
    </div>
  );
};

// ---------------- TERMS AND CONDITIONS ----------------
export const Terms: React.FC = () => {
  return (
    <div className="max-w-2xl mx-auto space-y-4 py-8">
      <h1 className="text-2xl font-black">Terms of Service</h1>
      <p className="text-xs text-slate-500 leading-relaxed">
        By accessing the TechHub store, you agree to comply with catalog listing stock availability, payment processing procedures, and product shipment estimates. We reserve the right to cancel orders if stock details are inaccurate.
      </p>
    </div>
  );
};

// ---------------- RETURN POLICY ----------------
export const ReturnPolicy: React.FC = () => {
  return (
    <div className="max-w-2xl mx-auto space-y-4 py-8">
      <h1 className="text-2xl font-black">Return & Refund Policy</h1>
      <p className="text-xs text-slate-500 leading-relaxed">
        Products can be returned for replacement within 7 days of delivery if defective. Refunds on cancelled orders are processed immediately back to the original source account.
      </p>
    </div>
  );
};
