import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { logout } from '../../store/slices/authSlice';
import { Bell, Search, LogOut, Menu, Sun, Moon } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext.jsx';
import API_BASE_URL from '../../utils/api.js';

const Navbar = ({ onMenuClick }) => {
  const { userInfo } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login', { replace: true });
  };

  const displayName = userInfo?.username || userInfo?.employeeId;

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-slate-200 bg-white/80 px-4 backdrop-blur-md sm:px-6 lg:px-8 dark:border-slate-800 dark:bg-black/80">
      {/* Mobile Menu Button */}
      <button onClick={onMenuClick} className="icon-btn lg:hidden" aria-label="Open menu">
        <Menu size={20} />
      </button>

      {/* Search */}
      <div className="relative hidden w-full max-w-sm md:block">
        <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500" size={16} />
        <input
          type="text"
          placeholder="Search employees, reports or records…"
          className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 pl-9 pr-3 text-sm text-slate-700 placeholder:text-slate-400 transition focus:border-primary-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-primary-500/10 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:placeholder:text-slate-500 dark:focus:bg-slate-900"
        />
      </div>

      <div className="ml-auto flex items-center gap-1.5">
        {/* Theme toggle */}
        <button
          onClick={toggleTheme}
          className="icon-btn"
          title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          aria-label="Toggle dark mode"
        >
          {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
        </button>

        {/* Notifications */}
        <button className="icon-btn relative" aria-label="Notifications">
          <Bell size={18} />
          <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-red-500 ring-2 ring-white dark:ring-slate-900" />
        </button>

        <div className="mx-1 hidden h-6 w-px bg-slate-200 sm:block dark:bg-slate-700" />

        {/* Profile */}
        <div className="flex items-center gap-2.5 rounded-lg px-1.5 py-1">
          <div className="text-right leading-tight hidden sm:block">
            <div className="text-[13px] font-medium text-black dark:text-white">{displayName}</div>
            <div className="text-[11px] font-medium uppercase tracking-wide text-slate-400 dark:text-slate-500">{userInfo?.role}</div>
          </div>
          <div className="relative">
            <div className="h-9 w-9 overflow-hidden rounded-full bg-slate-900 text-sm font-semibold text-white flex items-center justify-center dark:bg-slate-700">
              {userInfo?.profilePhoto ? (
                <img src={`${API_BASE_URL}${userInfo.profilePhoto}`} alt="Profile" className="h-full w-full object-cover" />
              ) : (
                <span>{(userInfo?.username?.[0] || userInfo?.employeeId?.[0])?.toUpperCase()}</span>
              )}
            </div>
            <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-slate-900" />
          </div>
        </div>

        {/* Logout */}
        <button
          onClick={handleLogout}
          className="icon-btn hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-500/10 dark:hover:text-red-400"
          title="Sign out"
          aria-label="Sign out"
        >
          <LogOut size={18} />
        </button>
      </div>
    </header>
  );
};

export default Navbar;
