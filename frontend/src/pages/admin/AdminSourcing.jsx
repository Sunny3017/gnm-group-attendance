import { useCallback, useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import { PackageSearch, Inbox, Filter, Download, Send, Sparkles, X, Trash2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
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

const formatDate = (value) =>
  value
    ? new Date(value).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
    : '—';

const authHeader = () => {
  const userInfo = JSON.parse(localStorage.getItem('userInfo'));
  return { Authorization: `Bearer ${userInfo.token}` };
};

const AdminSourcing = () => {
  const [records, setRecords] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');
  const [exporting, setExporting] = useState(false);
  const [offerTarget, setOfferTarget] = useState(null);
  const [offerForm, setOfferForm] = useState({ offerPrice: '' });
  const [sendingOffer, setSendingOffer] = useState(false);

  const fetchRecords = useCallback(async (employeeId = '') => {
    try {
      const { data } = await axios.get(`${API_BASE_URL}/api/sourcing`, {
        params: employeeId ? { employeeId } : {},
        headers: authHeader(),
      });
      setRecords(data);
    } catch {
      toast.error('Failed to fetch sourcing entries');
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
      const response = await axios.get(`${API_BASE_URL}/api/sourcing/export`, {
        params: filter ? { employeeId: filter } : {},
        headers: authHeader(),
        responseType: 'blob',
      });

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', filter ? `sourcing_${filter}.xlsx` : 'sourcing_all.xlsx');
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

  // Open the offer modal — prefilled if an offer was already shared
  const openOffer = (rec) => {
    setOfferTarget(rec);
    setOfferForm({ offerPrice: rec.offerPrice || '' });
  };

  const closeOffer = () => {
    setOfferTarget(null);
    setOfferForm({ offerPrice: '' });
  };

  const handleSendOffer = async (e) => {
    e.preventDefault();

    if (!offerForm.offerPrice.trim()) {
      toast.error('Offer price likhna zaroori hai');
      return;
    }

    setSendingOffer(true);
    try {
      await axios.put(
        `${API_BASE_URL}/api/sourcing/${offerTarget._id}/offer`,
        offerForm,
        { headers: authHeader() },
      );
      toast.success('Offer employee ko bhej diya');
      closeOffer();
      fetchRecords(filter);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send offer');
    } finally {
      setSendingOffer(false);
    }
  };

  // Delete an entry (admin only)
  const handleDelete = async (id) => {
    if (!window.confirm('Delete this entry? This cannot be undone.')) return;
    try {
      await axios.delete(`${API_BASE_URL}/api/sourcing/${id}`, { headers: authHeader() });
      toast.success('Entry deleted');
      fetchRecords(filter);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete entry');
    }
  };

  // How many sourcing entries each employee has logged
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
          <h1 className="text-xl font-semibold tracking-tight text-black dark:text-white">Sourcing</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            See every property sourced by your team, with unit details and loan requirement.
          </p>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <div className="relative w-full sm:w-56">
            <Filter size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500" />
            <select value={filter} onChange={handleFilter} className="input-select w-full pl-9">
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
            className="btn btn-md btn-secondary w-full justify-center whitespace-nowrap sm:w-auto"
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
              <PackageSearch size={12} /> {item.name}: {item.count}
            </span>
          ))}
        </div>
      )}

      {records.length === 0 ? (
        <div className="card flex flex-col items-center justify-center gap-3 px-6 py-16 text-center">
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500">
            <Inbox size={20} />
          </div>
          <div className="text-sm font-medium text-slate-700 dark:text-slate-200">No sourcing entries</div>
          <p className="max-w-sm text-sm text-slate-400 dark:text-slate-500">
            Entries submitted by employees will appear here with their submission time.
          </p>
        </div>
      ) : (
        <div className="card hidden overflow-hidden md:block">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1350px] text-left text-sm">
              <thead className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">
                <tr>
                  <th className="px-4 py-3 font-medium">Submitted</th>
                  <th className="px-4 py-3 font-medium">Employee</th>
                  <th className="px-4 py-3 font-medium">Project</th>
                  <th className="px-4 py-3 font-medium">Date</th>
                  <th className="px-4 py-3 font-medium">Asking Price</th>
                  <th className="px-4 py-3 font-medium">Size</th>
                  <th className="px-4 py-3 font-medium">Unit / Floor</th>
                  <th className="px-4 py-3 font-medium">Channel Partner</th>
                  <th className="px-4 py-3 font-medium">Loan on Property</th>
                  <th className="px-4 py-3 font-medium">Bank</th>
                  <th className="px-4 py-3 font-medium">Video / Pic</th>
                  <th className="px-4 py-3 font-medium">Deal Type</th>
                  <th className="px-4 py-3 font-medium">GNM Offer Price</th>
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
                    <td className="whitespace-nowrap px-4 py-3 text-slate-600 dark:text-slate-300">{formatDate(rec.date)}</td>
                    <td className="whitespace-nowrap px-4 py-3 text-slate-600 dark:text-slate-300">{rec.askingPrice || '—'}</td>
                    <td className="whitespace-nowrap px-4 py-3 text-slate-600 dark:text-slate-300">{rec.size || '—'}</td>
                    <td className="whitespace-nowrap px-4 py-3 text-slate-600 dark:text-slate-300">
                      {rec.unitNo || rec.floor ? (
                        <>
                          <div className="font-medium text-slate-800 dark:text-white">{rec.unitNo || '—'}</div>
                          <div className="text-xs text-slate-400 dark:text-slate-500">{rec.floor ? `Floor ${rec.floor}` : '—'}</div>
                        </>
                      ) : (
                        '—'
                      )}
                    </td>
                    <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                      {rec.cpName || rec.cpMobile ? (
                        <>
                          <div className="font-medium text-slate-800 dark:text-white">{rec.cpName || '—'}</div>
                          <div className="text-xs text-slate-400 dark:text-slate-500">{rec.cpMobile}</div>
                        </>
                      ) : (
                        '—'
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`badge ${rec.loan === 'Yes' ? 'badge-primary' : 'badge-neutral'}`}>
                        {rec.loan || 'No'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                      {rec.loan === 'Yes' ? rec.bankName || '—' : '—'}
                    </td>
                    <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                      {rec.hasVideo || 'No'}
                    </td>
                    <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                      {rec.dealType === 'Write'
                        ? rec.dealTypeNote || '—'
                        : rec.dealType || '—'}
                    </td>
                    <td className="px-4 py-3">
                      {rec.offerPrice ? (
                        <div className="max-w-[220px]">
                          <div className="inline-flex items-center gap-1 text-xs font-medium uppercase tracking-wide text-primary-600 dark:text-primary-300">
                            <Sparkles size={12} /> GNM Offer
                          </div>
                          <div className="mt-1 text-sm font-semibold text-primary-700 dark:text-primary-300">{rec.offerPrice}</div>
                          <button
                            onClick={() => openOffer(rec)}
                            className="mt-1.5 text-xs font-medium text-primary-600 dark:text-primary-300 hover:underline"
                          >
                            Update offer
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => openOffer(rec)}
                          className="btn btn-sm btn-secondary whitespace-nowrap"
                        >
                          <Send size={13} /> Send offer
                        </button>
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

      {/* Mobile card list — the wide table is hidden below md */}
      {records.length > 0 && (
        <div className="space-y-3 md:hidden">
          {records.map((rec) => (
            <div key={rec._id} className="card p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="truncate text-sm font-medium text-black dark:text-white">{rec.projectName}</div>
                  <div className="mt-0.5 truncate text-xs text-slate-400 dark:text-slate-500">
                    {rec.employee?.fullName || 'Unknown'}
                    {rec.employee?.employeeId ? ` · ${rec.employee.employeeId}` : ''}
                  </div>
                </div>
                <div className="flex flex-shrink-0 items-center gap-1">
                  <span className={`badge ${rec.loan === 'Yes' ? 'badge-primary' : 'badge-neutral'}`}>
                    Loan: {rec.loan || 'No'}
                  </span>
                  <button
                    onClick={() => handleDelete(rec._id)}
                    className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-500/10 dark:hover:text-red-400"
                    title="Delete entry"
                    aria-label="Delete entry"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>

              <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2.5">
                {[
                  { label: 'Date', value: formatDate(rec.date) },
                  { label: 'Asking Price', value: rec.askingPrice || '—' },
                  { label: 'Size', value: rec.size || '—' },
                  { label: 'Unit / Floor', value: [rec.unitNo, rec.floor && `Floor ${rec.floor}`].filter(Boolean).join(' · ') || '—' },
                  { label: 'Channel Partner', value: rec.cpName || '—' },
                  { label: 'CP Number', value: rec.cpMobile || '—' },
                  { label: 'Deal Type', value: rec.dealType === 'Write' ? rec.dealTypeNote || '—' : rec.dealType || '—' },
                  ...(rec.loan === 'Yes' ? [{ label: 'Bank', value: rec.bankName || '—' }] : []),
                  { label: 'Video / Pic', value: rec.hasVideo || 'No' },
                ].map((field) => (
                  <div key={field.label} className="min-w-0">
                    <div className="text-xs text-slate-400 dark:text-slate-500">{field.label}</div>
                    <div className="truncate text-sm text-slate-700 dark:text-slate-200">{field.value}</div>
                  </div>
                ))}
              </div>

              <div className="mt-4 border-t border-slate-100 dark:border-slate-800 pt-3">
                {rec.offerPrice ? (
                  <div>
                    <div className="inline-flex items-center gap-1 text-xs font-medium uppercase tracking-wide text-primary-600 dark:text-primary-300">
                      <Sparkles size={12} /> GNM Offer
                    </div>
                    <div className="text-sm font-semibold text-primary-700 dark:text-primary-300">{rec.offerPrice}</div>
                    <button
                      onClick={() => openOffer(rec)}
                      className="btn btn-sm btn-secondary mt-2 w-full justify-center"
                    >
                      <Send size={13} /> Update offer
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => openOffer(rec)}
                    className="btn btn-sm btn-secondary w-full justify-center"
                  >
                    <Send size={13} /> Send offer
                  </button>
                )}
              </div>

              <div className="mt-3 text-xs text-slate-400 dark:text-slate-500">Submitted {formatDateTime(rec.createdAt)}</div>
            </div>
          ))}
        </div>
      )}

      {/* Offer modal */}
      <AnimatePresence>
        {offerTarget && (
          <div className="fixed inset-0 z-50 flex items-end justify-center p-4 sm:items-center">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={closeOffer}
              className="absolute inset-0 bg-slate-900/40 backdrop-blur-[2px]"
            />

            <motion.div
              initial={{ opacity: 0, y: 8, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.98 }}
              className="relative z-10 w-full max-w-md overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-black shadow-pop"
            >
              <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 px-6 py-4">
                <div>
                  <h2 className="text-base font-semibold text-black dark:text-white">Send GNM Offer</h2>
                  <p className="text-xs text-slate-400 dark:text-slate-500">{offerTarget.projectName}</p>
                </div>
                <button className="icon-btn-sm" onClick={closeOffer} aria-label="Close">
                  <X size={18} />
                </button>
              </div>

              <form onSubmit={handleSendOffer} className="space-y-5 px-6 py-6">
                <div className="space-y-1.5">
                  <label className="label">GNM Offer Price <span className="text-red-500">*</span></label>
                  <input
                    value={offerForm.offerPrice}
                    onChange={(e) => setOfferForm({ offerPrice: e.target.value })}
                    placeholder="e.g. 48 Lakhs"
                    className="input"
                  />
                  <p className="text-xs text-slate-400 dark:text-slate-500">
                    Ye offer price employee ko uski sourcing entry par dikh jayegi.
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button type="submit" disabled={sendingOffer} className="btn btn-md btn-primary">
                    <Send size={15} /> {sendingOffer ? 'Sending…' : 'Send Offer'}
                  </button>
                  <button type="button" onClick={closeOffer} disabled={sendingOffer} className="btn btn-md btn-secondary">
                    Cancel
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default AdminSourcing;
