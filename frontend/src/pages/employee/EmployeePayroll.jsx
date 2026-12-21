import { useCallback, useEffect, useState } from 'react';
import axios from 'axios';
import { Wallet, Download, FileText } from 'lucide-react';
import toast from 'react-hot-toast';
import API_BASE_URL from '../../utils/api.js';

const EmployeePayroll = () => {
  const [payrolls, setPayrolls] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchPayroll = useCallback(async () => {
    try {
      const userInfo = JSON.parse(localStorage.getItem('userInfo'));
      const { data } = await axios.get(`${API_BASE_URL}/api/payroll/my`, {
        headers: { Authorization: `Bearer ${userInfo.token}` }
      });
      setPayrolls(data);
    } catch {
      toast.error('Failed to fetch payroll history');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const load = async () => {
      await fetchPayroll();
    };
    load();
  }, [fetchPayroll]);

  const downloadSlip = async (payrollId, month, year) => {
    try {
      const userInfo = JSON.parse(localStorage.getItem('userInfo'));
      const response = await axios.get(`${API_BASE_URL}/api/payroll/${payrollId}/slip`, {
        headers: { Authorization: `Bearer ${userInfo.token}` },
        responseType: 'blob',
      });
      
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `salary_slip_${month}_${year}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch {
      toast.error('Failed to download slip');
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
        <h1 className="text-xl font-semibold tracking-tight text-black dark:text-white">My payroll</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Your salary history and slips</p>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
        {payrolls.map((p) => (
          <div key={p._id} className="card p-5 flex flex-col">
            <div className="flex items-start justify-between gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400">
                <Wallet size={20} />
              </div>
              <div className="text-right">
                <div className="text-xs text-slate-500 dark:text-slate-400">{p.year}</div>
                <div className="text-sm font-medium text-black dark:text-white">
                  {new Date(p.year, p.month - 1).toLocaleString('default', { month: 'long' })}
                </div>
              </div>
            </div>

            <div className="mt-4 rounded-lg bg-slate-50 dark:bg-slate-800/50 p-4">
              <div className="text-xs text-slate-500 dark:text-slate-400">Net payable</div>
              <div className="mt-1 text-2xl font-semibold tracking-tight text-black dark:text-white">₹{p.finalSalary}</div>
            </div>

            <dl className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-slate-500 dark:text-slate-400">Working days</dt>
                <dd className="font-medium text-black dark:text-white">{p.totalWorkingDays}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500 dark:text-slate-400">Present days</dt>
                <dd className="font-medium text-black dark:text-white">{p.presentDays}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500 dark:text-slate-400">Deductions</dt>
                <dd className="font-medium text-red-600 dark:text-red-400">₹{(p.latePenaltyAmount || 0) + (p.halfDayPenaltyAmount || 0) + (p.leaveDeductionAmount || 0)}</dd>
              </div>
            </dl>

            <button
              onClick={() => downloadSlip(p._id, p.month, p.year)}
              className="btn btn-md btn-primary mt-4 w-full"
            >
              <Download size={14} /> Download slip
            </button>
          </div>
        ))}

        {payrolls.length === 0 && (
          <div className="card col-span-full flex flex-col items-center justify-center gap-3 px-6 py-16 text-center">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500">
              <FileText size={20} />
            </div>
            <div className="text-sm font-medium text-slate-700 dark:text-slate-200">No payroll records</div>
            <p className="max-w-sm text-sm text-slate-400 dark:text-slate-500">No payroll records have been generated yet.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default EmployeePayroll;
