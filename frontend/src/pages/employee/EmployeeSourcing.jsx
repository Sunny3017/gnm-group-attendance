import { useEffect, useState } from 'react';
import axios from 'axios';
import {
  PackageSearch,
  Phone,
  User,
  Send,
  Inbox,
  CalendarClock,
  CalendarDays,
  IndianRupee,
  Ruler,
  Hash,
  Layers,
  Landmark,
  Pencil,
  X,
  Sparkles,
  Tag,
  Video,
} from 'lucide-react';
import toast from 'react-hot-toast';
import API_BASE_URL from '../../utils/api.js';

// Deal type choices offered for a sourcing entry
const DEAL_TYPES = ['Rental Plan', 'Payment 5%', 'Payment 10%', 'Write'];

// Local-date (YYYY-MM-DD) helper — avoids the timezone shift of toISOString()
const toDateInput = (value) => {
  if (!value) return '';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${month}-${day}`;
};

const todayInput = () => toDateInput(new Date());

const formatDate = (value) =>
  value
    ? new Date(value).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
    : '—';

const formatDateTime = (value) =>
  new Date(value).toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

const emptyForm = {
  projectName: '',
  askingPrice: '',
  date: '',
  size: '',
  unitNo: '',
  floor: '',
  cpName: '',
  cpMobile: '',
  loan: 'No',
  bankName: '',
  hasVideo: 'No',
  dealType: '',
  dealTypeNote: '',
};

// Shared field set — used by both the "Add" form and the inline edit form
const SourcingFields = ({ form, onChange }) => {
  const needsBank = form.loan === 'Yes';
  const needsWrite = form.dealType === 'Write';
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
        <label className="label">Asking Price</label>
        <input
          name="askingPrice"
          value={form.askingPrice}
          onChange={onChange}
          placeholder="e.g. 50 Lakhs"
          className="input"
        />
      </div>

      <div>
        <label className="label">Deal Type</label>
        <select name="dealType" value={form.dealType} onChange={onChange} className="input-select">
          <option value="">Select option</option>
          {DEAL_TYPES.map((option) => (
            <option key={option} value={option}>{option}</option>
          ))}
        </select>
      </div>

      {needsWrite && (
        <div>
          <label className="label">Write <span className="text-red-500">*</span></label>
          <input
            name="dealTypeNote"
            value={form.dealTypeNote}
            onChange={onChange}
            placeholder="Write your deal type"
            className="input"
          />
        </div>
      )}

      <div>
        <label className="label">Date <span className="text-red-500">*</span></label>
        <input
          type="date"
          name="date"
          value={form.date}
          onChange={onChange}
          className="input"
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="label">Size</label>
          <input
            name="size"
            value={form.size}
            onChange={onChange}
            placeholder="e.g. 1250 sq.ft"
            className="input"
          />
        </div>
        <div>
          <label className="label">Unit No.</label>
          <input
            name="unitNo"
            value={form.unitNo}
            onChange={onChange}
            placeholder="e.g. A-1204"
            className="input"
          />
        </div>
      </div>

      <div>
        <label className="label">Floor</label>
        <input
          name="floor"
          value={form.floor}
          onChange={onChange}
          placeholder="e.g. 12th"
          className="input"
        />
      </div>

      <div>
        <label className="label">Channel Partner Name</label>
        <input
          name="cpName"
          value={form.cpName}
          onChange={onChange}
          placeholder="Channel partner name"
          className="input"
        />
      </div>

      <div>
        <label className="label">Channel Partner Number</label>
        <input
          name="cpMobile"
          value={form.cpMobile}
          onChange={onChange}
          placeholder="10-digit mobile number"
          className="input"
        />
      </div>

      <div>
        <label className="label">Loan on Property? <span className="text-red-500">*</span></label>
        <select name="loan" value={form.loan} onChange={onChange} className="input-select">
          <option value="No">No</option>
          <option value="Yes">Yes</option>
        </select>
        <p className="mt-1 text-xs text-slate-400 dark:text-slate-500">Is a loan already running on this property?</p>
      </div>

      {needsBank && (
        <div>
          <label className="label">Bank Name <span className="text-red-500">*</span></label>
          <input
            name="bankName"
            value={form.bankName}
            onChange={onChange}
            placeholder="Bank where the loan is running"
            className="input"
          />
        </div>
      )}

      <div>
        <label className="label">Video / Pic?</label>
        <select name="hasVideo" value={form.hasVideo} onChange={onChange} className="input-select">
          <option value="No">No</option>
          <option value="Yes">Yes</option>
        </select>
        <p className="mt-1 text-xs text-slate-400 dark:text-slate-500">Do you have a video / picture of this property?</p>
      </div>
    </div>
  );
};

const EmployeeSourcing = () => {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({ ...emptyForm, date: todayInput() });
  const [editForm, setEditForm] = useState(emptyForm);

  const authHeader = () => {
    const userInfo = JSON.parse(localStorage.getItem('userInfo'));
    return { Authorization: `Bearer ${userInfo.token}` };
  };

  const fetchRecords = async () => {
    try {
      const { data } = await axios.get(`${API_BASE_URL}/api/sourcing/my`, {
        headers: authHeader(),
      });
      setRecords(data);
    } catch (err) {
      toast.error('Failed to fetch your sourcing entries');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecords();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: value,
      // Clear the bank name when the loan is switched back to No
      ...(name === 'loan' && value === 'No' ? { bankName: '' } : {}),
      // Clear the custom text when the deal type moves away from "Write"
      ...(name === 'dealType' && value !== 'Write' ? { dealTypeNote: '' } : {}),
    }));
  };

  const handleEditChange = (e) => {
    const { name, value } = e.target;
    setEditForm((prev) => ({
      ...prev,
      [name]: value,
      ...(name === 'loan' && value === 'No' ? { bankName: '' } : {}),
      ...(name === 'dealType' && value !== 'Write' ? { dealTypeNote: '' } : {}),
    }));
  };

  const validate = (data) => {
    if (!data.projectName.trim()) return 'Project name is required';
    if (!data.date) return 'Date is required';
    if (data.loan === 'Yes' && !data.bankName.trim()) return 'Bank name is required when loan is Yes';
    if (data.dealType === 'Write' && !data.dealTypeNote.trim()) return 'Please write the deal type';
    return null;
  };

  const startEdit = (rec) => {
    setEditingId(rec._id);
    setEditForm({
      projectName: rec.projectName || '',
      askingPrice: rec.askingPrice || '',
      date: toDateInput(rec.date),
      size: rec.size || '',
      unitNo: rec.unitNo || '',
      floor: rec.floor || '',
      cpName: rec.cpName || '',
      cpMobile: rec.cpMobile || '',
      loan: rec.loan || 'No',
      bankName: rec.bankName || '',
      hasVideo: rec.hasVideo || 'No',
      dealType: rec.dealType || '',
      dealTypeNote: rec.dealTypeNote || '',
    });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditForm(emptyForm);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const error = validate(form);
    if (error) {
      toast.error(error);
      return;
    }

    setSubmitting(true);
    try {
      await axios.post(`${API_BASE_URL}/api/sourcing`, form, { headers: authHeader() });
      toast.success('Sourcing entry added');
      setForm({ ...emptyForm, date: todayInput() });
      fetchRecords();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add sourcing entry');
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    const error = validate(editForm);
    if (error) {
      toast.error(error);
      return;
    }

    setUpdating(true);
    try {
      await axios.put(`${API_BASE_URL}/api/sourcing/${editingId}`, editForm, { headers: authHeader() });
      toast.success('Sourcing entry updated');
      cancelEdit();
      fetchRecords();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update sourcing entry');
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
        <h1 className="text-xl font-semibold tracking-tight text-black dark:text-white">Sourcing</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Log the properties you source with unit details and loan requirement. Only you and the admin can see these entries.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Add form */}
        <form onSubmit={handleSubmit} className="card h-fit p-5 lg:sticky lg:top-6">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary-50 dark:bg-primary-500/15 text-primary-600 dark:text-primary-300">
              <PackageSearch size={18} />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-black dark:text-white">Add sourcing</h2>
              <p className="text-xs text-slate-400 dark:text-slate-500">Fill the property details</p>
            </div>
          </div>

          <div className="mt-5">
            <SourcingFields form={form} onChange={handleChange} />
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
                Add your first sourcing entry using the form to see it here.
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
                      <SourcingFields form={editForm} onChange={handleEditChange} />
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
                          <div className="mt-0.5 flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
                            <CalendarDays size={12} /> {formatDate(rec.date)}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-start gap-2 self-start">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className={`badge ${rec.loan === 'Yes' ? 'badge-primary' : 'badge-neutral'}`}>
                            Loan: {rec.loan || 'No'}
                          </span>
                          {rec.offerPrice && (
                            <span className="badge badge-success">
                              <Sparkles size={12} /> GNM Offer
                            </span>
                          )}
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
                      {rec.askingPrice && (
                        <span className="inline-flex items-center gap-1">
                          <IndianRupee size={13} className="text-slate-400 dark:text-slate-500" /> {rec.askingPrice}
                        </span>
                      )}
                      {rec.dealType && (
                        <span className="inline-flex items-center gap-1">
                          <Tag size={13} className="text-slate-400 dark:text-slate-500" />{' '}
                          {rec.dealType === 'Write' ? rec.dealTypeNote : rec.dealType}
                        </span>
                      )}
                      {rec.size && (
                        <span className="inline-flex items-center gap-1">
                          <Ruler size={13} className="text-slate-400 dark:text-slate-500" /> {rec.size}
                        </span>
                      )}
                      {rec.unitNo && (
                        <span className="inline-flex items-center gap-1">
                          <Hash size={13} className="text-slate-400 dark:text-slate-500" /> Unit {rec.unitNo}
                        </span>
                      )}
                      {rec.floor && (
                        <span className="inline-flex items-center gap-1">
                          <Layers size={13} className="text-slate-400 dark:text-slate-500" /> Floor {rec.floor}
                        </span>
                      )}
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
                      {rec.loan === 'Yes' && rec.bankName && (
                        <span className="inline-flex items-center gap-1">
                          <Landmark size={13} className="text-slate-400 dark:text-slate-500" /> {rec.bankName}
                        </span>
                      )}
                      <span className="inline-flex items-center gap-1">
                        <Video size={13} className="text-slate-400 dark:text-slate-500" /> Video/Pic: {rec.hasVideo || 'No'}
                      </span>
                    </div>

                    {rec.offerPrice && (
                      <div className="mt-4 rounded-xl border border-primary-100 bg-primary-50/70 px-4 py-3 dark:border-primary-500/20 dark:bg-primary-500/15">
                        <div className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wide text-primary-700 dark:text-primary-300">
                          <Sparkles size={13} /> GNM Offer
                        </div>
                        <div className="mt-1.5 inline-flex items-center gap-1 text-base font-semibold text-primary-700 dark:text-primary-300">
                          <IndianRupee size={15} /> {rec.offerPrice}
                        </div>
                        {rec.offerAt && (
                          <div className="mt-1 text-xs text-slate-400 dark:text-slate-500">
                            Shared on {formatDateTime(rec.offerAt)}
                          </div>
                        )}
                      </div>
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

export default EmployeeSourcing;
