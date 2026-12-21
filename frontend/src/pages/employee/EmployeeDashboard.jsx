import { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  CalendarCheck,
  CalendarX,
  Clock,
  IndianRupee,
  AlertCircle,
  FileText,
  Download,
  CheckCircle2,
  Activity,
  MapPin,
  Navigation,
  ShieldCheck,
  ShieldAlert,
  LogOut
} from 'lucide-react';
import API_BASE_URL from '../../utils/api.js';
import toast from 'react-hot-toast';

const OFFICE_LOCATION = {
  latitude: 28.6416659,
  longitude: 77.3796490,
};

const calculateDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371e3; // meters
  const φ1 = (lat1 * Math.PI) / 180;
  const φ2 = (lat2 * Math.PI) / 180;
  const Δφ = ((lat2 - lat1) * Math.PI) / 180;
  const Δλ = ((lon2 - lon1) * Math.PI) / 180;
  const a = Math.sin(Δφ / 2) * Math.sin(Δφ / 2) + Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
};

const EmployeeDashboard = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [attendance, setAttendance] = useState([]);
  const [loading, setLoading] = useState(true);
  const [marking, setMarking] = useState(false);
  const [checkingOut, setCheckingOut] = useState(false);
  const [markingHalfDay, setMarkingHalfDay] = useState(false);
  const [showHalfDayModal, setShowHalfDayModal] = useState(false);

  // Geo-fencing states
  const [location, setLocation] = useState(null);
  const [distance, setDistance] = useState(null);
  const [accuracy, setAccuracy] = useState(null);
  const [locationError, setLocationError] = useState(null);

  useEffect(() => {
    fetchStats();

    // Start watching location
    let watchId;
    if ("geolocation" in navigator) {
      watchId = navigator.geolocation.watchPosition(
        (position) => {
          const { latitude, longitude, accuracy } = position.coords;
          setLocation({ latitude, longitude });
          setAccuracy(accuracy);

          const dist = calculateDistance(
            latitude,
            longitude,
            OFFICE_LOCATION.latitude,
            OFFICE_LOCATION.longitude
          );
          setDistance(dist);
          setLocationError(null);
        },
        (error) => {
          console.error("Geolocation error:", error);
          setLocationError(error.message);
        },
        { enableHighAccuracy: true, timeout: 5000, maximumAge: 0 }
      );
    } else {
      setLocationError("Geolocation is not supported by this browser.");
    }

    return () => {
      if (watchId) navigator.geolocation.clearWatch(watchId);
    };
  }, []);

  const markAttendance = async () => {
    // Check if attendance already marked
    if (stats?.todayRecord) {
      toast.error('Attendance already marked for today');
      return;
    }

    if (!location) {
      toast.error('Waiting for location data. Please enable GPS.');
      return;
    }

    if (distance > 150) {
      toast.error('You are not near the GNM Office. Attendance cannot be marked.');
      return;
    }

    if (accuracy > 100) {
      toast.error('Location accuracy is too low. Please move to an open area and try again.');
      return;
    }

    setMarking(true);
    try {
      const userInfo = JSON.parse(localStorage.getItem('userInfo'));
      await axios.post(`${API_BASE_URL}/api/attendance/mark`, {
        latitude: location.latitude,
        longitude: location.longitude,
        distanceFromOffice: Math.round(distance),
        gpsAccuracy: Math.round(accuracy)
      }, {
        headers: { Authorization: `Bearer ${userInfo.token}` }
      });
      toast.success('Attendance verified. Check-in complete.');
      fetchStats();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Verification failed');
    } finally {
      setMarking(false);
    }
  };

  const markCheckOut = async () => {
    if (!stats?.todayRecord) {
      toast.error('Please check in first');
      return;
    }
    if (stats.todayRecord.checkOutTime) {
      toast.error('You have already checked out');
      return;
    }
    if (!location) {
      toast.error('Waiting for location data. Please enable GPS.');
      return;
    }
    if (distance > 150) {
      toast.error('You are outside the office zone. Check-out is not allowed.');
      return;
    }
    if (accuracy > 100) {
      toast.error('Location accuracy is too low. Please move to an open area and try again.');
      return;
    }

    setCheckingOut(true);
    try {
      const userInfo = JSON.parse(localStorage.getItem('userInfo'));
      await axios.post(`${API_BASE_URL}/api/attendance/checkout`, {
        latitude: location.latitude,
        longitude: location.longitude,
        distanceFromOffice: Math.round(distance),
        gpsAccuracy: Math.round(accuracy)
      }, {
        headers: { Authorization: `Bearer ${userInfo.token}` }
      });
      toast.success('Checked out. Have a great day!');
      fetchStats();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Check-out failed');
    } finally {
      setCheckingOut(false);
    }
  };

  const fetchStats = async () => {
    try {
      const userInfo = JSON.parse(localStorage.getItem('userInfo'));
      const [statsRes, attendanceRes] = await Promise.all([
        axios.get(`${API_BASE_URL}/api/dashboard/employee`, {
          headers: { Authorization: `Bearer ${userInfo.token}` }
        }),
        axios.get(`${API_BASE_URL}/api/attendance/my`, {
          headers: { Authorization: `Bearer ${userInfo.token}` }
        })
      ]);
      setStats(statsRes.data);
      setAttendance(attendanceRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const markHalfDay = async () => {
    setMarkingHalfDay(true);
    try {
      const userInfo = JSON.parse(localStorage.getItem('userInfo'));
      await axios.post(`${API_BASE_URL}/api/attendance/halfday`, {}, {
        headers: { Authorization: `Bearer ${userInfo.token}` }
      });
      toast.success('Half-Day marked successfully!');
      setShowHalfDayModal(false);
      fetchStats();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to mark half-day');
    } finally {
      setMarkingHalfDay(false);
    }
  };

  if (loading) return (
    <div className="flex h-64 items-center justify-center">
      <div className="spinner" />
    </div>
  );

  const cards = [
    { title: 'Present days', value: stats?.presentDays, icon: CalendarCheck, label: 'Attendance score' },
    { title: 'Late entries', value: stats?.lateDays, icon: Clock, label: 'Punctuality rate' },
    { title: 'Half days', value: stats?.halfDays, icon: Clock, label: 'Reduced shifts' },
    { title: 'Absent days', value: stats?.absentDays, icon: CalendarX, label: 'Unplanned absence' },
    { title: 'Total penalties', value: `₹${stats?.latePenalties || 0}`, icon: AlertCircle, label: 'Late + half-day' },
    { title: 'Net payable', value: `₹${stats?.currentMonthSalary || 0}`, icon: IndianRupee, label: 'Est. monthly pay' },
  ];

  const isCheckInDisabled = marking || !!stats?.todayRecord || !location || distance > 150 || accuracy > 100;

  const todayRecord = stats?.todayRecord;
  // Check-out is only possible after check-in and while inside the office zone
  const isInsideZone = !!location && distance <= 150 && accuracy <= 100;
  const canCheckOut = !!todayRecord && !todayRecord.checkOutTime && isInsideZone;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-black dark:text-white">Employee Portal</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Manage your attendance and monthly payroll.</p>
        </div>

        <div className="flex flex-col items-stretch gap-2 sm:items-end">
          <div className="flex flex-wrap gap-2">
            <button
              onClick={markAttendance}
              disabled={isCheckInDisabled}
              className="btn btn-md btn-primary"
            >
              <CheckCircle2 size={18} />
              {marking ? 'Verifying…' : 'Check in'}
            </button>
            {todayRecord && todayRecord.checkOutTime && (
              <button disabled className="btn btn-md btn-secondary">
                <LogOut size={18} />
                Out {todayRecord.checkOutTime}
              </button>
            )}
            {todayRecord && !todayRecord.checkOutTime && (
              <button
                onClick={markCheckOut}
                disabled={checkingOut || !canCheckOut}
                title={!isInsideZone ? 'Check-out is only available inside the office zone' : undefined}
                className="btn btn-md btn-secondary"
              >
                <LogOut size={18} />
                {checkingOut ? 'Please wait…' : 'Check out'}
              </button>
            )}
            <button
              onClick={() => setShowHalfDayModal(true)}
              disabled={markingHalfDay || !stats?.todayRecord || stats?.todayRecord?.isHalfDay}
              title={!stats?.todayRecord ? 'Check in first to mark a half-day' : undefined}
              className="btn btn-md btn-secondary"
            >
              <Clock size={18} />
              Mark half-day
            </button>
          </div>
          <p className="text-xs text-slate-400 dark:text-slate-500">
            {!marking &&
              (!location
                ? 'Waiting for GPS'
                : distance > 150
                  ? 'Move closer to the office'
                  : accuracy > 100
                    ? 'Low GPS accuracy'
                    : stats?.todayRecord
                      ? 'Attendance already marked'
                      : 'Ready to check in')}
          </p>
        </div>
      </div>

      {/* Location status */}
      <div className="flex flex-wrap items-center gap-2">
        <span className={`badge ${!location ? 'badge-neutral' : distance <= 150 ? 'badge-success' : 'badge-danger'}`}>
          <MapPin size={12} />
          {!location ? 'Detecting location…' : distance <= 150 ? 'Inside office zone' : 'Outside office zone'}
        </span>

        {location && (
          <span className="badge badge-neutral">
            <Navigation size={12} className="rotate-45" />
            {distance < 1000 ? `${Math.round(distance)}m from office` : `${(distance / 1000).toFixed(1)}km from office`}
          </span>
        )}

        {accuracy && (
          <span className={`badge ${accuracy <= 100 ? 'badge-success' : 'badge-warning'}`}>
            {accuracy <= 100 ? <ShieldCheck size={12} /> : <ShieldAlert size={12} />}
            Accuracy: {Math.round(accuracy)}m
          </span>
        )}

        {locationError && (
          <span className="badge badge-danger">
            <AlertCircle size={12} />
            {locationError}
          </span>
        )}
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
        {cards.map((card) => (
          <div key={card.title} className="card p-5">
            <div className="flex items-center justify-between">
              <span className="eyebrow">{card.title}</span>
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400">
                <card.icon size={18} />
              </span>
            </div>
            <div className="mt-3 text-2xl font-semibold tracking-tight text-black dark:text-white">{card.value}</div>
            <div className="mt-1 text-xs text-slate-400 dark:text-slate-500">{card.label}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Activity log */}
        <div className="card overflow-hidden lg:col-span-2">
          <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 px-6 py-4">
            <div className="flex items-center gap-2">
              <Activity size={18} className="text-slate-400 dark:text-slate-500" />
              <h3 className="text-sm font-semibold text-black dark:text-white">Activity log</h3>
            </div>
            <button onClick={() => navigate('/attendance')} className="btn btn-sm btn-ghost">View all</button>
          </div>

          <div className="overflow-x-auto custom-scrollbar">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40">
                  <th className="px-6 py-3 text-left text-[11px] font-medium uppercase tracking-wider text-slate-400 dark:text-slate-500">Date</th>
                  <th className="px-6 py-3 text-left text-[11px] font-medium uppercase tracking-wider text-slate-400 dark:text-slate-500">Check-in time</th>
                  <th className="px-6 py-3 text-left text-[11px] font-medium uppercase tracking-wider text-slate-400 dark:text-slate-500">Check-out time</th>
                  <th className="px-6 py-3 text-left text-[11px] font-medium uppercase tracking-wider text-slate-400 dark:text-slate-500">Status</th>
                  <th className="px-6 py-3 text-right text-[11px] font-medium uppercase tracking-wider text-slate-400 dark:text-slate-500">Penalty</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {attendance.slice(0, 8).map((record) => (
                  <tr key={record._id} className="transition-colors hover:bg-slate-50/70 dark:hover:bg-slate-800/60">
                    <td className="px-6 py-3.5 font-medium text-slate-700 dark:text-slate-200">
                      {new Date(record.date).toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </td>
                    <td className="px-6 py-3.5 text-slate-600 dark:text-slate-300">{record.checkInTime || '--:--'}</td>
                    <td className="px-6 py-3.5 text-slate-600 dark:text-slate-300">{record.checkOutTime || '--:--'}</td>
                    <td className="px-6 py-3.5">
                      <span className={`badge ${
                        record.status === 'Present' ? 'badge-success' :
                        record.status === 'Late' ? 'badge-warning' :
                        record.status === 'Half-Day' ? 'badge-warning' :
                        record.status === 'Absent' ? 'badge-danger' :
                        'badge-info'
                      }`}>
                        {record.status}
                      </span>
                    </td>
                    <td className="px-6 py-3.5 text-right">
                      {record.penaltyAmount > 0 ? (
                        <div className="space-y-0.5">
                          {record.latePenalty > 0 && (
                            <div className="text-xs text-slate-500 dark:text-slate-400">Late: ₹{record.latePenalty}</div>
                          )}
                          {record.halfDayPenalty > 0 && (
                            <div className="text-xs text-slate-500 dark:text-slate-400">Half-day: ₹{record.halfDayPenalty}</div>
                          )}
                          <div className="text-sm font-medium text-red-600 dark:text-red-400">Total: ₹{record.penaltyAmount}</div>
                        </div>
                      ) : (
                        <span className="text-slate-400 dark:text-slate-500">--</span>
                      )}
                    </td>
                  </tr>
                ))}
                {attendance.length === 0 && (
                  <tr>
                    <td colSpan="5">
                      <div className="flex flex-col items-center gap-2 py-14 text-center">
                        <div className="flex h-11 w-11 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500">
                          <Activity size={20} />
                        </div>
                        <div className="text-sm font-medium text-slate-700 dark:text-slate-200">No activity yet</div>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Payroll overview */}
        <div className="card p-6">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-black dark:text-white">Payroll overview</h3>
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400">
              <FileText size={18} />
            </span>
          </div>

          <div className="mt-5 rounded-lg bg-slate-50 dark:bg-slate-800/50 p-5">
            <div className="eyebrow">Net payable</div>
            <div className="mt-1 text-3xl font-semibold tracking-tight text-black dark:text-white">₹{stats?.currentMonthSalary || 0}</div>
            <div className="mt-1 text-xs text-slate-400 dark:text-slate-500">
              {new Date().toLocaleString('default', { month: 'long', year: 'numeric' })} cycle
            </div>
          </div>

          <dl className="mt-5 space-y-3 text-sm">
            <div className="flex items-center justify-between">
              <dt className="text-slate-500 dark:text-slate-400">Total working days</dt>
              <dd className="font-medium text-black dark:text-white">30</dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-slate-500 dark:text-slate-400">Attendance score</dt>
              <dd className="font-medium text-black dark:text-white">{stats?.presentDays || 0} days</dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-slate-500 dark:text-slate-400">Penalty deductions</dt>
              <dd className="font-medium text-red-600 dark:text-red-400">₹{stats?.latePenalties || 0}</dd>
            </div>
          </dl>

          <button onClick={() => navigate('/payroll')} className="btn btn-md btn-primary mt-6 w-full">
            <Download size={16} />
            Download salary slip
          </button>
        </div>
      </div>

      {/* Half-Day Confirmation Modal */}
      {showHalfDayModal && (
        <div className="fixed inset-0 z-50 flex items-end justify-center p-4 sm:items-center">
          <div
            onClick={() => setShowHalfDayModal(false)}
            className="absolute inset-0 bg-slate-900/40 backdrop-blur-[2px]"
          />
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            className="relative z-10 w-full max-w-md overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-black shadow-pop"
          >
            <div className="px-6 py-5">
              <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-50 dark:bg-amber-500/10 text-amber-600 dark:text-amber-400">
                <Clock size={20} />
              </span>
              <h3 className="mt-4 text-base font-semibold text-black dark:text-white">Mark half-day?</h3>
              <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                Are you sure you want to mark your attendance as a half-day? This will automatically deduct
                {' '}<span className="font-medium text-red-600 dark:text-red-400">half of your daily salary</span>.
              </p>
            </div>
            <div className="flex justify-end gap-2 border-t border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40 px-6 py-4">
              <button className="btn btn-md btn-secondary" onClick={() => setShowHalfDayModal(false)}>
                Cancel
              </button>
              <button className="btn btn-md btn-primary" onClick={markHalfDay} disabled={markingHalfDay}>
                {markingHalfDay ? 'Processing…' : 'Confirm'}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default EmployeeDashboard;
