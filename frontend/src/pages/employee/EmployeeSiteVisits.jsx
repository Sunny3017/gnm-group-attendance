import { useCallback, useEffect, useState } from 'react';
import axios from 'axios';
import {
  MapPinned,
  Phone,
  Building2,
  Send,
  Inbox,
  CalendarClock,
  User,
  Wallet,
  Target,
  MessageSquare,
  Pencil,
  X,
} from 'lucide-react';
import toast from 'react-hot-toast';
import API_BASE_URL from '../../utils/api.js';

const VISIT_SOURCES = ['Direct', 'Channel Partner'];
const PURPOSES = ['Self Use', 'Investment', 'Rental'];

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

const emptyForm = {
  projectName: '',
  propertyDetails: '',
  visitSource: 'Direct',
  cpName: '',
  cpMobile: '',
  clientName: '',
  clientMobile: '',
  budget: '',
  purpose: '',
  clientFeedback: '',
};

// Shared field set — used by both the "Add" form and the inline edit form
const VisitFields = ({ form, onChange }) => {
  const isCp = form.visitSource === 'Channel Partner';
  return (
    <div className="space-y-4">
      <div>
        <label className="label">Project Name <span className="text-red-500">*</span></label>
        <input
          name="projectName"
          value={form.projectName}
          onChange={onChange}
          placeholder="Enter project name"
          className="input"
        />
      </div>

      <div>
        <label className="label">Property Details</label>
        <textarea
          name="propertyDetails"
          value={form.propertyDetails}
          onChange={onChange}
          rows={3}
          placeholder="Unit / size / configuration etc."
          className="input h-auto resize-none py-2"
        />
      </div>

      <div>
        <label className="label">Visit Source <span className="text-red-500">*</span></label>
        <select name="visitSource" value={form.visitSource} onChange={onChange} className="input-select">
          {VISIT_SOURCES.map((source) => (
            <option key={source} value={source}>{source}</option>
          ))}
        </select>
      </div>

      {isCp ? (
        <>
          <div>
            <label className="label">CP Name <span className="text-red-500">*</span></label>
            <input
              name="cpName"
              value={form.cpName}
              onChange={onChange}
              placeholder="Channel partner name"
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
        </>
      ) : (
        <>
          <div>
            <label className="label">Client Name <span className="text-red-500">*</span></label>
            <input
              name="clientName"
              value={form.clientName}
              onChange={onChange}
              placeholder="Client name"
              className="input"
            />
          </div>
          <div>
            <label className="label">Client Mobile No. <span className="text-red-500">*</span></label>
            <input
              name="clientMobile"
              value={form.clientMobile}
              onChange={onChange}
              placeholder="10-digit mobile number"
              className="input"
            />
          </div>
        </>
      )}

      <div>
        <label className="label">Budget</label>
        <input
          name="budget"
          value={form.budget}
          onChange={onChange}
          placeholder="e.g. 50 Lakhs"
          className="input"
        />
      </div>

      <div>
        <label className="label">Purpose</label>
        <select name="purpose" value={form.purpose} onChange={onChange} className="input-select">
          <option value="">Select purpose</option>
          {PURPOSES.map((purpose) => (
            <option key={purpose} value={purpose}>{purpose}</option>
          ))}
        </select>
      </div>

      <div>
        <label className="label">Client Feedback</label>
        <textarea
          name="clientFeedback"
          value={form.clientFeedback}
          onChange={onChange}
          rows={3}
          placeholder="What did the client say about the site?"
          className="input h-auto resize-none py-2"
        />
      </div>
    </div>
  );
};

