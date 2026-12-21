import { useCallback, useEffect, useState } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Edit2,
  Trash2,
  X,
  Search,
  Filter,
  Mail,
  Phone,
  Briefcase,
  Calendar,
  IndianRupee,
  ChevronLeft,
  ChevronRight,
  UserPlus,
  Building2,
  Users
} from 'lucide-react';
import toast from 'react-hot-toast';
import API_BASE_URL from '../../utils/api.js';

const EmployeeManagement = () => {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [formData, setFormData] = useState({
    fullName: '',
    employeeId: '',
    username: '',
    password: '',
    mobile: '',
    email: '',
    address: '',
    joiningDate: '',
    monthlySalary: '',
    designation: '',
    department: '',
    weeklyOff: 'Tuesday',
  });

  const fetchEmployees = useCallback(async () => {
    try {
      const userInfo = JSON.parse(localStorage.getItem('userInfo'));
      const { data } = await axios.get(`${API_BASE_URL}/api/employees`, {
        headers: { Authorization: `Bearer ${userInfo.token}` }
      });
      setEmployees(data);
    } catch {
      toast.error('Failed to retrieve personnel records');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const load = async () => {
      await fetchEmployees();
    };
    load();
  }, [fetchEmployees]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const userInfo = JSON.parse(localStorage.getItem('userInfo'));
      if (editingEmployee) {
        await axios.put(`${API_BASE_URL}/api/employees/${editingEmployee._id}`, formData, {
          headers: { Authorization: `Bearer ${userInfo.token}` }
        });
        toast.success('Record synchronized successfully');
      } else {
        await axios.post(`${API_BASE_URL}/api/employees`, formData, {
          headers: { Authorization: `Bearer ${userInfo.token}` }
        });
        toast.success('New employee onboarded');
      }
      setShowModal(false);
      fetchEmployees();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Operation failed');
    }
  };

  const deleteEmployee = async (id) => {
    if (window.confirm('Are you sure you want to decommission this record? This action is irreversible.')) {
      try {
        const userInfo = JSON.parse(localStorage.getItem('userInfo'));
        await axios.delete(`${API_BASE_URL}/api/employees/${id}`, {
          headers: { Authorization: `Bearer ${userInfo.token}` }
        });
        toast.success('Record purged');
        fetchEmployees();
      } catch {
        toast.error('Decommissioning failed');
      }
    }
  };

  const filteredEmployees = employees.filter(emp =>
    emp.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    emp.employeeId.toLowerCase().includes(searchQuery.toLowerCase()) ||
    emp.department.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (loading) return (
    <div className="flex h-64 items-center justify-center">
      <div className="spinner" />
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-black dark:text-white">Personnel Directory</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Manage your team members and their records.</p>
        </div>
        <button
          onClick={() => {
            setEditingEmployee(null);
            setFormData({
              fullName: '', employeeId: '', username: '', password: '',
              mobile: '', email: '', address: '', joiningDate: '',
              monthlySalary: '', designation: '', department: '', weeklyOff: 'Tuesday'
            });
            setShowModal(true);
          }}
          className="btn btn-md btn-primary"
        >
          <UserPlus size={18} />
          New employee
        </button>
      </div>

      {/* Toolbar */}
      <div className="card flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500" size={16} />
          <input
            type="text"
            placeholder="Search by name, ID, or department…"
            className="input pl-9"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <button className="btn btn-md btn-secondary">
          <Filter size={16} /> Filter
        </button>
      </div>

      {/* Table */}
      {filteredEmployees.length === 0 ? (
        <div className="card flex flex-col items-center justify-center gap-3 px-6 py-16 text-center">
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500">
            <Users size={20} />
          </div>
          <div className="text-sm font-medium text-slate-700 dark:text-slate-200">No employees found</div>
          <p className="max-w-sm text-sm text-slate-400 dark:text-slate-500">
            {searchQuery
              ? 'No records match your search. Try a different name, ID, or department.'
              : 'Get started by onboarding your first team member.'}
          </p>
        </div>
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/60 dark:border-slate-800 dark:bg-slate-800/40">
                  <th className="px-5 py-3 text-left text-[11px] font-medium uppercase tracking-wider text-slate-400 dark:text-slate-500">Employee</th>
                  <th className="px-5 py-3 text-left text-[11px] font-medium uppercase tracking-wider text-slate-400 dark:text-slate-500">ID</th>
                  <th className="px-5 py-3 text-left text-[11px] font-medium uppercase tracking-wider text-slate-400 dark:text-slate-500">Department</th>
                  <th className="px-5 py-3 text-left text-[11px] font-medium uppercase tracking-wider text-slate-400 dark:text-slate-500">Designation</th>
                  <th className="px-5 py-3 text-right text-[11px] font-medium uppercase tracking-wider text-slate-400 dark:text-slate-500">Monthly Salary</th>
                  <th className="px-5 py-3 text-right text-[11px] font-medium uppercase tracking-wider text-slate-400 dark:text-slate-500">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredEmployees.map((emp) => (
                  <tr key={emp._id} className="group transition-colors hover:bg-slate-50/70 dark:hover:bg-slate-800/60">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-full bg-slate-100 text-sm font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                          {emp.profilePhoto ? (
                            <img src={`${API_BASE_URL}${emp.profilePhoto}`} className="h-full w-full object-cover" />
                          ) : (
                            emp.fullName[0]
                          )}
                        </div>
                        <div className="min-w-0">
                          <div className="font-medium text-black dark:text-white">{emp.fullName}</div>
                          <div className="flex items-center gap-2 text-xs text-slate-400 dark:text-slate-500">
                            <span className="inline-flex items-center gap-1"><Mail size={12} /> {emp.email}</span>
                            <span className="hidden items-center gap-1 sm:inline-flex"><Phone size={12} /> {emp.mobile}</span>
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="badge badge-neutral">{emp.employeeId}</span>
                    </td>
                    <td className="px-5 py-3.5 text-slate-600 dark:text-slate-300">{emp.department}</td>
                    <td className="px-5 py-3.5 text-slate-600 dark:text-slate-300">{emp.designation}</td>
                    <td className="px-5 py-3.5 text-right font-medium text-black dark:text-white">₹{emp.monthlySalary.toLocaleString()}</td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => {
                            setEditingEmployee(emp);
                            setFormData({
                              ...emp,
                              username: emp.user?.username || '',
                              joiningDate: emp.joiningDate?.split('T')[0] || '',
                              password: ''
                            });
                            setShowModal(true);
                          }}
                          className="icon-btn-sm"
                          aria-label="Edit employee"
                        >
                          <Edit2 size={16} />
                        </button>
                        <button
                          onClick={() => deleteEmployee(emp._id)}
                          className="icon-btn-sm hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-500/10 dark:hover:text-red-400"
                          aria-label="Delete employee"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex items-center justify-between border-t border-slate-200 px-5 py-3 text-xs text-slate-400 dark:border-slate-800 dark:text-slate-500">
            <div>
              Showing <span className="font-medium text-slate-600 dark:text-slate-300">{filteredEmployees.length}</span> of{' '}
              <span className="font-medium text-slate-600 dark:text-slate-300">{employees.length}</span> results
            </div>
            <div className="flex items-center gap-1">
              <button className="icon-btn-sm" aria-label="Previous page"><ChevronLeft size={16} /></button>
              <button className="btn btn-sm btn-secondary bg-slate-900 text-white hover:bg-slate-800">1</button>
              <button className="icon-btn-sm" aria-label="Next page"><ChevronRight size={16} /></button>
            </div>
          </div>
        </div>
      )}

      {/* Modal */}
      <AnimatePresence>
        {showModal && (
          <div className="fixed inset-0 z-50 flex items-end justify-center p-4 sm:items-center">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowModal(false)}
              className="absolute inset-0 bg-slate-900/40 backdrop-blur-[2px]"
            />

            <motion.div
              initial={{ opacity: 0, y: 8, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.98 }}
              className="relative z-10 flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-pop dark:border-slate-800 dark:bg-black"
            >
              <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4 dark:border-slate-800">
                <div>
                  <h2 className="text-base font-semibold text-black dark:text-white">
                    {editingEmployee ? 'Edit employee' : 'Onboard new employee'}
                  </h2>
                  <p className="text-xs text-slate-400 dark:text-slate-500">Personnel registration</p>
                </div>
                <button className="icon-btn-sm" onClick={() => setShowModal(false)} aria-label="Close">
                  <X size={18} />
                </button>
              </div>

              <div className="overflow-y-auto px-6 py-6 custom-scrollbar">
                <form
                  id="employee-form"
                  onSubmit={handleSubmit}
                  className="grid grid-cols-1 gap-x-6 gap-y-5 sm:grid-cols-2"
                >
                  {[
                    { label: 'Full Legal Name', icon: UserPlus, field: 'fullName', type: 'text' },
                    { label: 'Corporate ID', icon: Briefcase, field: 'employeeId', type: 'text', disabled: !!editingEmployee },
                    { label: 'Portal Username', icon: UserPlus, field: 'username', type: 'text' },
                    { label: editingEmployee ? 'New Password (leave blank to keep current)' : 'Secure Password', icon: UserPlus, field: 'password', type: 'password', required: !editingEmployee },
                    { label: 'Enterprise Email', icon: Mail, field: 'email', type: 'email' },
                    { label: 'Direct Mobile', icon: Phone, field: 'mobile', type: 'text' },
                    { label: 'Joining Date', icon: Calendar, field: 'joiningDate', type: 'date' },
                    { label: 'Monthly Remuneration', icon: IndianRupee, field: 'monthlySalary', type: 'number' },
                    { label: 'Business Unit', icon: Building2, field: 'department', type: 'text' },
                    { label: 'Corporate Designation', icon: Briefcase, field: 'designation', type: 'text' },
                  ].map((input) => (
                    !input.hidden && (
                      <div key={input.field} className="space-y-1.5">
                        <label className="label">{input.label}</label>
                        <input
                          required={input.required !== false}
                          type={input.type}
                          disabled={input.disabled}
                          className="input"
                          value={formData[input.field]}
                          onChange={e => setFormData({ ...formData, [input.field]: e.target.value })}
                        />
                      </div>
                    )
                  ))}

                  <div className="space-y-1.5">
                    <label className="label">Weekly Respite</label>
                    <select
                      className="input-select"
                      value={formData.weeklyOff}
                      onChange={e => setFormData({ ...formData, weeklyOff: e.target.value })}
                    >
                      <option value="Tuesday">Tuesday</option>
                      <option value="Wednesday">Wednesday</option>
                    </select>
                  </div>
                </form>
              </div>

              <div className="flex justify-end gap-2 border-t border-slate-200 bg-slate-50/60 px-6 py-4 dark:border-slate-800 dark:bg-slate-800/40">
                <button
                  type="button"
                  className="btn btn-md btn-secondary"
                  onClick={() => setShowModal(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  form="employee-form"
                  className="btn btn-md btn-primary"
                >
                  {editingEmployee ? 'Save changes' : 'Add employee'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default EmployeeManagement;
