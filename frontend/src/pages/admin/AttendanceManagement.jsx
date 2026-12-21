import { useCallback, useEffect, useState } from 'react';
import axios from 'axios';
import { Download, Edit2, Plus, X, RefreshCw, CalendarX, Users } from 'lucide-react';
import toast from 'react-hot-toast';
import API_BASE_URL from '../../utils/api.js';

const AttendanceManagement = () => {
  const [viewMode, setViewMode] = useState('list'); // 'list' or 'calendar'
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [attendance, setAttendance] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [syncingPayroll, setSyncingPayroll] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [formData, setFormData] = useState({
    employeeId: '',
    date: '',
    status: 'Present',
    penaltyAmount: 0,
    checkInTime: '09:00',
    latePenalty: 0,
    halfDayPenalty: 0,
    isHalfDay: false
  });

  const [filters, setFilters] = useState({
    status: [],
    startDate: '',
    endDate: '',
    employeeId: '',
  });

  const statusOptions = ['Present', 'Late', 'Half-Day', 'Absent', 'Leave'];

  const toggleStatus = (status) => {
    setFilters(prev => ({
      ...prev,
      status: prev.status.includes(status)
        ? prev.status.filter(s => s !== status)
        : [...prev.status, status]
    }));
  };

  const getDaysInMonth = (month, year) => {
    const date = new Date(year, month - 1, 1);
    const days = [];
    while (date.getMonth() === month - 1) {
      days.push(new Date(date));
      date.setDate(date.getDate() + 1);
    }
    return days;
  };

  const calendarDays = viewMode === 'calendar' && filters.employeeId ? getDaysInMonth(selectedMonth, selectedYear) : [];

  const fetchEmployees = useCallback(async () => {
    try {
      const userInfo = JSON.parse(localStorage.getItem('userInfo'));
      const { data } = await axios.get(`${API_BASE_URL}/api/employees`, {
        headers: { Authorization: `Bearer ${userInfo.token}` }
      });
      setEmployees(data);
    } catch (err) {
      console.error(err);
    }
  }, []);

  const fetchAttendance = useCallback(async () => {
    try {
      const userInfo = JSON.parse(localStorage.getItem('userInfo'));
      let queryParams = { ...filters };
      
      if (viewMode === 'calendar' && filters.employeeId) {
        const startDate = new Date(selectedYear, selectedMonth - 1, 1).toISOString();
        const endDate = new Date(selectedYear, selectedMonth, 0).toISOString();
        queryParams = {
          employeeId: filters.employeeId,
          startDate,
          endDate
        };
      }

      if (queryParams.status && queryParams.status.length > 0) {
        queryParams.status = queryParams.status.join(',');
      } else {
        delete queryParams.status;
      }
      
      const { data } = await axios.get(`${API_BASE_URL}/api/attendance`, {
        params: queryParams,
        headers: { Authorization: `Bearer ${userInfo.token}` }
      });
      setAttendance(data);
    } catch {
      toast.error('Failed to fetch attendance');
    } finally {
      setLoading(false);
    }
  }, [filters, viewMode, selectedMonth, selectedYear]);

  useEffect(() => {
    const load = async () => {
      await fetchEmployees();
    };
    load();
  }, [fetchEmployees]);

  useEffect(() => {
    const load = async () => {
      await fetchAttendance();
    };
    load();
  }, [fetchAttendance]);

  const handleOpenAddModal = (date = '') => {
    let dateStr = '';
    if (date) {
      const d = new Date(date);
      const year = d.getFullYear();
      const month = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      dateStr = `${year}-${month}-${day}`;
    }

    setFormData({
      employeeId: filters.employeeId || '',
      date: dateStr,
      status: 'Present',
      penaltyAmount: 0,
      checkInTime: '09:00',
      latePenalty: 0,
      halfDayPenalty: 0,
      isHalfDay: false
    });
    setShowAddModal(true);
  };

  const handleEdit = (record) => {
    setSelectedRecord(record);
    setFormData({
      status: record.status,
      penaltyAmount: record.penaltyAmount,
      checkInTime: record.checkInTime,
      date: new Date(record.date).toISOString().split('T')[0],
      latePenalty: record.latePenalty,
      halfDayPenalty: record.halfDayPenalty,
      isHalfDay: record.isHalfDay
    });
    setShowEditModal(true);
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      const userInfo = JSON.parse(localStorage.getItem('userInfo'));
      await axios.put(`${API_BASE_URL}/api/attendance/${selectedRecord._id}`, formData, {
        headers: { Authorization: `Bearer ${userInfo.token}` }
      });
      toast.success('Attendance updated');
      setShowEditModal(false);
      fetchAttendance();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    }
  };

  const handleAddManual = async (e) => {
    e.preventDefault();
    try {
      const userInfo = JSON.parse(localStorage.getItem('userInfo'));
      await axios.post(`${API_BASE_URL}/api/attendance/manual`, formData, {
        headers: { Authorization: `Bearer ${userInfo.token}` }
      });
      toast.success('Attendance added manually');
      setShowAddModal(false);
      fetchAttendance();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add attendance');
    }
  };

  const handleSyncPayroll = async () => {
    if (!filters.employeeId) return;
    setSyncingPayroll(true);
    try {
      const userInfo = JSON.parse(localStorage.getItem('userInfo'));
      const employee = employees.find(e => e.employeeId === filters.employeeId);
      if (!employee) throw new Error('Employee not found');

      await axios.post(`${API_BASE_URL}/api/payroll/generate`, {
        employeeId: employee._id,
        month: selectedMonth,
        year: selectedYear
      }, {
        headers: { Authorization: `Bearer ${userInfo.token}` }
      });
      toast.success('Payroll synchronized with updated attendance');
    } catch {
      toast.error('Failed to sync payroll');
    } finally {
      setSyncingPayroll(false);
    }
  };

  const exportReport = async (format) => {
    try {
      const userInfo = JSON.parse(localStorage.getItem('userInfo'));
      const queryParams = { ...filters, format };
      if (queryParams.status.length > 0) {
        queryParams.status = queryParams.status.join(',');
      } else {
        delete queryParams.status;
      }

      const response = await axios.get(`${API_BASE_URL}/api/reports/attendance`, {
        params: queryParams,
        headers: { Authorization: `Bearer ${userInfo.token}` },
        responseType: 'blob',
      });
      
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `attendance_report.${format === 'pdf' ? 'pdf' : 'xlsx'}`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch {
      toast.error('Export failed');
    }
  };

  if (loading) return (
    <div className="flex h-64 items-center justify-center">
      <div className="spinner" />
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-black dark:text-white">Attendance Records</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">View and manage employee daily attendance</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
            <button
              onClick={() => setViewMode('list')}
              className={`rounded-md px-3 py-1.5 text-[13px] font-medium transition ${viewMode === 'list' ? 'bg-white text-black shadow-card dark:bg-black dark:text-white' : 'text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200'}`}
            >
              List
            </button>
            <button
              onClick={() => setViewMode('calendar')}
              className={`rounded-md px-3 py-1.5 text-[13px] font-medium transition ${viewMode === 'calendar' ? 'bg-white text-black shadow-card dark:bg-black dark:text-white' : 'text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200'}`}
            >
              Monthly
            </button>
          </div>
          <button
            onClick={() => handleOpenAddModal()}
            className="btn btn-md btn-primary"
          >
            <Plus size={16} /> Add record
          </button>
          <button
            onClick={() => exportReport('pdf')}
            className="btn btn-md btn-secondary"
          >
            <Download size={16} /> PDF
          </button>
        </div>
      </div>

      <div className="card space-y-5 p-4 sm:p-5">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className="label">Employee</label>
            <select
              className="input-select"
              value={filters.employeeId}
              onChange={(e) => setFilters({ ...filters, employeeId: e.target.value })}
            >
              <option value="">{viewMode === 'calendar' ? 'Select employee to view monthly' : 'All employees'}</option>
              {employees.map(emp => (
                <option key={emp._id} value={emp.employeeId}>
                  {emp.fullName} ({emp.employeeId})
                </option>
              ))}
            </select>
          </div>

          {viewMode === 'calendar' && (
            <>
              <div>
                <label className="label">Month</label>
                <select
                  className="input-select"
                  value={selectedMonth}
                  onChange={(e) => setSelectedMonth(Number(e.target.value))}
                >
                  {Array.from({ length: 12 }, (_, i) => (
                    <option key={i + 1} value={i + 1}>{new Date(0, i).toLocaleString('default', { month: 'long' })}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label">Year</label>
                <select
                  className="input-select"
                  value={selectedYear}
                  onChange={(e) => setSelectedYear(Number(e.target.value))}
                >
                  {[2024, 2025, 2026].map(y => <option key={y} value={y}>{y}</option>)}
                </select>
              </div>
            </>
          )}

          {viewMode === 'list' && (
            <>
              <div>
                <label className="label">Start date</label>
                <input type="date" className="input"
                  value={filters.startDate} onChange={(e) => setFilters({ ...filters, startDate: e.target.value })} />
              </div>
              <div>
                <label className="label">End date</label>
                <input type="date" className="input"
                  value={filters.endDate} onChange={(e) => setFilters({ ...filters, endDate: e.target.value })} />
              </div>
            </>
          )}
        </div>

        {viewMode === 'list' && (
          <div>
            <label className="label">Status</label>
            <div className="flex flex-wrap gap-2">
              {statusOptions.map(status => (
                <button
                  key={status}
                  onClick={() => toggleStatus(status)}
                  className={`badge transition ${filters.status.includes(status) ? 'badge-primary' : 'badge-neutral'}`}
                >
                  {status}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {viewMode === 'list' ? (
        <div className="space-y-6">
          {Object.entries(
            attendance
              .filter((item, index, self) => 
                // Deduplicate: strictly normalize date and check employeeId
                index === self.findIndex((t) => {
                  const tDate = new Date(t.date);
                  const iDate = new Date(item.date);
                  const tStr = `${tDate.getFullYear()}-${tDate.getMonth()}-${tDate.getDate()}`;
                  const iStr = `${iDate.getFullYear()}-${iDate.getMonth()}-${iDate.getDate()}`;
                  return t.employee?._id === item.employee?._id && tStr === iStr;
                })
              )
              .reduce((acc, record) => {
                const month = new Date(record.date).toLocaleString('default', { month: 'long', year: 'numeric' });
                if (!acc[month]) acc[month] = [];
                acc[month].push(record);
                return acc;
              }, {})
          ).map(([month, records]) => (
            <div key={month} className="card overflow-hidden">
              <div className="border-b border-slate-200 px-6 py-4 dark:border-slate-800">
                <h2 className="text-base font-semibold text-black dark:text-white">{month}</h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50/60 dark:border-slate-800 dark:bg-slate-800/40">
                      <th className="whitespace-nowrap px-5 py-3 text-left text-[11px] font-medium uppercase tracking-wider text-slate-400 dark:text-slate-500">Employee</th>
                      <th className="whitespace-nowrap px-5 py-3 text-left text-[11px] font-medium uppercase tracking-wider text-slate-400 dark:text-slate-500">Date</th>
                      <th className="whitespace-nowrap px-5 py-3 text-left text-[11px] font-medium uppercase tracking-wider text-slate-400 dark:text-slate-500">Check-in</th>
                      <th className="whitespace-nowrap px-5 py-3 text-left text-[11px] font-medium uppercase tracking-wider text-slate-400 dark:text-slate-500">Check-out</th>
                      <th className="whitespace-nowrap px-5 py-3 text-left text-[11px] font-medium uppercase tracking-wider text-slate-400 dark:text-slate-500">Status</th>
                      <th className="whitespace-nowrap px-5 py-3 text-left text-[11px] font-medium uppercase tracking-wider text-slate-400 dark:text-slate-500">Penalty</th>
                      <th className="whitespace-nowrap px-5 py-3 text-left text-[11px] font-medium uppercase tracking-wider text-slate-400 dark:text-slate-500">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {records.filter(r => r.employee).map((record) => (
                      <tr key={record._id} className="transition-colors hover:bg-slate-50/70 dark:hover:bg-slate-800/60">
                        <td className="px-5 py-3.5 text-sm text-slate-600 dark:text-slate-300">
                          <div className="font-medium text-black dark:text-white">{record.employee?.fullName}</div>
                          <div className="text-xs text-slate-400 dark:text-slate-500">{record.employee?.employeeId}</div>
                        </td>
                        <td className="px-5 py-3.5 text-sm text-slate-600 dark:text-slate-300">{new Date(record.date).toLocaleDateString()}</td>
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
                        <td className="px-5 py-3.5 text-sm text-slate-600 dark:text-slate-300">
                          {record.penaltyAmount > 0 ? (
                            <div className="space-y-0.5">
                              {record.latePenalty > 0 && (
                                <div className="text-xs font-medium text-red-600 dark:text-red-400">Late: ₹{record.latePenalty}</div>
                              )}
                              {record.halfDayPenalty > 0 && (
                                <div className="text-xs font-medium text-amber-600 dark:text-amber-400">Half-Day: ₹{record.halfDayPenalty}</div>
                              )}
                              <div className="text-sm font-medium text-red-600 dark:text-red-400">Total: ₹{record.penaltyAmount}</div>
                            </div>
                          ) : (
                            <span className="text-slate-400 dark:text-slate-500">--</span>
                          )}
                        </td>
                        <td className="px-5 py-3.5 text-sm text-slate-600 dark:text-slate-300">
                          <button
                            onClick={() => handleEdit(record)}
                            className="icon-btn-sm"
                            aria-label="Edit record"
                          >
                            <Edit2 size={16} />
                          </button>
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
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500">
                <CalendarX size={20} />
              </div>
              <div className="text-sm font-medium text-slate-700 dark:text-slate-200">No attendance records</div>
              <p className="max-w-sm text-sm text-slate-400 dark:text-slate-500">Try adjusting the filters.</p>
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-6">
          {!filters.employeeId ? (
            <div className="card flex flex-col items-center justify-center gap-3 px-6 py-16 text-center">
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500">
                <Users size={20} />
              </div>
              <div className="text-sm font-medium text-slate-700 dark:text-slate-200">Select an employee</div>
              <p className="max-w-sm text-sm text-slate-400 dark:text-slate-500">Choose an employee to view their monthly attendance details.</p>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-5">
                <div className="card p-5">
                  <div className="eyebrow">Present</div>
                  <div className="mt-2 text-2xl font-semibold tracking-tight text-emerald-600 dark:text-emerald-400">{attendance.filter(a => a.status === 'Present').length}</div>
                </div>
                <div className="card p-5">
                  <div className="eyebrow">Late</div>
                  <div className="mt-2 text-2xl font-semibold tracking-tight text-amber-600 dark:text-amber-400">{attendance.filter(a => a.status === 'Late').length}</div>
                </div>
                <div className="card p-5">
                  <div className="eyebrow">Half-Day</div>
                  <div className="mt-2 text-2xl font-semibold tracking-tight text-orange-600 dark:text-orange-400">{attendance.filter(a => a.status === 'Half-Day').length}</div>
                </div>
                <div className="card p-5">
                  <div className="eyebrow">Total Penalty</div>
                  <div className="mt-2 text-2xl font-semibold tracking-tight text-red-600 dark:text-red-400">₹{attendance.reduce((acc, a) => acc + (a.penaltyAmount || 0), 0)}</div>
                </div>
                <div className="col-span-2 flex items-center sm:col-span-1">
                  <button
                    onClick={handleSyncPayroll}
                    disabled={syncingPayroll}
                    className="btn btn-md btn-secondary w-full"
                  >
                    <RefreshCw size={15} className={syncingPayroll ? 'animate-spin' : ''} />
                    {syncingPayroll ? 'Syncing...' : 'Sync payroll'}
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7">
              {calendarDays.map((date) => {
                // Normalize date to YYYY-MM-DD for local timezone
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
                        ? 'border-slate-200 bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-black dark:hover:border-slate-600' 
                        : 'border-dashed border-slate-200 bg-slate-50/40 dark:border-slate-800 dark:bg-slate-800/40'
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="text-[11px] font-medium uppercase tracking-wider text-slate-400 dark:text-slate-500">{new Date(date).toLocaleDateString('en-US', { weekday: 'short' })}</div>
                        <div className="text-lg font-semibold text-black dark:text-white">{new Date(date).getDate()}</div>
                      </div>
                      {record && (
                        <button 
                          onClick={() => handleEdit(record)}
                          className="icon-btn-sm -mr-1.5 -mt-1"
                          aria-label="Edit record"
                        >
                          <Edit2 size={14} />
                        </button>
                      )}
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
                          <div>
                            <div className="text-xs font-medium text-red-600 dark:text-red-400">Total: ₹{record.penaltyAmount}</div>
                            {record.latePenalty > 0 && record.halfDayPenalty > 0 && (
                              <div className="text-[10px] text-slate-400 dark:text-slate-500">(Late + Half-Day)</div>
                            )}
                          </div>
                        )}
                      </div>
                    ) : (
                      <button 
                        onClick={() => handleOpenAddModal(date)}
                        className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-primary-600 hover:text-primary-700 dark:text-primary-300 dark:hover:text-primary-300"
                      >
                        <Plus size={14} /> Add record
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
            </>
          )}
        </div>
      )}

      {/* Edit Modal */}
      {showEditModal && (
        <div className="fixed inset-0 z-50 flex items-end justify-center p-4 sm:items-center">
          <div onClick={() => setShowEditModal(false)} className="absolute inset-0 bg-slate-900/40 backdrop-blur-[2px]" />
          <div className="relative z-10 w-full max-w-lg overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-pop dark:border-slate-800 dark:bg-black">
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4 dark:border-slate-800">
              <h2 className="text-base font-semibold text-black dark:text-white">Edit attendance</h2>
              <button onClick={() => setShowEditModal(false)} className="icon-btn-sm">
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleUpdate} className="max-h-[70vh] space-y-4 overflow-y-auto px-6 py-5 custom-scrollbar">
              <div>
                <label className="label">Status</label>
                <select 
                  className="input-select"
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                >
                  <option value="Present">Present</option>
                  <option value="Late">Late</option>
                  <option value="Half-Day">Half-Day</option>
                  <option value="Absent">Absent</option>
                  <option value="Leave">Leave</option>
                </select>
              </div>
              <div>
                <label className="label">Check-in time</label>
                <input 
                  type="time" 
                  className="input"
                  value={formData.checkInTime}
                  onChange={(e) => setFormData({ ...formData, checkInTime: e.target.value })}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label">Late penalty</label>
                  <input 
                    type="number" 
                    className="input"
                    value={formData.latePenalty}
                    onChange={(e) => setFormData({ ...formData, latePenalty: Number(e.target.value) })}
                  />
                </div>
                <div>
                  <label className="label">Half-day penalty</label>
                  <input 
                    type="number" 
                    className="input"
                    value={formData.halfDayPenalty}
                    onChange={(e) => setFormData({ ...formData, halfDayPenalty: Number(e.target.value) })}
                  />
                </div>
              </div>
              <div>
                <label className="label">Total penalty</label>
                <input 
                  type="number" 
                  className="input"
                  value={formData.penaltyAmount}
                  onChange={(e) => setFormData({ ...formData, penaltyAmount: Number(e.target.value) })}
                />
                <div className="help-text">Auto-calculated as late + half-day</div>
              </div>
              <div className="flex justify-end gap-2 border-t border-slate-200 bg-slate-50/60 px-6 py-4 -mx-6 -mb-5 mt-2 dark:border-slate-800 dark:bg-slate-800/40">
                <button className="btn btn-md btn-primary" type="submit">Update record</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-end justify-center p-4 sm:items-center">
          <div onClick={() => setShowAddModal(false)} className="absolute inset-0 bg-slate-900/40 backdrop-blur-[2px]" />
          <div className="relative z-10 w-full max-w-lg overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-pop dark:border-slate-800 dark:bg-black">
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4 dark:border-slate-800">
              <h2 className="text-base font-semibold text-black dark:text-white">Add attendance</h2>
              <button onClick={() => setShowAddModal(false)} className="icon-btn-sm">
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleAddManual} className="max-h-[70vh] space-y-4 overflow-y-auto px-6 py-5 custom-scrollbar">
              <div>
                <label className="label">Employee</label>
                <select 
                  className="input-select"
                  value={formData.employeeId}
                  onChange={(e) => setFormData({ ...formData, employeeId: e.target.value })}
                  required
                >
                  <option value="">Select employee</option>
                  {employees.map(emp => (
                    <option key={emp._id} value={emp._id}>{emp.fullName} ({emp.employeeId})</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label">Date</label>
                <input 
                  type="date" 
                  className="input"
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  required
                />
              </div>
              <div>
                <label className="label">Status</label>
                <select 
                  className="input-select"
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                >
                  <option value="Present">Present</option>
                  <option value="Late">Late</option>
                  <option value="Half-Day">Half-Day</option>
                  <option value="Absent">Absent</option>
                  <option value="Leave">Leave</option>
                </select>
              </div>
              <div>
                <label className="label">Check-in time</label>
                <input 
                  type="time" 
                  className="input"
                  value={formData.checkInTime}
                  onChange={(e) => setFormData({ ...formData, checkInTime: e.target.value })}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label">Late penalty</label>
                  <input 
                    type="number" 
                    className="input"
                    value={formData.latePenalty}
                    onChange={(e) => setFormData({ ...formData, latePenalty: Number(e.target.value) })}
                  />
                </div>
                <div>
                  <label className="label">Half-day penalty</label>
                  <input 
                    type="number" 
                    className="input"
                    value={formData.halfDayPenalty}
                    onChange={(e) => setFormData({ ...formData, halfDayPenalty: Number(e.target.value) })}
                  />
                </div>
              </div>
              <div>
                <label className="label">Total penalty</label>
                <input 
                  type="number" 
                  className="input"
                  value={formData.penaltyAmount}
                  onChange={(e) => setFormData({ ...formData, penaltyAmount: Number(e.target.value) })}
                />
                <div className="help-text">Auto-calculated as late + half-day</div>
              </div>
              <div className="flex justify-end gap-2 border-t border-slate-200 bg-slate-50/60 px-6 py-4 -mx-6 -mb-5 mt-2 dark:border-slate-800 dark:bg-slate-800/40">
                <button className="btn btn-md btn-primary" type="submit">Add record</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AttendanceManagement;
