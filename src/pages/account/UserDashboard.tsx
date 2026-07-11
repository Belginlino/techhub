import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '../../redux/store';
import { authUpdateProfile } from '../../services/auth';
import { updateUserProfileState } from '../../redux/slices/authSlice';
import { dbFetchAddresses, dbSaveAddress, dbDeleteAddress } from '../../services/db';
import { Address } from '../../redux/slices/orderSlice';
import { toast } from 'react-hot-toast';
import { FiUser, FiMail, FiMapPin, FiCalendar, FiEdit, FiTrash2, FiPlus } from 'react-icons/fi';

export const UserDashboard: React.FC = () => {
  const dispatch = useDispatch();
  const { user } = useSelector((state: RootState) => state.auth);

  const [addresses, setAddresses] = useState<Address[]>([]);
  const [editingProfile, setEditingProfile] = useState(false);
  const [displayName, setDisplayName] = useState(user?.displayName || '');
  const [photoURL, setPhotoURL] = useState(user?.photoURL || '');
  
  // Address manager state
  const [showAddrForm, setShowAddrForm] = useState(false);
  const [addrForm, setAddrForm] = useState({
    id: '',
    name: '',
    phone: '',
    streetAddress: '',
    city: '',
    state: '',
    zipCode: '',
    country: 'United States',
    isDefault: false,
    type: 'home' as 'home' | 'work'
  });

  useEffect(() => {
    if (user) {
      setDisplayName(user.displayName || '');
      setPhotoURL(user.photoURL || '');
      loadAddresses();
    }
  }, [user]);

  const loadAddresses = async () => {
    if (!user) return;
    try {
      const addrs = await dbFetchAddresses(user.uid);
      setAddresses(addrs);
    } catch (err) {
      console.error(err);
    }
  };

  const handleProfileUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!displayName.trim()) return;

    try {
      const updated = await authUpdateProfile(displayName, photoURL);
      dispatch(updateUserProfileState(updated));
      setEditingProfile(false);
      toast.success("Profile updated successfully!");
    } catch (err) {
      toast.error("Failed to update profile details.");
    }
  };

  const handleAddressSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    try {
      const addressData: any = { ...addrForm };
      if (!addressData.id) {
        delete addressData.id;
      }
      
      await dbSaveAddress(user.uid, {
        ...addressData,
        isDefault: addresses.length === 0 ? true : addressData.isDefault
      });

      toast.success(addrForm.id ? "Address updated!" : "Address added!");
      setShowAddrForm(false);
      
      // Reset Form
      setAddrForm({
        id: '',
        name: '',
        phone: '',
        streetAddress: '',
        city: '',
        state: '',
        zipCode: '',
        country: 'United States',
        isDefault: false,
        type: 'home'
      });
      loadAddresses();
    } catch (err) {
      toast.error("Failed to save address details.");
    }
  };

  const handleDeleteAddress = async (id: string) => {
    if (!user) return;
    const confirm = window.confirm("Are you sure you want to delete this address?");
    if (!confirm) return;

    try {
      await dbDeleteAddress(user.uid, id);
      toast.success("Address deleted.");
      loadAddresses();
    } catch (err) {
      toast.error("Failed to delete address.");
    }
  };

  const handleEditAddress = (addr: Address) => {
    setAddrForm(addr);
    setShowAddrForm(true);
  };

  if (!user) return null;

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-start pb-16">
      
      {/* Profile Details Card */}
      <div className="bg-white dark:bg-slate-800 p-6 rounded-3xl border border-slate-100 dark:border-slate-750 shadow-premium transition-colors space-y-6">
        <div className="flex flex-col items-center text-center space-y-4">
          <img
            src={user.photoURL || `https://api.dicebear.com/7.x/adventurer/svg?seed=${user.uid}`}
            alt={user.displayName || "User"}
            className="w-24 h-24 rounded-full border-4 border-primary-DEFAULT shadow-md bg-slate-50"
          />
          <div className="space-y-1">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">{user.displayName || 'TechHub User'}</h2>
            <span className="inline-block text-[10px] font-bold uppercase tracking-wider bg-slate-100 dark:bg-slate-700 px-3 py-1 rounded-full">
              {user.role} Member
            </span>
          </div>
        </div>

        {!editingProfile ? (
          <div className="space-y-3.5 text-sm text-slate-650 dark:text-slate-350 border-t border-slate-100 dark:border-slate-700 pt-4">
            <div className="flex items-center gap-2.5">
              <FiMail className="text-slate-400" />
              <span>{user.email}</span>
            </div>
            {user.createdAt && (
              <div className="flex items-center gap-2.5">
                <FiCalendar className="text-slate-400" />
                <span>Joined {new Date(user.createdAt).toLocaleDateString()}</span>
              </div>
            )}
            <button
              onClick={() => setEditingProfile(true)}
              className="w-full h-10 mt-2 bg-slate-100 hover:bg-slate-205 dark:bg-slate-700 dark:hover:bg-slate-650 text-slate-800 dark:text-white rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <FiEdit /> Edit Profile
            </button>
          </div>
        ) : (
          <form onSubmit={handleProfileUpdate} className="space-y-4 border-t border-slate-100 dark:border-slate-700 pt-4">
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-450 uppercase">Name</label>
              <input
                type="text"
                required
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="w-full h-9 px-3 border border-slate-200 bg-slate-50 rounded-lg text-xs focus:outline-none focus:border-primary-DEFAULT dark:border-slate-700 dark:bg-slate-900"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-455 uppercase">Avatar Seed Link</label>
              <input
                type="text"
                value={photoURL}
                onChange={(e) => setPhotoURL(e.target.value)}
                className="w-full h-9 px-3 border border-slate-200 bg-slate-50 rounded-lg text-xs focus:outline-none focus:border-primary-DEFAULT dark:border-slate-700 dark:bg-slate-900"
              />
            </div>
            <div className="flex gap-2.5">
              <button type="submit" className="flex-1 py-2 bg-primary-DEFAULT text-white rounded-lg text-xs font-bold hover:bg-primary-dark">Save</button>
              <button type="button" onClick={() => setEditingProfile(false)} className="flex-1 py-2 bg-slate-200 text-slate-700 rounded-lg text-xs font-bold dark:bg-slate-700 dark:text-white">Cancel</button>
            </div>
          </form>
        )}
      </div>

      {/* Address Book Manager */}
      <div className="md:col-span-2 bg-white dark:bg-slate-800 p-6 rounded-3xl border border-slate-100 dark:border-slate-750 shadow-premium transition-colors space-y-6">
        <div className="flex items-center justify-between border-b border-slate-105 dark:border-slate-700 pb-3">
          <h3 className="text-lg font-bold text-slate-850 dark:text-white flex items-center gap-1.5"><FiMapPin /> Saved Addresses</h3>
          <button
            onClick={() => {
              setAddrForm({
                id: '',
                name: '',
                phone: '',
                streetAddress: '',
                city: '',
                state: '',
                zipCode: '',
                country: 'United States',
                isDefault: false,
                type: 'home'
              });
              setShowAddrForm(!showAddrForm);
            }}
            className="inline-flex items-center gap-1 px-3 py-1.5 bg-slate-100 dark:bg-slate-700 text-slate-800 dark:text-white rounded-xl text-xs font-bold hover:bg-slate-200 transition-all cursor-pointer"
          >
            <FiPlus /> Add Address
          </button>
        </div>

        {/* Address edit form */}
        {showAddrForm && (
          <form onSubmit={handleAddressSubmit} className="p-4 border border-slate-100 dark:border-slate-700 rounded-2xl bg-slate-50 dark:bg-slate-900/40 space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              {addrForm.id ? "Edit Address Details" : "New Address Details"}
            </h4>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400">CONTACT NAME</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. John Doe"
                  value={addrForm.name}
                  onChange={(e) => setAddrForm(prev => ({ ...prev, name: e.target.value }))}
                  className="w-full h-10 px-3 border border-slate-200 bg-white rounded-xl text-sm dark:border-slate-700 dark:bg-slate-800"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400">PHONE NUMBER</label>
                <input
                  type="tel"
                  required
                  placeholder="Mobile number"
                  value={addrForm.phone}
                  onChange={(e) => setAddrForm(prev => ({ ...prev, phone: e.target.value }))}
                  className="w-full h-10 px-3 border border-slate-200 bg-white rounded-xl text-sm dark:border-slate-700 dark:bg-slate-800"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-400">STREET ADDRESS</label>
              <input
                type="text"
                required
                placeholder="Apartment, suite, street"
                value={addrForm.streetAddress}
                onChange={(e) => setAddrForm(prev => ({ ...prev, streetAddress: e.target.value }))}
                className="w-full h-10 px-3 border border-slate-200 bg-white rounded-xl text-sm dark:border-slate-700 dark:bg-slate-800"
              />
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400">CITY</label>
                <input
                  type="text"
                  required
                  value={addrForm.city}
                  onChange={(e) => setAddrForm(prev => ({ ...prev, city: e.target.value }))}
                  className="w-full h-10 px-3 border border-slate-200 bg-white rounded-xl text-sm dark:border-slate-700 dark:bg-slate-800"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400">STATE</label>
                <input
                  type="text"
                  required
                  value={addrForm.state}
                  onChange={(e) => setAddrForm(prev => ({ ...prev, state: e.target.value }))}
                  className="w-full h-10 px-3 border border-slate-200 bg-white rounded-xl text-sm dark:border-slate-700 dark:bg-slate-800"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400">ZIP CODE</label>
                <input
                  type="text"
                  required
                  value={addrForm.zipCode}
                  onChange={(e) => setAddrForm(prev => ({ ...prev, zipCode: e.target.value }))}
                  className="w-full h-10 px-3 border border-slate-200 bg-white rounded-xl text-sm dark:border-slate-700 dark:bg-slate-800"
                />
              </div>
            </div>

            <div className="flex items-center gap-4 text-xs font-semibold pt-2">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={addrForm.isDefault}
                  onChange={(e) => setAddrForm(prev => ({ ...prev, isDefault: e.target.checked }))}
                  className="rounded border-slate-350 text-primary-DEFAULT h-4 w-4"
                />
                <span>Set as Default address</span>
              </label>
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="radio"
                  name="dashboard_addr_type"
                  checked={addrForm.type === 'home'}
                  onChange={() => setAddrForm(prev => ({ ...prev, type: 'home' }))}
                  className="text-primary-DEFAULT h-4 w-4"
                />
                <span>Home</span>
              </label>
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="radio"
                  name="dashboard_addr_type"
                  checked={addrForm.type === 'work'}
                  onChange={() => setAddrForm(prev => ({ ...prev, type: 'work' }))}
                  className="text-primary-DEFAULT h-4 w-4"
                />
                <span>Office</span>
              </label>
            </div>

            <div className="flex gap-3 pt-2">
              <button type="submit" className="px-4 py-2 bg-primary-DEFAULT text-white text-xs font-bold rounded-xl hover:bg-primary-dark">Save</button>
              <button type="button" onClick={() => setShowAddrForm(false)} className="px-4 py-2 bg-slate-200 text-slate-700 text-xs font-bold rounded-xl dark:bg-slate-700 dark:text-white">Cancel</button>
            </div>
          </form>
        )}

        {/* Address list */}
        {addresses.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {addresses.map((addr) => (
              <div
                key={addr.id}
                className={`p-4 rounded-2xl border text-sm space-y-2 relative transition-all ${
                  addr.isDefault 
                    ? 'border-primary-DEFAULT/60 bg-primary-DEFAULT/5' 
                    : 'border-slate-100 dark:border-slate-700 bg-slate-50/40 dark:bg-slate-800/40'
                }`}
              >
                <div className="flex items-center justify-between font-bold pr-16">
                  <span className="text-slate-850 dark:text-white">{addr.name}</span>
                  <span className="text-[9px] uppercase font-bold bg-slate-200 dark:bg-slate-700 px-2 py-0.5 rounded-full">{addr.type}</span>
                </div>
                
                <p className="text-xs text-slate-500 leading-relaxed pr-10">
                  {addr.streetAddress}, {addr.city}, {addr.state} - {addr.zipCode}
                </p>
                <p className="text-xs font-semibold text-slate-700 dark:text-slate-350">Phone: {addr.phone}</p>

                {/* Edit / Delete control buttons */}
                <div className="absolute right-3.5 top-3.5 flex gap-2">
                  <button 
                    onClick={() => handleEditAddress(addr)}
                    className="p-1.5 rounded-lg bg-white border dark:bg-slate-700 border-slate-200 dark:border-slate-600 text-slate-600 dark:text-slate-300 hover:text-primary-DEFAULT"
                  >
                    <FiEdit className="w-3.5 h-3.5" />
                  </button>
                  <button 
                    disabled={addr.isDefault}
                    onClick={() => handleDeleteAddress(addr.id)}
                    className="p-1.5 rounded-lg bg-white border dark:bg-slate-700 border-slate-200 dark:border-slate-600 text-red-500 disabled:opacity-30 disabled:cursor-not-allowed hover:bg-red-50"
                  >
                    <FiTrash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-slate-400 italic">No addresses saved. Click "Add Address" to store your delivery details.</p>
        )}
      </div>

    </div>
  );
};
export default UserDashboard;
