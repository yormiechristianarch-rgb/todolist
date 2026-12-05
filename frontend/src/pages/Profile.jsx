import { useState } from 'react';
import { User, Mail, Lock, Calendar, Eye, EyeOff, Shield } from 'lucide-react';
import { updateProfile, changePassword } from '../services/userService';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/common/Toast';
import Button from '../components/common/Button';
import Input from '../components/common/Input';

const Profile = () => {
  const { user, updateUser } = useAuth();
  const toast = useToast();

  const [profile, setProfile] = useState({ full_name: user?.full_name || '', email: user?.email || '' });
  const [profileErrors, setProfileErrors] = useState({});
  const [savingProfile, setSavingProfile] = useState(false);

  const [passwords, setPasswords] = useState({ current_password: '', new_password: '', confirm_new_password: '' });
  const [passErrors, setPassErrors] = useState({});
  const [savingPass, setSavingPass] = useState(false);
  const [showPass, setShowPass] = useState(false);

  const setP = (f) => (e) => setProfile((v) => ({ ...v, [f]: e.target.value }));
  const setPw = (f) => (e) => setPasswords((v) => ({ ...v, [f]: e.target.value }));

  const validateProfile = () => {
    const errs = {};
    if (!profile.full_name.trim()) errs.full_name = 'Full name is required.';
    if (!profile.email.trim()) errs.email = 'Email is required.';
    else if (!/\S+@\S+\.\S+/.test(profile.email)) errs.email = 'Enter a valid email.';
    return errs;
  };

  const validatePassword = () => {
    const errs = {};
    if (!passwords.current_password) errs.current_password = 'Current password is required.';
    if (!passwords.new_password) errs.new_password = 'New password is required.';
    else if (passwords.new_password.length < 8) errs.new_password = 'Password must be at least 8 characters.';
    else if (!/[A-Z]/.test(passwords.new_password)) errs.new_password = 'Must contain an uppercase letter.';
    else if (!/[0-9]/.test(passwords.new_password)) errs.new_password = 'Must contain a number.';
    if (passwords.new_password !== passwords.confirm_new_password) errs.confirm_new_password = 'Passwords do not match.';
    return errs;
  };

  const handleProfileSave = async (e) => {
    e.preventDefault();
    const errs = validateProfile();
    if (Object.keys(errs).length) { setProfileErrors(errs); return; }
    setProfileErrors({});
    setSavingProfile(true);
    try {
      const res = await updateProfile({ full_name: profile.full_name, email: profile.email });
      updateUser(res.data.user);
      toast.success('Profile updated successfully.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update profile.');
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    const errs = validatePassword();
    if (Object.keys(errs).length) { setPassErrors(errs); return; }
    setPassErrors({});
    setSavingPass(true);
    try {
      await changePassword(passwords);
      toast.success('Password changed successfully.');
      setPasswords({ current_password: '', new_password: '', confirm_new_password: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to change password.');
    } finally {
      setSavingPass(false);
    }
  };

  const initials = user?.full_name
    ? user.full_name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)
    : '??';

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Profile</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Manage your personal information and security.</p>
      </div>

      {/* Avatar + info */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-6 shadow-sm">
        <div className="flex items-center gap-5">
          <div className="w-20 h-20 rounded-2xl bg-primary-600 flex items-center justify-center text-white text-2xl font-bold flex-shrink-0">
            {initials}
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">{user?.full_name}</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">{user?.email}</p>
            <div className="flex items-center gap-1.5 mt-2 text-xs text-slate-400">
              <Calendar size={12} />
              Member since {new Date(user?.created_at).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
            </div>
          </div>
        </div>
      </div>

      {/* Edit profile */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-6 shadow-sm">
        <div className="flex items-center gap-2 mb-5">
          <User size={18} className="text-primary-600" />
          <h3 className="text-base font-semibold text-slate-900 dark:text-white">Personal Information</h3>
        </div>
        <form onSubmit={handleProfileSave} className="space-y-4">
          <Input
            label="Full Name"
            icon={User}
            value={profile.full_name}
            onChange={setP('full_name')}
            error={profileErrors.full_name}
            required
          />
          <Input
            label="Email Address"
            type="email"
            icon={Mail}
            value={profile.email}
            onChange={setP('email')}
            error={profileErrors.email}
            required
          />
          <div className="flex justify-end pt-2">
            <Button type="submit" loading={savingProfile}>Save Changes</Button>
          </div>
        </form>
      </div>

      {/* Change password */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-6 shadow-sm">
        <div className="flex items-center gap-2 mb-5">
          <Shield size={18} className="text-primary-600" />
          <h3 className="text-base font-semibold text-slate-900 dark:text-white">Change Password</h3>
        </div>
        <form onSubmit={handlePasswordChange} className="space-y-4">
          {[
            { label: 'Current Password', field: 'current_password', placeholder: 'Enter current password' },
            { label: 'New Password', field: 'new_password', placeholder: 'Min 8 chars, 1 uppercase, 1 number' },
            { label: 'Confirm New Password', field: 'confirm_new_password', placeholder: 'Re-enter new password' },
          ].map(({ label, field, placeholder }) => (
            <div key={field} className="space-y-1.5">
              <label className="text-sm font-medium text-slate-700 dark:text-slate-300">{label}</label>
              <div className="relative">
                <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type={showPass ? 'text' : 'password'}
                  value={passwords[field]}
                  onChange={setPw(field)}
                  placeholder={placeholder}
                  className={`w-full pl-10 pr-10 py-2.5 text-sm rounded-lg border bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent ${passErrors[field] ? 'border-red-400' : 'border-slate-300 dark:border-slate-600'}`}
                />
                {field === 'current_password' && (
                  <button type="button" onClick={() => setShowPass((v) => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400">
                    {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                )}
              </div>
              {passErrors[field] && <p className="text-xs text-red-600">{passErrors[field]}</p>}
            </div>
          ))}
          <div className="flex justify-end pt-2">
            <Button type="submit" loading={savingPass}>Update Password</Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Profile;
