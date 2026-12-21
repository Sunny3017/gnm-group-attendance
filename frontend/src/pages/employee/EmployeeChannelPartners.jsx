import { useCallback, useEffect, useState } from 'react';
import axios from 'axios';
import { Handshake, Phone, Building2, MapPin, Send, Inbox, CalendarClock, Pencil, X } from 'lucide-react';
import toast from 'react-hot-toast';
import API_BASE_URL from '../../utils/api.js';

const MAX_WORDS = 200;

const EMPTY_FORM = { cpName: '', cpMobile: '', address: '', firmName: '', interested: 'Interested', remarks: '' };

const countWords = (text) => (text ? text.trim().split(/\s+/).filter(Boolean).length : 0);

const formatDateTime = (value) =>
  new Date(value).toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

// Shared field set — used by both the "Add" form and the inline edit form
const CPFields = ({ form, onChange }) => {
  const wordCount = countWords(form.remarks);
  return (
    <div className="space-y-4">
      <div>
        <label className="label">CP Name <span className="text-red-500">*</span></label>
        <input
          name="cpName"
          value={form.cpName}
          onChange={onChange}
          placeholder="Enter channel partner name"
          className="input"
        />
      </div>

      <div>
        <label className="label">CP Mobile No. <span className="text-red-500">*</span></label>
        <input
          name="cpMobile"
          value={form.cpMobile}
          onChange={onChange}
          placeholder="10-digit mobile number"
          className="input"
        />
      </div>

      <div>
        <label className="label">Address</label>
        <input
          name="address"
          value={form.address}
          onChange={onChange}
          placeholder="Area / city"
          className="input"
        />
      </div>

      <div>
        <label className="label">Firm Name</label>
        <input
          name="firmName"
          value={form.firmName}
          onChange={onChange}
          placeholder="Firm / company name"
          className="input"
        />
      </div>

      <div>
        <label className="label">Interested? <span className="text-red-500">*</span></label>
        <select
          name="interested"
          value={form.interested}
          onChange={onChange}
          className="input-select"
        >
          <option value="Interested">Interested</option>
          <option value="Not Interested">Not Interested</option>
        </select>
      </div>

      <div>
        <label className="label">Remarks</label>
        <textarea
          name="remarks"
          value={form.remarks}
          onChange={onChange}
          rows={4}
          placeholder="Meeting notes (max 200 words)"
          className="input h-auto resize-none py-2"
        />
        <div className="mt-1 flex items-center justify-between">
          <span className="help-text">Describe what was discussed</span>
          <span className={`text-xs font-medium ${wordCount > MAX_WORDS ? 'text-red-500 dark:text-red-400' : 'text-slate-400 dark:text-slate-500'}`}>
            {wordCount}/{MAX_WORDS} words
          </span>
        </div>
      </div>
    </div>
  );
};

const authHeader = () => {
  const userInfo = JSON.parse(localStorage.getItem('userInfo'));
  return { Authorization: `Bearer ${userInfo.token}` };
};

