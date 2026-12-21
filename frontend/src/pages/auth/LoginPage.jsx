import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { setCredentials } from '../../store/slices/authSlice';
import toast from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';
import { Briefcase, ChevronRight, Building2, ShieldCheck, CheckCircle2 } from 'lucide-react';
import API_BASE_URL from '../../utils/api.js';

const LoginPage = () => {
  const [role, setRole] = useState('Admin');
  const [username, setUsername] = useState('');
  const [mobile, setMobile] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const dispatch = useDispatch();
  const navigate = useNavigate();

  const submitHandler = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await axios.post(`${API_BASE_URL}/api/users/login`, {
        role,
        username: role === 'Admin' ? username : undefined,
        mobile: role === 'Employee' ? mobile : undefined,
        password,
      });
      dispatch(setCredentials(data));
      toast.success('Access granted. Welcome back.');
      navigate('/');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-white dark:bg-black">
      {/* Left: brand panel */}
      <div className="relative hidden w-1/2 flex-col justify-between overflow-hidden bg-slate-950 p-12 lg:flex xl:p-16">
        {/* subtle grid + glow */}
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.06]"
          style={{
            backgroundImage:
              'linear-gradient(to right, #fff 1px, transparent 1px), linear-gradient(to bottom, #fff 1px, transparent 1px)',
            backgroundSize: '44px 44px',
          }}
        />
        <div className="pointer-events-none absolute -left-24 top-1/4 h-72 w-72 rounded-full bg-primary-600/25 blur-3xl" />

        <motion.div
          initial={{ y: -12, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.5 }}
          className="relative flex items-center gap-2.5"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-slate-950">
            <Building2 size={20} />
          </div>
          <span className="text-lg font-semibold tracking-tight text-white">GNM Real Estate</span>
        </motion.div>

        <div className="relative max-w-md space-y-6">
          <motion.h1
            initial={{ y: 12, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="text-4xl font-semibold leading-tight tracking-tight text-white xl:text-5xl"
          >
            Attendance &amp; payroll,<br />done beautifully.
          </motion.h1>
          <motion.p
            initial={{ y: 12, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="text-base leading-relaxed text-slate-400"
          >
            A single, focused workspace to manage your team's attendance, leaves and payroll — with clarity and control.
          </motion.p>

          <motion.ul
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="space-y-3 pt-2"
          >
            {['Geofenced attendance verification', 'Automated salary & penalty calculation', 'Instant PDF & Excel reports'].map((item) => (
              <li key={item} className="flex items-center gap-3 text-sm text-slate-300">
                <CheckCircle2 size={16} className="text-primary-400" />
                {item}
              </li>
            ))}
          </motion.ul>
        </div>

        <div className="relative flex items-center gap-8 text-slate-400">
          <div>
            <div className="text-2xl font-semibold text-white">500+</div>
            <div className="text-xs uppercase tracking-wide">Employees managed</div>
          </div>
          <div className="h-8 w-px bg-white/10" />
          <div>
            <div className="text-2xl font-semibold text-white">99.9%</div>
            <div className="text-xs uppercase tracking-wide">Platform uptime</div>
          </div>
        </div>
      </div>

      {/* Right: form */}
      <div className="flex w-full items-center justify-center px-6 py-12 lg:w-1/2">
        <motion.div
          initial={{ y: 16, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.45 }}
          className="w-full max-w-[400px]"
        >
          {/* mobile brand */}
          <div className="mb-8 flex items-center gap-2.5 lg:hidden">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-white dark:bg-slate-800">
              <Building2 size={20} />
            </div>
            <span className="text-lg font-semibold tracking-tight text-black dark:text-white">GNM Real Estate</span>
          </div>

          <div className="mb-8">
            <h2 className="text-2xl font-semibold tracking-tight text-black dark:text-white">Sign in</h2>
            <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">Select your portal and continue to the dashboard.</p>
          </div>

          {/* Role switcher */}
          <div className="mb-6 grid grid-cols-2 gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
            <button
              type="button"
              onClick={() => setRole('Admin')}
              className={`flex items-center justify-center gap-2 rounded-md py-2 text-sm font-medium transition-all ${
                role === 'Admin' ? 'bg-white text-black shadow-card dark:bg-slate-700 dark:text-white' : 'text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              <ShieldCheck size={16} />
              Admin
            </button>
            <button
              type="button"
              onClick={() => setRole('Employee')}
              className={`flex items-center justify-center gap-2 rounded-md py-2 text-sm font-medium transition-all ${
                role === 'Employee' ? 'bg-white text-black shadow-card dark:bg-slate-700 dark:text-white' : 'text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              <Briefcase size={16} />
              Employee
            </button>
          </div>

          <form onSubmit={submitHandler} className="space-y-5">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={role}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.18 }}
              >
                <label className="label" htmlFor="identifier">
                  {role === 'Admin' ? 'Username' : 'Phone number'}
                </label>
                <input
                  id="identifier"
                  type="text"
                  required
                  value={role === 'Admin' ? username : mobile}
                  onChange={(e) => (role === 'Admin' ? setUsername(e.target.value) : setMobile(e.target.value))}
                  className="input"
                  placeholder={role === 'Admin' ? 'Enter admin username' : 'Enter phone number'}
                />
              </motion.div>
            </AnimatePresence>

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label className="mb-0 label" htmlFor="password">Password</label>
                <button
                  type="button"
                  onClick={() => toast('Please contact your administrator to reset your password.')}
                  className="text-[13px] font-medium text-primary-600 hover:text-primary-700"
                >
                  Forgot password?
                </button>
              </div>
              <input
                id="password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="input"
                placeholder="Enter your password"
              />
            </div>

            <button type="submit" disabled={loading} className="btn btn-md btn-primary w-full">
              {loading ? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                  Signing in…
                </>
              ) : (
                <>
                  Sign in
                  <ChevronRight size={18} />
                </>
              )}
            </button>
          </form>

          <p className="mt-8 text-center text-xs text-slate-400">© 2026 GNM Real Estate. All rights reserved.</p>
        </motion.div>
      </div>
    </div>
  );
};

export default LoginPage;
