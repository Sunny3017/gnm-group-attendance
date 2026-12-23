import { useCallback, useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import { Handshake, Inbox, Filter, Download, Trash2 } from 'lucide-react';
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

const AdminChannelPartners = () => {
  const [records, setRecords] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');
  const [exporting, setExporting] = useState(false);

  const fetchRecords = useCallback(async (employeeId = '') => {
    try {
      const { data } = await axios.get(`${API_BASE_URL}/api/channel-partners`, {
        params: employeeId ? { employeeId } : {},
        headers: authHeader(),
      });
      setRecords(data);
    } catch {
      toast.error('Failed to fetch channel partners');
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

  // Export to Excel — respects the current employee filter
  const exportExcel = async () => {
    setExporting(true);
    try {
      const response = await axios.get(`${API_BASE_URL}/api/channel-partners/export`, {
        params: filter ? { employeeId: filter } : {},
        headers: authHeader(),
        responseType: 'blob',
      });

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', filter ? `channel_partners_${filter}.xlsx` : 'channel_partners_all.xlsx');
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      toast.success('Exported successfully');
    } catch {
      toast.error('Failed to export');
    } finally {
      setExporting(false);
    }
  };

  // Delete an entry (admin only)
  const handleDelete = async (id) => {
    if (!window.confirm('Delete this entry? This cannot be undone.')) return;
    try {
      await axios.delete(`${API_BASE_URL}/api/channel-partners/${id}`, { headers: authHeader() });
      toast.success('Entry deleted');
      fetchRecords(filter);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete entry');
    }
  };

  // How many channel partners each employee has added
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
          <h1 className="text-xl font-semibold tracking-tight text-black dark:text-white">Channel Partners</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            See which channel partners each employee is meeting, and when they logged it.
          </p>
        </div>

        <div className="flex items-center gap-2">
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

          <button
            onClick={exportExcel}
            disabled={exporting}
            className="btn btn-md btn-secondary whitespace-nowrap"
          >
            <Download size={15} />
            {exporting ? 'Exporting…' : 'Export'}
          </button>
        </div>
      </div>

      {summary.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {summary.map((item) => (
            <span key={item.name} className="badge badge-primary">
              <Handshake size={12} /> {item.name}: {item.count}
            </span>
          ))}
        </div>
      )}

      {records.length === 0 ? (
        <div className="card flex flex-col items-center justify-center gap-3 px-6 py-16 text-center">
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500">
            <Inbox size={20} />
          </div>
          <div className="text-sm font-medium text-slate-700 dark:text-slate-200">No channel partner entries</div>
          <p className="max-w-sm text-sm text-slate-400 dark:text-slate-500">
            Entries submitted by employees will appear here with their submission time.
          </p>
        </div>
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left text-sm">
              <thead className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">
                <tr>
                  <th className="px-4 py-3 font-medium">Submitted</th>
                  <th className="px-4 py-3 font-medium">Employee</th>
                  <th className="px-4 py-3 font-medium">CP Name</th>
                  <th className="px-4 py-3 font-medium">Firm</th>
                  <th className="px-4 py-3 font-medium">Interest</th>
                  <th className="px-4 py-3 font-medium">Mobile</th>
                  <th className="px-4 py-3 font-medium">Address</th>
                  <th className="px-4 py-3 font-medium">Remarks</th>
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
                    <td className="px-4 py-3 font-medium text-slate-800 dark:text-white">{rec.cpName}</td>
                    <td className="px-4 py-3 text-slate-600 dark:text-slate-300">{rec.firmName || '—'}</td>
                    <td className="px-4 py-3">
                      <span className={`badge ${rec.interested === 'Not Interested' ? 'badge-danger' : 'badge-success'}`}>
                        {rec.interested || 'Interested'}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-slate-600 dark:text-slate-300">{rec.cpMobile || '—'}</td>
                    <td className="px-4 py-3 text-slate-600 dark:text-slate-300">{rec.address || '—'}</td>
                    <td className="max-w-xs px-4 py-3 text-slate-600 dark:text-slate-300">
                      {rec.remarks ? (
                        <span className="line-clamp-3" title={rec.remarks}>{rec.remarks}</span>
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

export default AdminChannelPartners;
