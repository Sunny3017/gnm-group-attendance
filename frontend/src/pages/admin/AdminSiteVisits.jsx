import { useCallback, useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import { MapPinned, Inbox, Filter, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import API_BASE_URL from '../../utils/api.js';

const formatDateTime = (value) =>
  new Date(value).toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

const authHeader = () => {
  const userInfo = JSON.parse(localStorage.getItem('userInfo'));
  return { Authorization: `Bearer ${userInfo.token}` };
};

const AdminSiteVisits = () => {
  const [records, setRecords] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');

  const fetchRecords = useCallback(async (employeeId = '') => {
    try {
      const { data } = await axios.get(`${API_BASE_URL}/api/site-visits`, {
        params: employeeId ? { employeeId } : {},
        headers: authHeader(),
      });
      setRecords(data);
    } catch {
      toast.error('Failed to fetch site visits');
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchEmployees = useCallback(async () => {
    try {
      const { data } = await axios.get(`${API_BASE_URL}/api/employees`, { headers: authHeader() });
      setEmployees(data);
    } catch {
      // Non-critical — the filter simply stays empty
    }
  }, []);

  useEffect(() => {
    const init = async () => {
      await fetchEmployees();
      await fetchRecords();
    };
    init();
  }, [fetchEmployees, fetchRecords]);

  const handleFilter = (e) => {
    const value = e.target.value;
    setFilter(value);
    setLoading(true);
    fetchRecords(value);
  };

  // Delete an entry (admin only)
  const handleDelete = async (id) => {
    if (!window.confirm('Delete this entry? This cannot be undone.')) return;
    try {
      await axios.delete(`${API_BASE_URL}/api/site-visits/${id}`, { headers: authHeader() });
      toast.success('Entry deleted');
      fetchRecords(filter);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete entry');
    }
  };

  // How many site visits each employee has logged
  const summary = useMemo(() => {
    const map = new Map();
    records.forEach((rec) => {
      const key = rec.employee?._id || 'unknown';
      const item = map.get(key) || { name: rec.employee?.fullName || 'Unknown', count: 0 };
      item.count += 1;
      map.set(key, item);
    });
    return Array.from(map.values()).sort((a, b) => b.count - a.count);
  }, [records]);

  if (loading) return (
    <div className="flex h-64 items-center justify-center">
      <div className="spinner" />
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-black dark:text-white">Site Visits</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            See every site visit logged by your team, with source and client details.
          </p>
        </div>

        <div className="relative">
          <Filter size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500" />
          <select value={filter} onChange={handleFilter} className="input-select w-full pl-9 sm:w-56">
            <option value="">All employees</option>
            {employees.map((emp) => (
              <option key={emp._id} value={emp.employeeId}>
                {emp.fullName}
              </option>
            ))}
          </select>
        </div>
      </div>

      {summary.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {summary.map((item) => (
            <span key={item.name} className="badge badge-primary">
              <MapPinned size={12} /> {item.name}: {item.count}
            </span>
          ))}
        </div>
      )}

      {records.length === 0 ? (
        <div className="card flex flex-col items-center justify-center gap-3 px-6 py-16 text-center">
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500">
            <Inbox size={20} />
          </div>
          <div className="text-sm font-medium text-slate-700 dark:text-slate-200">No site visits</div>
          <p className="max-w-sm text-sm text-slate-400 dark:text-slate-500">
            Visits logged by employees will appear here with their submission time.
          </p>
        </div>
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1000px] text-left text-sm">
              <thead className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">
                <tr>
                  <th className="px-4 py-3 font-medium">Submitted</th>
                  <th className="px-4 py-3 font-medium">Employee</th>
                  <th className="px-4 py-3 font-medium">Project</th>
                  <th className="px-4 py-3 font-medium">Property Details</th>
                  <th className="px-4 py-3 font-medium">Source</th>
                  <th className="px-4 py-3 font-medium">CP / Client</th>
                  <th className="px-4 py-3 font-medium">Budget</th>
                  <th className="px-4 py-3 font-medium">Purpose</th>
                  <th className="px-4 py-3 font-medium">Feedback</th>
                  <th className="px-4 py-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {records.map((rec) => (
                  <tr key={rec._id} className="align-top hover:bg-slate-50/60 dark:hover:bg-slate-800/60">
                    <td className="whitespace-nowrap px-4 py-3 text-slate-500 dark:text-slate-400">{formatDateTime(rec.createdAt)}</td>
                    <td className="whitespace-nowrap px-4 py-3">
                      <div className="font-medium text-black dark:text-white">{rec.employee?.fullName || 'Unknown'}</div>
                      <div className="text-xs text-slate-400 dark:text-slate-500">{rec.employee?.employeeId}</div>
                    </td>
                    <td className="px-4 py-3 font-medium text-slate-800 dark:text-white">{rec.projectName}</td>
                    <td className="max-w-[200px] px-4 py-3 text-slate-600 dark:text-slate-300">
                      {rec.propertyDetails ? (
                        <span className="line-clamp-3" title={rec.propertyDetails}>{rec.propertyDetails}</span>
                      ) : (
                        '—'
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`badge ${rec.visitSource === 'Channel Partner' ? 'badge-primary' : 'badge-info'}`}>
                        {rec.visitSource}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                      {rec.visitSource === 'Channel Partner' ? (
                        <>
                          <div className="font-medium text-slate-800 dark:text-white">{rec.cpName || '—'}</div>
                          <div className="text-xs text-slate-400 dark:text-slate-500">{rec.cpMobile}</div>
                        </>
                      ) : (
                        <>
                          <div className="font-medium text-slate-800 dark:text-white">{rec.clientName || '—'}</div>
                          <div className="text-xs text-slate-400 dark:text-slate-500">{rec.clientMobile}</div>
                        </>
                      )}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-slate-600 dark:text-slate-300">{rec.budget || '—'}</td>
                    <td className="whitespace-nowrap px-4 py-3 text-slate-600 dark:text-slate-300">{rec.purpose || '—'}</td>
                    <td className="max-w-xs px-4 py-3 text-slate-600 dark:text-slate-300">
                      {rec.clientFeedback ? (
                        <span className="line-clamp-3" title={rec.clientFeedback}>{rec.clientFeedback}</span>
                      ) : (
                        '—'
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <button
                        onClick={() => handleDelete(rec._id)}
                        className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-500/10 dark:hover:text-red-400"
                        title="Delete entry"
                        aria-label="Delete entry"
                      >
                        <Trash2 size={15} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminSiteVisits;
