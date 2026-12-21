import { NavLink, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { logout } from '../../store/slices/authSlice';
import {
  LayoutDashboard,
  Users,
  CalendarCheck,
  CalendarX,
  Wallet,
  Handshake,
  MapPinned,
  PackageSearch,
  Building2,
  LogOut,
  Settings,
  X,
} from 'lucide-react';

const Sidebar = ({ onClose }) => {
  const { userInfo } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleLogout = () => {
    dispatch(logout());
    onClose?.();
    navigate('/login', { replace: true });
  };

  const adminLinks = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard },
    { name: 'Employees', path: '/employees', icon: Users },
    { name: 'Attendance', path: '/attendance', icon: CalendarCheck },
    { name: 'Leaves', path: '/leaves', icon: CalendarX },
    { name: 'Channel Partners', path: '/channel-partners', icon: Handshake },
    { name: 'Site Visits', path: '/site-visits', icon: MapPinned },
    { name: 'Sourcing', path: '/sourcing', icon: PackageSearch },
    { name: 'Payroll', path: '/payroll', icon: Wallet },
  ];

  const employeeLinks = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard },
    { name: 'My Attendance', path: '/attendance', icon: CalendarCheck },
    { name: 'Channel Partners', path: '/channel-partners', icon: Handshake },
    { name: 'Site Visits', path: '/site-visits', icon: MapPinned },
    { name: 'Sourcing', path: '/sourcing', icon: PackageSearch },
    { name: 'My Payroll', path: '/payroll', icon: Wallet },
  ];

  const links = userInfo?.role === 'Admin' ? adminLinks : employeeLinks;

  const displayName = userInfo?.username || userInfo?.employeeId;

  return (
    <aside className="flex h-full w-[264px] flex-col border-r border-slate-200 bg-white dark:border-slate-800 dark:bg-black">
      {/* Brand */}
      <div className="flex h-16 items-center justify-between px-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-900 text-white dark:bg-slate-700">
            <Building2 size={18} />
          </div>
          <div className="leading-tight">
            <div className="text-sm font-semibold tracking-tight text-black dark:text-white">GNM</div>
            <div className="text-[11px] font-medium text-slate-400 dark:text-slate-500">Real Estate</div>
          </div>
        </div>
        <button onClick={onClose} className="icon-btn lg:hidden" aria-label="Close menu">
          <X size={18} />
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-4 custom-scrollbar">
        <div>
          <div className="px-3 pb-2 eyebrow">
            {userInfo?.role === 'Admin' ? 'Admin' : 'Workspace'}
          </div>
          <div className="space-y-0.5">
            {links.map((link) => (
              <NavLink
                key={link.name}
                to={link.path}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-primary-50 text-primary-700 dark:bg-primary-500/15 dark:text-primary-300'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-black dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <link.icon size={18} className={isActive ? 'text-primary-600 dark:text-primary-300' : 'text-slate-400 dark:text-slate-500'} />
                    <span>{link.name}</span>
                  </>
                )}
              </NavLink>
            ))}
          </div>
        </div>

        <div>
          <div className="px-3 pb-2 eyebrow">Preferences</div>
          <div className="space-y-0.5">
            <NavLink
              to="/settings"
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-primary-50 text-primary-700 dark:bg-primary-500/15 dark:text-primary-300'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-black dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Settings size={18} className={isActive ? 'text-primary-600 dark:text-primary-300' : 'text-slate-400 dark:text-slate-500'} />
                  <span>Settings</span>
                </>
              )}
            </NavLink>
          </div>
        </div>
      </nav>

      {/* User */}
      <div className="border-t border-slate-200 p-3 dark:border-slate-800">
        <div className="flex items-center gap-3 rounded-lg px-2 py-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-900 text-sm font-semibold text-white dark:bg-slate-700">
            {displayName?.[0]?.toUpperCase()}
          </div>
          <div className="min-w-0 flex-1 leading-tight">
            <div className="truncate text-[13px] font-medium text-black dark:text-white">{displayName}</div>
            <div className="text-[11px] font-medium uppercase tracking-wide text-slate-400 dark:text-slate-500">{userInfo?.role}</div>
          </div>
          <button
            onClick={handleLogout}
            className="icon-btn-sm hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-500/10 dark:hover:text-red-400"
            title="Sign out"
            aria-label="Sign out"
          >
            <LogOut size={16} />
          </button>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
