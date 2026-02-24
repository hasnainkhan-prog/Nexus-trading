
import React, { useState, useRef } from 'react';
import { useAuth } from '../../context/AuthContext';
import { GlassCard, InputField, PrimaryButton, PakistanFlag } from '../../components/UIComponents';
import { updateUserProfile, uploadImageToStorage, updateUserEmail, updateUserPassword } from '../../services/mockBackend';
import { Camera, CheckCircle, Shield, User as UserIcon, Lock, Mail, Phone, Globe } from 'lucide-react';

export const Profile = () => {
  const { user, updateUser } = useAuth();
  const [activeTab, setActiveTab] = useState<'edit' | 'security'>('edit');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Edit Profile State
  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phoneNumber || '');
  const [country, setCountry] = useState(user?.country || 'Pakistan');

  // Security State
  const [newEmail, setNewEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const showNotification = (msg: string) => {
      setMessage(msg);
      setTimeout(() => setMessage(''), 3000);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && user) {
        setLoading(true);
        // Upload logic
        uploadImageToStorage(`profile_photos/${user.id}/${Date.now()}_${file.name}`, file)
            .then(async (url) => {
                const updated = await updateUserProfile(user.id, { profilePicture: url });
                updateUser(updated);
                showNotification('Photo updated successfully!');
            })
            .catch(err => showNotification('Error uploading photo: ' + err.message))
            .finally(() => setLoading(false));
    }
  };

  const handleProfileUpdate = async (e: React.FormEvent) => {
      e.preventDefault();
      if(!user) return;
      setLoading(true);
      try {
          const updated = await updateUserProfile(user.id, { name, phoneNumber: phone, country });
          updateUser(updated);
          showNotification('Profile details updated!');
      } catch (e: any) { showNotification(e.message); }
      finally { setLoading(false); }
  };

  const handleSecurityUpdate = async (e: React.FormEvent) => {
      e.preventDefault();
      setLoading(true);
      try {
          if (newEmail) {
              await updateUserEmail(newEmail);
              showNotification('Email updated! Please re-login.');
          }
          if (newPassword) {
              if (newPassword !== confirmPassword) throw new Error("Passwords do not match");
              await updateUserPassword(newPassword);
              showNotification('Password changed!');
          }
          setNewEmail(''); setNewPassword(''); setConfirmPassword('');
      } catch (e: any) {
          showNotification('Security Update Failed: ' + e.message + ' (Try re-logging in)');
      } finally { setLoading(false); }
  };

  if (!user) return null;

  return (
    <div className="max-w-4xl mx-auto relative">
      {message && <div className="fixed top-24 right-4 z-50 bg-green-500 text-white px-6 py-3 rounded-lg shadow-lg flex items-center gap-2 animate-bounce"><CheckCircle size={20}/> {message}</div>}
      
      <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-white">Account Settings</h1>
      </div>

      <div className="flex flex-col md:flex-row gap-8">
          {/* Sidebar */}
          <div className="w-full md:w-64 space-y-2">
              <button 
                onClick={() => setActiveTab('edit')}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg font-medium transition-colors ${activeTab === 'edit' ? 'bg-nexus-gold text-nexus-darker font-bold' : 'text-gray-400 hover:bg-white/5'}`}
              >
                  <UserIcon size={18}/> Edit Profile
              </button>
              <button 
                onClick={() => setActiveTab('security')}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg font-medium transition-colors ${activeTab === 'security' ? 'bg-nexus-gold text-nexus-darker font-bold' : 'text-gray-400 hover:bg-white/5'}`}
              >
                  <Shield size={18}/> Security
              </button>
          </div>

          {/* Content Area */}
          <div className="flex-1">
              {activeTab === 'edit' && (
                  <GlassCard className="p-8 animate-fade-in">
                      <div className="flex flex-col items-center mb-8">
                          <div className="relative group cursor-pointer" onClick={() => fileInputRef.current?.click()}>
                              <img src={user.profilePicture || `https://ui-avatars.com/api/?name=${user.name}`} className="w-28 h-28 rounded-full border-4 border-nexus-darker object-cover" alt="Profile" />
                              <div className="absolute inset-0 bg-black/50 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                  <Camera className="text-white" />
                              </div>
                              <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleImageUpload} />
                          </div>
                          <p className="text-sm text-gray-400 mt-2">Click to change photo</p>
                      </div>

                      <form onSubmit={handleProfileUpdate} className="space-y-4">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <InputField label="Full Name" value={name} onChange={(e:any) => setName(e.target.value)} icon={<UserIcon size={16}/>} />
                              <InputField label="Phone Number" value={phone} onChange={(e:any) => setPhone(e.target.value)} placeholder="+92 300 1234567" icon={<Phone size={16}/>} />
                          </div>
                          <InputField label="Country" value={country} onChange={(e:any) => setCountry(e.target.value)} icon={<Globe size={16}/>} />
                          
                          <PrimaryButton type="submit" className="w-full mt-4" disabled={loading}>
                              {loading ? 'Saving...' : 'Save Changes'}
                          </PrimaryButton>
                      </form>
                  </GlassCard>
              )}

              {activeTab === 'security' && (
                  <GlassCard className="p-8 animate-fade-in">
                      <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2"><Lock className="text-nexus-gold"/> Security Settings</h3>
                      
                      <form onSubmit={handleSecurityUpdate} className="space-y-6">
                          <div className="p-4 bg-white/5 rounded-lg border border-white/10">
                              <h4 className="text-white font-bold mb-4">Change Email</h4>
                              <InputField label="New Email Address" type="email" value={newEmail} onChange={(e:any) => setNewEmail(e.target.value)} placeholder={user.email} icon={<Mail size={16}/>} />
                          </div>

                          <div className="p-4 bg-white/5 rounded-lg border border-white/10">
                              <h4 className="text-white font-bold mb-4">Change Password</h4>
                              <InputField label="New Password" type="password" value={newPassword} onChange={(e:any) => setNewPassword(e.target.value)} />
                              <InputField label="Confirm Password" type="password" value={confirmPassword} onChange={(e:any) => setConfirmPassword(e.target.value)} />
                          </div>

                          <div className="text-sm text-yellow-500/80 bg-yellow-500/10 p-3 rounded">
                              Note: Changing email or password may require you to log in again.
                          </div>

                          <PrimaryButton type="submit" className="w-full" disabled={loading}>
                              {loading ? 'Updating...' : 'Update Security Settings'}
                          </PrimaryButton>
                      </form>
                  </GlassCard>
              )}
          </div>
      </div>
    </div>
  );
};
