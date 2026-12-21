import { useCallback, useEffect, useState } from 'react';
import axios from 'axios';
import { Download, RefreshCw, FileText } from 'lucide-react';
import toast from 'react-hot-toast';
import API_BASE_URL from '../../utils/api.js';

const PayrollManagement = () => {
  const [payroll, setPayroll] = useState([]);
  const [loading, setLoading] = useState(true);
  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const [year, setYear] = useState(new Date().getFullYear());
  const [generating, setGenerating] = useState(false);

  const fetchPayroll = useCallback(async () => {
    try {
      const userInfo = JSON.parse(localStorage.getItem('userInfo'));
      const { data } = await axios.get(`${API_BASE_URL}/api/payroll`, {
        params: { month, year },
        headers: { Authorization: `Bearer ${userInfo.token}` }
      });
      setPayroll(data);
    } catch {
      toast.error('Failed to fetch payroll');
    } finally {
      setLoading(false);
    }
  }, [month, year]);

  useEffect(() => {
    const load = async () => {
      await fetchPayroll();
    };
    load();
  }, [fetchPayroll]);

  const generateAllPayroll = async () => {
    setGenerating(true);
    try {
      const userInfo = JSON.parse(localStorage.getItem('userInfo'));
      const { data: employees } = await axios.get(`${API_BASE_URL}/api/employees`, {
        headers: { Authorization: `Bearer ${userInfo.token}` }
      });

      for (const emp of employees) {
        await axios.post(`${API_BASE_URL}/api/payroll/generate`, 
          { employeeId: emp._id, month, year },
          { headers: { Authorization: `Bearer ${userInfo.token}` } }
        );
      }
      toast.success('Payroll generated for all employees');
      fetchPayroll();
    } catch {
      toast.error('Generation failed');
    } finally {
      setGenerating(false);
    }
  };

  const exportReport = async () => {
    try {
      const userInfo = JSON.parse(localStorage.getItem('userInfo'));
      const response = await axios.get(`${API_BASE_URL}/api/reports/salary`, {
        params: { month, year, format: 'excel' },
        headers: { Authorization: `Bearer ${userInfo.token}` },
        responseType: 'blob',
      });
      
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `salary_report_${month}_${year}.xlsx`);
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
          <h1 className="text-xl font-semibold tracking-tight text-black dark:text-white">Payroll</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Calculate and manage employee salaries (1st to month end)</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button className="btn btn-md btn-primary" onClick={generateAllPayroll} disabled={generating}>
            <RefreshCw size={16} className={generating ? 'animate-spin' : ''} />
            {generating ? 'Generating…' : 'Generate payroll'}
          </button>
          <button className="btn btn-md btn-secondary" onClick={exportReport}>
            <Download size={16} /> Export Excel
          </button>
        </div>
      </div>

      <div className="card grid grid-cols-1 gap-4 p-4 sm:grid-cols-2 sm:p-5">
        <div>
          <label className="label">Month</label>
          <select className="input-select" value={month} onChange={(e) => setMonth(e.target.value)}>
            {[...Array(12)].map((_, i) => (
              <option key={i + 1} value={i + 1}>{new Date(2000, i).toLocaleString('default', { month: 'long' })}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">Year</label>
          <select className="input-select" value={year} onChange={(e) => setYear(e.target.value)}>
            {[2024, 2025, 2026].map(y => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {payroll.map((record) => (
          <div key={record._id} className="card flex flex-col p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-sm font-medium text-black dark:text-white">{record.employee?.fullName}</h3>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{record.employee?.employeeId} · {record.employee?.department}</p>
              </div>
              <span className={`badge ${record.status === 'Paid' ? 'badge-success' : 'badge-warning'}`}>{record.status}</span>
            </div>

            <dl className="mt-4 space-y-2 rounded-lg bg-slate-50 dark:bg-slate-800/50 p-4 text-sm">
              <div className="flex justify-between">
                <dt className="text-slate-500 dark:text-slate-400">Base salary</dt>
                <dd className="font-medium text-black dark:text-white">₹{record.employee?.monthlySalary}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500 dark:text-slate-400">Penalties</dt>
                <dd className="font-medium text-red-600 dark:text-red-400">-₹{(record.latePenaltyAmount || 0) + (record.halfDayPenaltyAmount || 0)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500 dark:text-slate-400">Leave deductions</dt>
                <dd className="font-medium text-red-600 dark:text-red-400">-₹{record.leaveDeductionAmount}</dd>
              </div>
              <div className="flex justify-between border-t border-slate-200 dark:border-slate-800 pt-2">
                <dt className="font-medium text-black dark:text-white">Net payable</dt>
                <dd className="font-semibold text-black dark:text-white">₹{record.finalSalary}</dd>
              </div>
            </dl>

            <div className="mt-3 grid grid-cols-2 gap-2 text-xs text-slate-500 dark:text-slate-400 sm:grid-cols-4">
              <div>Present <span className="font-medium text-black dark:text-white">{record.presentDays}</span></div>
              <div>Late <span className="font-medium text-black dark:text-white">{record.lateDays}</span></div>
              <div>Half <span className="font-medium text-black dark:text-white">{record.halfDays}</span></div>
              <div>Extra leave <span className="font-medium text-black dark:text-white">{record.extraLeaveDays}</span></div>
            </div>

            <button
              className="btn btn-md btn-secondary mt-4 w-full"
              onClick={() => {
                const userInfo = JSON.parse(localStorage.getItem('userInfo'));
                axios.get(`${API_BASE_URL}/api/payroll/${record._id}/slip`, {
                  headers: { Authorization: `Bearer ${userInfo.token}` },
                  responseType: 'blob',
                }).then(res => {
                  const url = window.URL.createObjectURL(new Blob([res.data]));
                  const link = document.createElement('a');
                  link.href = url;
                  link.setAttribute('download', `salary_slip_${record.employee.fullName}.pdf`);
                  link.click();
                });
              }}
            >
              <Download size={14} /> Download slip
            </button>
          </div>
        ))}
      </div>

      {payroll.length === 0 && (
        <div className="card flex flex-col items-center justify-center gap-3 px-6 py-16 text-center">
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500">
            <FileText size={20} />
          </div>
          <div className="text-sm font-medium text-slate-700 dark:text-slate-200">No payroll records</div>
          <p className="max-w-sm text-sm text-slate-400 dark:text-slate-500">No payroll records found for this period. Click "Generate payroll" to calculate.</p>
        </div>
      )}
    </div>
  );
};

export default PayrollManagement;