const EmployeeSiteVisits = () => {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [editForm, setEditForm] = useState(emptyForm);

  const fetchRecords = useCallback(async () => {
    try {
      const { data } = await axios.get(`${API_BASE_URL}/api/site-visits/my`, {
        headers: authHeader(),
      });
      setRecords(data);
    } catch {
      toast.error('Failed to fetch your site visits');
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
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleEditChange = (e) => {
    const { name, value } = e.target;
    setEditForm((prev) => ({ ...prev, [name]: value }));
  };

  const validate = (data, isCp) => {
    if (!data.projectName.trim()) return 'Project name is required';
    if (isCp && (!data.cpName.trim() || !data.cpMobile.trim())) return 'Channel partner name and mobile number are required';
    if (!isCp && (!data.clientName.trim() || !data.clientMobile.trim())) return 'Client name and mobile number are required';
    return null;
  };

  const startEdit = (rec) => {
    setEditingId(rec._id);
    setEditForm({
      projectName: rec.projectName || '',
      propertyDetails: rec.propertyDetails || '',
      visitSource: rec.visitSource || 'Direct',
      cpName: rec.cpName || '',
      cpMobile: rec.cpMobile || '',
      clientName: rec.clientName || '',
      clientMobile: rec.clientMobile || '',
      budget: rec.budget || '',
      purpose: rec.purpose || '',
      clientFeedback: rec.clientFeedback || '',
    });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditForm(emptyForm);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const error = validate(form, form.visitSource === 'Channel Partner');
    if (error) {
      toast.error(error);
      return;
    }

    setSubmitting(true);
    try {
      await axios.post(`${API_BASE_URL}/api/site-visits`, form, { headers: authHeader() });
      toast.success('Site visit added');
      setForm(emptyForm);
      fetchRecords();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add site visit');
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    const error = validate(editForm, editForm.visitSource === 'Channel Partner');
    if (error) {
      toast.error(error);
      return;
    }

    setUpdating(true);
    try {
      await axios.put(`${API_BASE_URL}/api/site-visits/${editingId}`, editForm, { headers: authHeader() });
      toast.success('Site visit updated');
      cancelEdit();
      fetchRecords();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update site visit');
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
        <h1 className="text-xl font-semibold tracking-tight text-black dark:text-white">Site Visits</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Log every site visit with its source and client details. Only you and the admin can see these entries.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Add form */}
        <form onSubmit={handleSubmit} className="card h-fit p-5 lg:sticky lg:top-6">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary-50 dark:bg-primary-500/15 text-primary-600 dark:text-primary-300">
              <MapPinned size={18} />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-black dark:text-white">Add site visit</h2>
              <p className="text-xs text-slate-400 dark:text-slate-500">Fill the details after the visit</p>
            </div>
          </div>

          <div className="mt-5">
            <VisitFields form={form} onChange={handleChange} />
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
                Add your first site visit using the form to see it here.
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
                      <VisitFields form={editForm} onChange={handleEditChange} />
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
                          {rec.projectName?.[0]?.toUpperCase() || 'S'}
                        </div>
                        <div>
                          <div className="text-sm font-medium text-black dark:text-white">{rec.projectName}</div>
                          {rec.propertyDetails && (
                            <div className="mt-0.5 flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
                              <Building2 size={12} /> {rec.propertyDetails}
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="flex items-start gap-2 self-start">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className={`badge ${rec.visitSource === 'Channel Partner' ? 'badge-primary' : 'badge-info'}`}>
                            {rec.visitSource}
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

                    <div className="mt-3 grid gap-x-5 gap-y-1 text-sm text-slate-600 dark:text-slate-300 sm:grid-cols-2">
                      {rec.visitSource === 'Channel Partner' ? (
                        <>
                          {rec.cpName && (
                            <span className="inline-flex items-center gap-1">
                              <User size={13} className="text-slate-400 dark:text-slate-500" /> {rec.cpName}
                            </span>
                          )}
                          {rec.cpMobile && (
                            <span className="inline-flex items-center gap-1">
                              <Phone size={13} className="text-slate-400 dark:text-slate-500" /> {rec.cpMobile}
                            </span>
                          )}
                        </>
                      ) : (
                        <>
                          {rec.clientName && (
                            <span className="inline-flex items-center gap-1">
                              <User size={13} className="text-slate-400 dark:text-slate-500" /> {rec.clientName}
                            </span>
                          )}
                          {rec.clientMobile && (
                            <span className="inline-flex items-center gap-1">
                              <Phone size={13} className="text-slate-400 dark:text-slate-500" /> {rec.clientMobile}
                            </span>
                          )}
                        </>
                      )}
                      {rec.budget && (
                        <span className="inline-flex items-center gap-1">
                          <Wallet size={13} className="text-slate-400 dark:text-slate-500" /> {rec.budget}
                        </span>
                      )}
                      {rec.purpose && (
                        <span className="inline-flex items-center gap-1">
                          <Target size={13} className="text-slate-400 dark:text-slate-500" /> {rec.purpose}
                        </span>
                      )}
                    </div>

                    {rec.clientFeedback && (
                      <p className="mt-3 whitespace-pre-line rounded-lg bg-slate-50 dark:bg-slate-800/50 p-3 text-sm text-slate-600 dark:text-slate-300">
                        <span className="mb-1 flex items-center gap-1 text-xs font-medium text-slate-400 dark:text-slate-500">
                          <MessageSquare size={12} /> Client feedback
                        </span>
                        {rec.clientFeedback}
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

export default EmployeeSiteVisits;
