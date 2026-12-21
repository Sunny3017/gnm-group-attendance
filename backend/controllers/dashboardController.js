import Employee from '../models/Employee.js';
import Attendance from '../models/Attendance.js';
import Payroll from '../models/Payroll.js';
import ChannelPartner from '../models/ChannelPartner.js';

// The app's business day is IST (Asia/Kolkata), while attendance `date` values may be
// stored as UTC midnight of the calendar day. Querying a full IST day window makes both
// storage conventions fall into the correct calendar day, regardless of the server's TZ.
const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;

const istDayWindow = (daysAgo = 0) => {
  const istNow = new Date(Date.now() + IST_OFFSET_MS);
  const utcMidnight =
    Date.UTC(istNow.getUTCFullYear(), istNow.getUTCMonth(), istNow.getUTCDate()) - daysAgo * 86400000;
  const start = new Date(utcMidnight - IST_OFFSET_MS);
  return {
    start,
    end: new Date(start.getTime() + 86400000),
    label: new Date(utcMidnight).toLocaleDateString('en-US', {
      timeZone: 'UTC',
      day: 'numeric',
      month: 'short',
    }),
  };
};

const istMonthWindow = () => {
  const istNow = new Date(Date.now() + IST_OFFSET_MS);
  return {
    start: new Date(Date.UTC(istNow.getUTCFullYear(), istNow.getUTCMonth(), 1) - IST_OFFSET_MS),
    end: new Date(Date.UTC(istNow.getUTCFullYear(), istNow.getUTCMonth() + 1, 1) - IST_OFFSET_MS),
  };
};

// @desc    Get Admin Dashboard Stats
// @route   GET /api/dashboard/admin
// @access  Private/Admin
const getAdminStats = async (req, res, next) => {
  try {
    const day0 = istDayWindow(0);
    const todayWindow = { $gte: day0.start, $lt: day0.end };

    const totalEmployees = await Employee.countDocuments();

    const presentToday = await Attendance.countDocuments({ date: todayWindow, status: 'Present' });
    const lateToday = await Attendance.countDocuments({ date: todayWindow, status: 'Late' });
    const halfDayToday = await Attendance.countDocuments({ date: todayWindow, status: 'Half-Day' });
    const absentToday = await Attendance.countDocuments({ date: todayWindow, status: 'Absent' });
    const onLeaveToday = await Attendance.countDocuments({ date: todayWindow, status: 'Leave' });

    // Monthly Salary Expense
    const monthWindow = istMonthWindow();
    const istNow = new Date(Date.now() + IST_OFFSET_MS);
    const currentMonth = istNow.getUTCMonth() + 1;
    const currentYear = istNow.getUTCFullYear();
    const payrolls = await Payroll.find({ month: currentMonth, year: currentYear });
    const totalSalaryExpense = payrolls.reduce((acc, p) => acc + p.finalSalary, 0);
    const totalPenalties = payrolls.reduce(
      (acc, p) => acc + (p.latePenaltyAmount || 0) + (p.halfDayPenaltyAmount || 0),
      0
    );

    // Channel partners connected — today and (auto-resetting) current month
    const channelPartnersToday = await ChannelPartner.countDocuments({ createdAt: { $gte: day0.start } });
    const channelPartnersThisMonth = await ChannelPartner.countDocuments({
      createdAt: { $gte: monthWindow.start },
    });

    // Stats for charts (e.g., last 7 days attendance)
    const last7Days = [];
    for (let i = 6; i >= 0; i--) {
      const w = istDayWindow(i);
      const count = await Attendance.countDocuments({
        date: { $gte: w.start, $lt: w.end },
        status: { $in: ['Present', 'Late', 'Half-Day'] },
      });
      last7Days.push({ date: w.label, count });
    }

    res.json({
      totalEmployees,
      presentToday,
      lateToday,
      halfDayToday,
      absentToday,
      onLeaveToday,
      totalSalaryExpense,
      totalPenalties,
      channelPartnersToday,
      channelPartnersThisMonth,
      attendanceChart: last7Days,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get Employee Dashboard Stats
// @route   GET /api/dashboard/employee
// @access  Private
const getEmployeeStats = async (req, res, next) => {
  try {
    const employee = await Employee.findOne({ user: req.user._id });
    if (!employee) {
      res.status(404);
      throw new Error('Employee profile not found');
    }

    const day0 = istDayWindow(0);
    const monthWindow = istMonthWindow();
    const istNow = new Date(Date.now() + IST_OFFSET_MS);
    const currentMonth = istNow.getUTCMonth() + 1;
    const currentYear = istNow.getUTCFullYear();

    const attendanceRecords = await Attendance.find({
      employee: employee._id,
      date: { $gte: monthWindow.start, $lt: monthWindow.end }
    });

    const todayRecord = await Attendance.findOne({
      employee: employee._id,
      date: { $gte: day0.start, $lt: day0.end }
    });

    const presentDays = attendanceRecords.filter(a => a.status === 'Present').length;
    const lateDays = attendanceRecords.filter(a => a.status === 'Late').length;
    const halfDays = attendanceRecords.filter(a => a.status === 'Half-Day').length;
    const absentDays = attendanceRecords.filter(a => a.status === 'Absent').length;
    const leaveDays = attendanceRecords.filter(a => a.status === 'Leave').length;

    const payroll = await Payroll.findOne({ employee: employee._id, month: currentMonth, year: currentYear });

    res.json({
      presentDays,
      lateDays,
      halfDays,
      absentDays,
      leaveDays,
      currentMonthSalary: payroll ? payroll.finalSalary : 0,
      latePenalties: attendanceRecords.reduce((acc, a) => acc + (a.penaltyAmount || 0), 0),
      todayRecord,
    });
  } catch (error) {
    next(error);
  }
};

export { getAdminStats, getEmployeeStats };
