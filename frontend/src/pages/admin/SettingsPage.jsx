import { useEffect, useState } from 'react';
import axios from 'axios';
import { useDispatch } from 'react-redux';
import { User, Lock, Save } from 'lucide-react';
import toast from 'react-hot-toast';
import API_BASE_URL from '../../utils/api.js';
import { setCredentials } from '../../store/slices/authSlice';

const SettingsPage = () => {
  const dispatch = useDispatch();
  const [loading, setLoading] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  const [profile, setProfile] = useState({ username: '', employeeId: '', role: '' });
  const [username, setUsername] = useState('');

  const [passwords, setPasswords] = useState({ password: '', confirm: '' });

  const authHeader = () => {
    const userInfo = JSON.parse(localStorage.getItem('userInfo'));
    return { Authorization: `Bearer ${userInfo.token}` };
  };

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const { data } = await axios.get(`${API_BASE_URL}/api/users/profile`, {
          headers: authHeader(),
        });
        setProfile(data);
        setUsername(data.username || '');
      } catch {
        toast.error('Failed to load profile');
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, []);

  const isAdmin = profile.role === 'Admin';

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    if (isAdmin && !username.trim()) {
      toast.error('Username is required');
      return;
    }
    setSavingProfile(true);
    try {
      const { data } = await axios.put(
        `${API_BASE_URL}/api/users/profile`,
        isAdmin ? { username: username.trim() } : {},
        { headers: authHeader() }
      );
      setProfile(data);
      setUsername(data.username || '');

      const userInfo = JSON.parse(localStorage.getItem('userInfo'));
      dispatch(setCredentials({ ...userInfo, ...data }));
      toast.success('Profile updated successfully');
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to update profile');
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    if (passwords.password.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }
    if (passwords.password !== passwords.confirm) {
      toast.error('Passwords do not match');
      return;
    }
    setSavingPassword(true);
    try {
      await axios.put(
        `${API_BASE_URL}/api/users/profile`,
        { password: passwords.password },
        { headers: authHeader() }
      );
      setPasswords({ password: '', confirm: '' });
      toast.success('Password updated successfully');
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to update password');
    } finally {
      setSavingPassword(false);
    }
  };

  if (loading)
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="spinner" />
      </div>
    );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-black dark:text-white">Settings</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Manage your account credentials</p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Profile */}
        <form onSubmit={handleProfileSubmit} className="card p-6">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400">
              <User size={18} />
            </span>
            <div>
              <div className="text-sm font-semibold text-black dark:text-white">Profile Details</div>
              <div className="text-xs text-slate-400 dark:text-slate-500">
                {isAdmin ? 'Update your login username' : 'Your account information'}
              </div>
            </div>
          </div>

          <div className="mt-5 space-y-4">
            {isAdmin ? (
              <div>
                <label className="label" htmlFor="username">Username</label>
                <input
                  id="username"
                  className="input"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Enter username"
                  autoComplete="username"
                />
              </div>
            ) : (
              <div>
                <label className="label">Employee ID</label>
                <input className="input" value={profile.employeeId || '—'} disabled />
                <p className="help-text">Your login ID cannot be changed.</p>
              </div>
            )}

            <div>
              <label className="label">Role</label>
              <input className="input" value={profile.role || '—'} disabled />
            </div>
          </div>

          {isAdmin && (
            <div className="mt-6 flex justify-end">
              <button type="submit" className="btn btn-primary btn-md" disabled={savingProfile}>
                <Save size={16} />
                {savingProfile ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          )}
        </form>

        {/* Password */}
        <form onSubmit={handlePasswordSubmit} className="card p-6">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400">
              <Lock size={18} />
            </span>
            <div>
              <div className="text-sm font-semibold text-black dark:text-white">Change Password</div>
              <div className="text-xs text-slate-400 dark:text-slate-500">Use at least 6 characters</div>
            </div>
          </div>

          <div className="mt-5 space-y-4">
            <div>
              <label className="label" htmlFor="newPassword">New Password</label>
              <input
                id="newPassword"
                type="password"
                className="input"
                value={passwords.password}
                onChange={(e) => setPasswords((p) => ({ ...p, password: e.target.value }))}
                placeholder="Enter new password"
                autoComplete="new-password"
              />
            </div>
            <div>
              <label className="label" htmlFor="confirmPassword">Confirm New Password</label>
              <input
                id="confirmPassword"
                type="password"
                className="input"
                value={passwords.confirm}
                onChange={(e) => setPasswords((p) => ({ ...p, confirm: e.target.value }))}
                placeholder="Re-enter new password"
                autoComplete="new-password"
              />
            </div>
          </div>

          <div className="mt-6 flex justify-end">
            <button type="submit" className="btn btn-primary btn-md" disabled={savingPassword}>
              <Save size={16} />
              {savingPassword ? 'Updating...' : 'Update Password'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default SettingsPage;
