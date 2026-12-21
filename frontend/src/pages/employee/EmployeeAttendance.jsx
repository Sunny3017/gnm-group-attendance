import { useCallback, useEffect, useState } from 'react';
import axios from 'axios';
import { Activity, CalendarX } from 'lucide-react';
import toast from 'react-hot-toast';
import API_BASE_URL from '../../utils/api.js';

const EmployeeAttendance = () => {
  const [viewMode, setViewMode] = useState('list'); // 'list' or 'calendar'
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [attendance, setAttendance] = useState([]);
  const [loading, setLoading] = useState(true);

  const getDaysInMonth = (month, year) => {
    const date = new Date(year, month - 1, 1);
    const days = [];
    while (date.getMonth() === month - 1) {
      days.push(new Date(date));
      date.setDate(date.getDate() + 1);
    }
    return days;
  };

  const calendarDays = viewMode === 'calendar' ? getDaysInMonth(selectedMonth, selectedYear) : [];

  // Summary figures must reflect only the selected month/year
  const monthRecords = attendance.filter((a) => {
    const d = new Date(a.date);
    return d.getMonth() + 1 === selectedMonth && d.getFullYear() === selectedYear;
  });

  const fetchAttendance = useCallback(async () => {
    try {
      const userInfo = JSON.parse(localStorage.getItem('userInfo'));
      const { data } = await axios.get(`${API_BASE_URL}/api/attendance/my`, {
        headers: { Authorization: `Bearer ${userInfo.token}` }
      });
      setAttendance(data);
    } catch {
      toast.error('Failed to fetch attendance');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const load = async () => {
      await fetchAttendance();
    };
    load();
  }, [fetchAttendance]);

  if (loading) return (
    <div className="flex h-64 items-center justify-center">
      <div className="spinner" />
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-black dark:text-white">My Attendance</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Your detailed check-in history</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-lg bg-slate-100 dark:bg-slate-800 p-1">
            <button
              onClick={() => setViewMode('list')}
              className={`rounded-md px-3 py-1.5 text-[13px] font-medium transition ${viewMode === 'list' ? 'bg-white dark:bg-black text-black dark:text-white shadow-card' : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'}`}
            >
              List
            </button>
            <button
              onClick={() => setViewMode('calendar')}
              className={`rounded-md px-3 py-1.5 text-[13px] font-medium transition ${viewMode === 'calendar' ? 'bg-white dark:bg-black text-black dark:text-white shadow-card' : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'}`}
            >
              Monthly
            </button>
          </div>

          {viewMode === 'calendar' && (
            <>
              <select
                className="input-select w-auto"
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(Number(e.target.value))}
              >
                {Array.from({ length: 12 }, (_, i) => (
                  <option key={i + 1} value={i + 1}>{new Date(0, i).toLocaleString('default', { month: 'long' })}</option>
                ))}
              </select>
              <select
                className="input-select w-auto"
                value={selectedYear}
                onChange={(e) => setSelectedYear(Number(e.target.value))}
              >
                {[2024, 2025, 2026].map(y => <option key={y} value={y}>{y}</option>)}
              </select>
            </>
          )}
        </div>
      </div>

      {viewMode === 'calendar' ? (
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div className="card p-5">
              <div className="eyebrow">Present</div>
              <div className="mt-2 text-2xl font-semibold tracking-tight text-emerald-600 dark:text-emerald-400">{monthRecords.filter(a => a.status === 'Present').length}</div>
            </div>
            <div className="card p-5">
              <div className="eyebrow">Late</div>
              <div className="mt-2 text-2xl font-semibold tracking-tight text-amber-600 dark:text-amber-400">{monthRecords.filter(a => a.status === 'Late').length}</div>
            </div>
            <div className="card p-5">
              <div className="eyebrow">Half-Day</div>
              <div className="mt-2 text-2xl font-semibold tracking-tight text-orange-600 dark:text-orange-400">{monthRecords.filter(a => a.status === 'Half-Day').length}</div>
            </div>
            <div className="card p-5">
              <div className="eyebrow">Total Penalty</div>
              <div className="mt-2 text-2xl font-semibold tracking-tight text-red-600 dark:text-red-400">₹{monthRecords.reduce((acc, a) => acc + (a.penaltyAmount || 0), 0)}</div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7">
            {calendarDays.map((date) => {
              const year = date.getFullYear();
              const month = String(date.getMonth() + 1).padStart(2, '0');
              const day = String(date.getDate()).padStart(2, '0');
              const dateStr = `${year}-${month}-${day}`;

              const record = attendance.find(a => {
                const aDate = new Date(a.date);
                const ay = aDate.getFullYear();
                const am = String(aDate.getMonth() + 1).padStart(2, '0');
                const ad = String(aDate.getDate()).padStart(2, '0');
                return `${ay}-${am}-${ad}` === dateStr;
              });

              return (
                <div 
                  key={dateStr}
                  className={`flex min-h-[110px] flex-col justify-between rounded-lg border p-4 transition-colors ${
                    record 
                      ? 'border-slate-200 dark:border-slate-800 bg-white dark:bg-black hover:border-slate-300 dark:hover:border-slate-600' 
                      : 'border-dashed border-slate-200 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-800/40'
                  }`}
                >
                  <div>
                    <div className="text-[11px] font-medium uppercase tracking-wider text-slate-400 dark:text-slate-500">{new Date(date).toLocaleDateString('en-US', { weekday: 'short' })}</div>
                    <div className="text-lg font-semibold text-black dark:text-white">{new Date(date).getDate()}</div>
                  </div>

                  {record ? (
                    <div className="mt-2 space-y-1">
                      <span className={`badge ${
                        record.status === 'Present' ? 'badge-success' :
                        record.status === 'Late' ? 'badge-warning' :
                        record.status === 'Half-Day' ? 'badge-warning' :
                        record.status === 'Absent' ? 'badge-danger' :
                        record.status === 'Leave' ? 'badge-info' :
                        'badge-neutral'
                      }`}>
                        {record.status}
                      </span>
                      {record.checkInTime && record.checkInTime !== 'Half-Day-Manual' && (
                        <div className="text-xs text-slate-500 dark:text-slate-400">
                          Check-in: {record.checkInTime}
                        </div>
                      )}
                      {record.penaltyAmount > 0 && (
                        <div className="text-xs font-medium text-red-600 dark:text-red-400">₹{record.penaltyAmount}</div>
                      )}
                    </div>
                  ) : (
                    <div className="mt-2 text-xs text-slate-300 dark:text-slate-600">
                      No record
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {Object.entries(
            attendance.reduce((acc, record) => {
              const month = new Date(record.date).toLocaleString('default', { month: 'long', year: 'numeric' });
              if (!acc[month]) acc[month] = [];
              acc[month].push(record);
              return acc;
            }, {})
          ).map(([month, records]) => (
            <div key={month} className="card overflow-hidden">
              <div className="flex items-center gap-3 border-b border-slate-200 dark:border-slate-800 px-6 py-4">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400">
                  <Activity size={16} />
                </div>
                <h2 className="text-base font-semibold text-black dark:text-white">{month}</h2>
              </div>
              
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40">
                      <th className="whitespace-nowrap px-5 py-3 text-left text-[11px] font-medium uppercase tracking-wider text-slate-400 dark:text-slate-500">Date</th>
                      <th className="whitespace-nowrap px-5 py-3 text-left text-[11px] font-medium uppercase tracking-wider text-slate-400 dark:text-slate-500">Check-in</th>
                      <th className="whitespace-nowrap px-5 py-3 text-left text-[11px] font-medium uppercase tracking-wider text-slate-400 dark:text-slate-500">Check-out</th>
                      <th className="whitespace-nowrap px-5 py-3 text-left text-[11px] font-medium uppercase tracking-wider text-slate-400 dark:text-slate-500">Status</th>
                      <th className="whitespace-nowrap px-5 py-3 text-right text-[11px] font-medium uppercase tracking-wider text-slate-400 dark:text-slate-500">Penalty</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {records.map((record) => (
                      <tr key={record._id} className="transition-colors hover:bg-slate-50/70 dark:hover:bg-slate-800/60">
                        <td className="px-5 py-3.5 text-sm font-medium text-black dark:text-white">{new Date(record.date).toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' })}</td>
                        <td className="px-5 py-3.5 text-sm text-slate-600 dark:text-slate-300">{record.checkInTime || '--:--'}</td>
                        <td className="px-5 py-3.5 text-sm text-slate-600 dark:text-slate-300">{record.checkOutTime || '--:--'}</td>
                        <td className="px-5 py-3.5 text-sm text-slate-600 dark:text-slate-300">
                          <span className={`badge ${
                            record.status === 'Present' ? 'badge-success' :
                            record.status === 'Late' ? 'badge-warning' :
                            record.status === 'Half-Day' ? 'badge-warning' :
                            record.status === 'Absent' ? 'badge-danger' :
                            record.status === 'Leave' ? 'badge-info' :
                            'badge-neutral'
                          }`}>
                            {record.status}
                          </span>
                        </td>
                        <td className="px-5 py-3.5 text-right text-sm font-medium text-red-600 dark:text-red-400">
                          {record.penaltyAmount > 0 ? `₹${record.penaltyAmount}` : <span className="text-slate-400 dark:text-slate-500">--</span>}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ))}
          {attendance.length === 0 && (
            <div className="card flex flex-col items-center justify-center gap-3 px-6 py-16 text-center">
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500">
                <CalendarX size={20} />
              </div>
              <div className="text-sm font-medium text-slate-700 dark:text-slate-200">No attendance records</div>
              <p className="max-w-sm text-sm text-slate-400 dark:text-slate-500">Your attendance history will appear here once records are available.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default EmployeeAttendance;
