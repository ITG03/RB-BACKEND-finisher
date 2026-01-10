import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { useToast } from '../components/Toast';
import Navbar from '../components/Navbar';
import Card from '../components/ui/card';
import Button from '../components/ui/button';
import { User, MapPin, Camera, Save, Loader2 } from 'lucide-react';

export default function AccountSettingsPage() {
  const { user, token, updateProfile } = useAuth();
  const { isDark } = useTheme();
  const { addToast } = useToast();
  
  const [fullName, setFullName] = useState(user?.full_name || '');
  const [address, setAddress] = useState(user?.address || '');
  const [loading, setLoading] = useState(false);
  const [photoLoading, setPhotoLoading] = useState(false);

  const API = import.meta.env.VITE_API_URL || 'http://localhost:3001';

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch(`${API}/api/profile`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ full_name: fullName, address })
      });
      
      if (!res.ok) throw new Error('Failed to update profile');
      
      const updatedUser = await res.json();
      updateProfile(updatedUser);
      addToast('Profile updated successfully', 'success');
    } catch (err: any) {
      addToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setPhotoLoading(true);
    const formData = new FormData();
    formData.append('photo', file);

    try {
      const res = await fetch(`${API}/api/profile/photo`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData
      });

      if (!res.ok) throw new Error('Failed to upload photo');

      const { photo_url } = await res.json();
      updateProfile({ photo_url });
      addToast('Photo uploaded successfully', 'success');
    } catch (err: any) {
      addToast(err.message, 'error');
    } finally {
      setPhotoLoading(false);
    }
  };

  return (
    <div className={`min-h-screen ${isDark ? 'bg-brand-black' : 'bg-brand-alabaster/30'}`}>
      <Navbar />
      
      <main className="max-w-4xl mx-auto pb-12 pt-12 px-4">
        <div className="mb-8">
          <h1 className={`text-3xl font-black tracking-tighter ${isDark ? 'text-brand-white' : 'text-brand-black'}`}>
            Account Management
          </h1>
          <p className={`text-sm opacity-60 font-medium ${isDark ? 'text-brand-alabaster' : 'text-brand-prussian'}`}>
            Manage your personal information, address, and profile photo.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Photo Section */}
          <Card className="p-6 flex flex-col items-center text-center h-fit">
            <div className="relative group mb-4">
              <div className={`w-32 h-32 rounded-full overflow-hidden border-4 ${isDark ? 'border-brand-prussian/50' : 'border-brand-alabaster'} flex items-center justify-center bg-brand-orange/10`}>
                {user?.photo_url ? (
                  <img 
                    src={`${API}${user.photo_url}`} 
                    alt="Profile" 
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = 'https://ui-avatars.com/api/?name=' + encodeURIComponent(user?.full_name || user?.email || 'User');
                    }}
                  />
                ) : (
                  <User size={48} className="text-brand-orange" />
                )}
              </div>
              <label className="absolute bottom-0 right-0 p-2 bg-brand-orange text-white rounded-full cursor-pointer hover:bg-brand-orange/90 transition-colors shadow-lg">
                <input 
                  type="file" 
                  className="hidden" 
                  accept="image/*" 
                  onChange={handlePhotoUpload}
                  disabled={photoLoading}
                />
                {photoLoading ? <Loader2 size={16} className="animate-spin" /> : <Camera size={16} />}
              </label>
            </div>
            <h3 className={`font-bold ${isDark ? 'text-brand-white' : 'text-brand-black'}`}>
              {user?.full_name || 'Your Name'}
            </h3>
            <p className="text-xs opacity-50 mb-4">{user?.email}</p>
            <p className="text-[10px] opacity-40 uppercase tracking-widest font-bold">Profile Photo</p>
          </Card>

          {/* Form Section */}
          <div className="md:col-span-2 space-y-6">
            <Card className="p-6">
              <form onSubmit={handleUpdateProfile} className="space-y-6">
                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <label className={`text-[10px] font-black uppercase tracking-widest opacity-60 ${isDark ? 'text-brand-alabaster' : 'text-brand-prussian'}`}>
                      Full Name
                    </label>
                    <div className="relative">
                      <User size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-brand-orange" />
                      <input
                        type="text"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="John Doe"
                        className={`w-full pl-10 pr-4 py-2.5 rounded-lg border text-sm font-medium transition-all outline-none
                          ${isDark 
                            ? 'bg-brand-prussian/30 border-brand-orange/20 text-brand-white focus:border-brand-orange' 
                            : 'bg-white border-brand-alabaster text-brand-black focus:border-brand-orange'}`}
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className={`text-[10px] font-black uppercase tracking-widest opacity-60 ${isDark ? 'text-brand-alabaster' : 'text-brand-prussian'}`}>
                      Physical Address
                    </label>
                    <div className="relative">
                      <MapPin size={16} className="absolute left-3 top-3 text-brand-orange" />
                      <textarea
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        placeholder="123 Freedom Way, Lusaka, Zambia"
                        rows={3}
                        className={`w-full pl-10 pr-4 py-2.5 rounded-lg border text-sm font-medium transition-all outline-none resize-none
                          ${isDark 
                            ? 'bg-brand-prussian/30 border-brand-orange/20 text-brand-white focus:border-brand-orange' 
                            : 'bg-white border-brand-alabaster text-brand-black focus:border-brand-orange'}`}
                      />
                    </div>
                  </div>
                </div>

                <div className="flex justify-end">
                  <Button 
                    type="submit" 
                    disabled={loading}
                    className="flex items-center gap-2 px-8"
                  >
                    {loading ? (
                      <>
                        <Loader2 size={16} className="animate-spin" />
                        Updating...
                      </>
                    ) : (
                      <>
                        <Save size={16} />
                        Save Changes
                      </>
                    )}
                  </Button>
                </div>
              </form>
            </Card>

            <Card className="p-6 bg-brand-orange/5 border-brand-orange/20">
              <h4 className={`text-sm font-bold mb-2 ${isDark ? 'text-brand-white' : 'text-brand-black'}`}>Account Security</h4>
              <p className="text-xs opacity-60 mb-4">You are logged in as {user?.email}. Your account has {user?.is_admin ? 'Administrator' : 'Standard'} privileges.</p>
              <Button variant="secondary" className="text-xs py-2">Change Password</Button>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
