import { useEffect, useState } from 'react';
import axios from 'axios';
import {
  Users,
  UserCheck,
  UserX,
  Clock,
  IndianRupee,
  AlertCircle,
  Handshake,
  TrendingUp,
  ArrowUpRight,
  Download,
  Calendar
} from 'lucide-react';
import API_BASE_URL from '../../utils/api.js';
import {
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  AreaChart,
  Area
} from 'recharts';

// Theme-aware tooltip so the hovered data is readable in both light and dark mode
const ChartTooltip = ({ active, payload, label }) => {
  if (!active || !payload || !payload.length) return null;
  return (
    <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs shadow-pop dark:border-slate-700 dark:bg-slate-800">
      <div className="mb-0.5 text-slate-500 dark:text-slate-400">{label}</div>
      <div className="font-semibold text-black dark:text-white">{payload[0].value}</div>
    </div>
  );
};

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const userInfo = JSON.parse(localStorage.getItem('userInfo'));
        const { data } = await axios.get(`${API_BASE_URL}/api/dashboard/admin`, {
          headers: { Authorization: `Bearer ${userInfo.token}` }
        });
        setStats(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) return (
    <div className="flex h-64 items-center justify-center">
      <div className="spinner" />
    </div>
  );

  const cards = [
    {
      title: 'Total Employees',
      value: stats?.totalEmployees,
      icon: Users,
      label: 'Overall Workforce'
    },
    {
      title: 'Present Today',
      value: stats?.presentToday,
      icon: UserCheck,
      label: 'Active Attendance'
    },
    {
      title: 'Late Arrivals',
      value: stats?.lateToday,
      icon: Clock,
      label: 'Punctuality Check'
    },
    {
      title: 'Half-Days',
      value: stats?.halfDayToday,
      icon: Clock,
      label: 'Reduced Shifts'
    },
    {
      title: 'Absent Today',
      value: stats?.absentToday,
      icon: UserX,
      label: 'Unplanned Leaves'
    },
    {
      title: 'Monthly Payroll',
      value: `₹${((stats?.totalSalaryExpense || 0) / 100000).toFixed(2)}L`,
      icon: IndianRupee,
      label: 'Salary Disbursement'
    },
    {
      title: 'Total Penalties',
      value: `₹${stats?.totalPenalties || 0}`,
      icon: AlertCircle,
      label: 'Late + half-day deductions'
    },
    {
      title: 'Channel Partners',
      value: stats?.channelPartnersToday ?? 0,
      icon: Handshake,
      label: 'Connected today',
      sub: `This month: ${stats?.channelPartnersThisMonth ?? 0}`
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header Section */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-black dark:text-white">Executive Dashboard</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">GNM Real Estate Operations Center</p>
        </div>

        <div className="flex items-center gap-2">
          <span className="btn btn-secondary btn-md">
            <Calendar size={16} className="text-slate-400 dark:text-slate-500" />
            {new Date().toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' })}
          </span>
          <button type="button" className="btn btn-primary btn-md">
            <Download size={16} />
            Export
          </button>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => (
          <div key={card.title} className="card p-5">
            <div className="flex items-center justify-between">
              <span className="eyebrow">{card.title}</span>
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                <card.icon size={18} />
              </span>
            </div>

            <div className="mt-3 text-2xl font-semibold tracking-tight text-black dark:text-white">{card.value}</div>

            <div className="mt-1">
              <span className="text-xs text-slate-400 dark:text-slate-500">{card.label}</span>
            </div>

            {card.sub && (
              <div className="mt-3 border-t border-slate-100 pt-2.5 text-xs font-medium text-slate-600 dark:border-slate-800 dark:text-slate-300">
                {card.sub}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Attendance Area Chart */}
        <div className="card p-6">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-black dark:text-white">Attendance Velocity</h3>
              <p className="mt-0.5 text-xs text-slate-400 dark:text-slate-500">Real-time daily check-ins</p>
            </div>
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400">
              <ArrowUpRight size={18} />
            </span>
          </div>

          <div className="h-72 w-full min-h-0 min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={stats?.attendanceChart}>
                <CartesianGrid vertical={false} stroke="rgba(148,163,184,0.3)" />
                <XAxis
                  dataKey="date"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#94a3b8', fontSize: 11 }}
                  dy={10}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#94a3b8', fontSize: 11 }}
                  dx={-10}
                />
                <Tooltip cursor={{ stroke: '#94a3b8' }} content={<ChartTooltip />} />
                <Area
                  type="monotone"
                  dataKey="count"
                  stroke="#4f46e5"
                  strokeWidth={2}
                  fill="#4f46e5"
                  fillOpacity={0.1}
                  dot={{ r: 3, strokeWidth: 2, stroke: '#fff' }}
                  activeDot={{ r: 5 }}
                  isAnimationActive={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Performance Line Chart */}
        <div className="card p-6">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-black dark:text-white">Daily Check-ins</h3>
              <p className="mt-0.5 text-xs text-slate-400 dark:text-slate-500">Present, late &amp; half-day over 7 days</p>
            </div>
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400">
              <TrendingUp size={18} />
            </span>
          </div>

          <div className="h-72 w-full min-h-0 min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={stats?.attendanceChart}>
                <CartesianGrid vertical={false} stroke="rgba(148,163,184,0.3)" />
                <XAxis
                  dataKey="date"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#94a3b8', fontSize: 11 }}
                  dy={10}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#94a3b8', fontSize: 11 }}
                  dx={-10}
                />
                <Tooltip cursor={{ stroke: '#94a3b8' }} content={<ChartTooltip />} />
                <Line
                  type="step"
                  dataKey="count"
                  stroke="#10b981"
                  strokeWidth={2}
                  dot={{ r: 3, strokeWidth: 2, stroke: '#fff' }}
                  activeDot={{ r: 5 }}
                  isAnimationActive={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