const EmployeeChannelPartners = () => {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editForm, setEditForm] = useState(EMPTY_FORM);

  const fetchRecords = useCallback(async () => {
    try {
      const { data } = await axios.get(`${API_BASE_URL}/api/channel-partners/my`, {
        headers: authHeader(),
      });
      setRecords(data);
    } catch {
      toast.error('Failed to fetch your channel partners');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const load = async () => {
      await fetchRecords();
    };
    load();
  }, [fetchRecords]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === 'remarks' && countWords(value) > MAX_WORDS) return;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleEditChange = (e) => {
    const { name, value } = e.target;
    if (name === 'remarks' && countWords(value) > MAX_WORDS) return;
    setEditForm((prev) => ({ ...prev, [name]: value }));
  };

  const startEdit = (rec) => {
    setEditingId(rec._id);
    setEditForm({
      cpName: rec.cpName || '',
      cpMobile: rec.cpMobile || '',
      address: rec.address || '',
      firmName: rec.firmName || '',
      interested: rec.interested || 'Interested',
      remarks: rec.remarks || '',
    });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditForm(EMPTY_FORM);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.cpName.trim() || !form.cpMobile.trim()) {
      toast.error('CP name and mobile number are required');
      return;
    }
    if (countWords(form.remarks) > MAX_WORDS) {
      toast.error(`Remarks cannot exceed ${MAX_WORDS} words`);
      return;
    }

    setSubmitting(true);
    try {
      await axios.post(`${API_BASE_URL}/api/channel-partners`, form, { headers: authHeader() });
      toast.success('Channel partner added');
      setForm(EMPTY_FORM);
      fetchRecords();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add channel partner');
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    if (!editForm.cpName.trim() || !editForm.cpMobile.trim()) {
      toast.error('CP name and mobile number are required');
      return;
    }
    if (countWords(editForm.remarks) > MAX_WORDS) {
      toast.error(`Remarks cannot exceed ${MAX_WORDS} words`);
      return;
    }

    setUpdating(true);
    try {
      await axios.put(`${API_BASE_URL}/api/channel-partners/${editingId}`, editForm, { headers: authHeader() });
      toast.success('Channel partner updated');
      cancelEdit();
      fetchRecords();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update channel partner');
    } finally {
      setUpdating(false);
    }
  };

  if (loading) return (
    <div className="flex h-64 items-center justify-center">
      <div className="spinner" />
    </div>
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-black dark:text-white">Channel Partners</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Log the channel partners you meet each day. Only you and the admin can see these entries.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Add form */}
        <form onSubmit={handleSubmit} className="card h-fit p-5 lg:sticky lg:top-6">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary-50 dark:bg-primary-500/15 text-primary-600 dark:text-primary-300">
              <Handshake size={18} />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-black dark:text-white">Add channel partner</h2>
              <p className="text-xs text-slate-400 dark:text-slate-500">Fill the details after your meeting</p>
            </div>
          </div>

          <div className="mt-5">
            <CPFields form={form} onChange={handleChange} />
          </div>

          <button type="submit" disabled={submitting} className="btn btn-md btn-primary mt-5 w-full">
            <Send size={15} />
            {submitting ? 'Saving…' : 'Submit'}
          </button>
        </form>

        {/* My entries */}
        <div className="space-y-4 lg:col-span-2">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-black dark:text-white">
              My entries <span className="ml-1 text-slate-400 dark:text-slate-500">({records.length})</span>
            </h2>
          </div>

          {records.length === 0 ? (
            <div className="card flex flex-col items-center justify-center gap-3 px-6 py-16 text-center">
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500">
                <Inbox size={20} />
              </div>
              <div className="text-sm font-medium text-slate-700 dark:text-slate-200">No entries yet</div>
              <p className="max-w-sm text-sm text-slate-400 dark:text-slate-500">
                Add your first channel partner using the form to see it here.
              </p>
            </div>
          ) : (
            records.map((rec) => (
              <div key={rec._id} className="card p-5">
                {editingId === rec._id ? (
                  /* Inline edit — opens right inside this card */
                  <form onSubmit={handleUpdate}>
                    <div className="flex items-center gap-2">
                      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary-50 dark:bg-primary-500/15 text-primary-600 dark:text-primary-300">
                        <Pencil size={16} />
                      </div>
                      <div>
                        <h3 className="text-sm font-semibold text-black dark:text-white">Edit entry</h3>
                        <p className="text-xs text-slate-400 dark:text-slate-500">Update the details and save</p>
                      </div>
                    </div>

                    <div className="mt-5">
                      <CPFields form={editForm} onChange={handleEditChange} />
                    </div>

                    <div className="mt-5 flex items-center gap-2">
                      <button type="submit" disabled={updating} className="btn btn-md btn-primary">
                        <Send size={15} />
                        {updating ? 'Saving…' : 'Update'}
                      </button>
                      <button type="button" onClick={cancelEdit} disabled={updating} className="btn btn-md btn-secondary">
                        <X size={15} />
                        Cancel
                      </button>
                    </div>
                  </form>
                ) : (
                  <>
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                      <div className="flex items-start gap-3">
                        <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800 text-sm font-semibold text-slate-600 dark:text-slate-300">
                          {rec.cpName?.[0]?.toUpperCase() || 'C'}
                        </div>
                        <div>
                          <div className="text-sm font-medium text-black dark:text-white">{rec.cpName}</div>
                          {rec.firmName && (
                            <div className="mt-0.5 flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
                              <Building2 size={12} /> {rec.firmName}
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="flex items-start gap-2 self-start">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className={`badge ${rec.interested === 'Not Interested' ? 'badge-danger' : 'badge-success'}`}>
                            {rec.interested || 'Interested'}
                          </span>
                          <span className="badge badge-neutral">
                            <CalendarClock size={12} />
                            {formatDateTime(rec.createdAt)}
                          </span>
                        </div>
                        <button
                          onClick={() => startEdit(rec)}
                          className="icon-btn-sm flex-shrink-0"
                          title="Edit entry"
                        >
                          <Pencil size={14} />
                        </button>
                      </div>
                    </div>

                    <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm text-slate-600 dark:text-slate-300">
                      {rec.cpMobile && (
                        <span className="inline-flex items-center gap-1">
                          <Phone size={13} className="text-slate-400 dark:text-slate-500" /> {rec.cpMobile}
                        </span>
                      )}
                      {rec.address && (
                        <span className="inline-flex items-center gap-1">
                          <MapPin size={13} className="text-slate-400 dark:text-slate-500" /> {rec.address}
                        </span>
                      )}
                    </div>

                    {rec.remarks && (
                      <p className="mt-3 whitespace-pre-line rounded-lg bg-slate-50 dark:bg-slate-800/50 p-3 text-sm text-slate-600 dark:text-slate-300">
                        {rec.remarks}
                      </p>
                    )}
                  </>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default EmployeeChannelPartners;
