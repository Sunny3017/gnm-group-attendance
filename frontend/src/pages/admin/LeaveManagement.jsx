import { useCallback, useEffect, useState } from 'react';
import axios from 'axios';
import { Check, X, Clock, Inbox } from 'lucide-react';
import toast from 'react-hot-toast';
import API_BASE_URL from '../../utils/api.js';

const LeaveManagement = () => {
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchLeaves = useCallback(async () => {
    try {
      const userInfo = JSON.parse(localStorage.getItem('userInfo'));
      const { data } = await axios.get(`${API_BASE_URL}/api/leaves`, {
        headers: { Authorization: `Bearer ${userInfo.token}` }
      });
      setLeaves(data);
    } catch {
      toast.error('Failed to fetch leaves');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const load = async () => {
      await fetchLeaves();
    };
    load();
  }, [fetchLeaves]);

  const updateStatus = async (id, status) => {
    try {
      const userInfo = JSON.parse(localStorage.getItem('userInfo'));
      await axios.put(`${API_BASE_URL}/api/leaves/${id}`, { status }, {
        headers: { Authorization: `Bearer ${userInfo.token}` }
      });
      toast.success(`Leave ${status}`);
      fetchLeaves();
    } catch {
      toast.error('Failed to update status');
    }
  };

  if (loading) return (
    <div className="flex h-64 items-center justify-center">
      <div className="spinner" />
    </div>
  );

  const statusBadge = (status) => {
    if (status === 'Pending') return 'badge badge-warning';
    if (status === 'Approved') return 'badge badge-success';
    return 'badge badge-danger';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-black dark:text-white">Leave Requests</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Review and manage employee leave applications.</p>
        </div>
      </div>

      {leaves.length === 0 ? (
        <div className="card flex flex-col items-center justify-center gap-3 px-6 py-16 text-center">
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500">
            <Inbox size={20} />
          </div>
          <div className="text-sm font-medium text-slate-700 dark:text-slate-200">No leave requests</div>
          <p className="max-w-sm text-sm text-slate-400 dark:text-slate-500">
            You're all caught up. New leave applications will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {leaves.map((leave) => (
            <div key={leave._id} className="card p-5">
              <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div className="flex items-start gap-4">
                  <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full bg-slate-100 text-sm font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                    {leave.employee?.fullName?.[0] || 'E'}
                  </div>
                  <div>
                    <div className="text-sm font-medium text-black dark:text-white">{leave.employee?.fullName}</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      {leave.employee?.department} • {leave.employee?.employeeId}
                    </div>
                    <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-600 dark:text-slate-300">
                      <span>
                        {new Date(leave.startDate).toLocaleDateString()} – {new Date(leave.endDate).toLocaleDateString()}
                      </span>
                      <span className={`font-medium ${leave.type === 'Extra' ? 'text-orange-600 dark:text-orange-400' : 'text-primary-600 dark:text-primary-300'}`}>
                        {leave.type} Leave
                      </span>
                    </div>
                    {leave.reason && (
                      <p className="mt-2 rounded-lg bg-slate-50 p-3 text-sm text-slate-600 dark:bg-slate-800/50 dark:text-slate-300">"{leave.reason}"</p>
                    )}
                  </div>
                </div>

                <div className="flex flex-col items-end gap-3">
                  <span className={statusBadge(leave.status)}>
                    {leave.status === 'Pending' && <Clock size={14} />}
                    {leave.status}
                  </span>

                  {leave.status === 'Pending' && (
                    <div className="flex gap-2">
                      <button
                        onClick={() => updateStatus(leave._id, 'Approved')}
                        className="btn btn-sm btn-success"
                      >
                        <Check size={16} /> Approve
                      </button>
                      <button
                        onClick={() => updateStatus(leave._id, 'Rejected')}
                        className="btn btn-sm btn-secondary"
                      >
                        <X size={16} /> Reject
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default LeaveManagement;
