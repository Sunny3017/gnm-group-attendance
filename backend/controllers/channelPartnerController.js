import ChannelPartner from '../models/ChannelPartner.js';
import Employee from '../models/Employee.js';
import ExcelJS from 'exceljs';

// Count words in a string (used to enforce the 200-word remarks limit)
const countWords = (text) => (text ? text.trim().split(/\s+/).filter(Boolean).length : 0);

// Normalize Indian mobile numbers to last 10 digits
// Handles: +91XXXXXXXXXX, 91XXXXXXXXXX, 0XXXXXXXXXX, XXXXXXXXXX, with spaces/dashes
const normalizeMobile = (raw) => {
  if (!raw) return '';
  const digits = String(raw).replace(/\D/g, '');
  // Take last 10 digits (handles +91, 91, 0 prefixes)
  return digits.slice(-10);
};

// @desc    Add a channel partner visit
// @route   POST /api/channel-partners
// @access  Private
const addChannelPartner = async (req, res, next) => {
  const { cpName, cpMobile, address, firmName, interested, remarks } = req.body;

  try {
    const employee = await Employee.findOne({ user: req.user._id });
    if (!employee) {
      res.status(404);
      throw new Error('Employee profile not found');
    }

    if (!cpName || !cpMobile) {
      res.status(400);
      throw new Error('Channel partner name and mobile number are required');
    }

    if (interested && !['Interested', 'Not Interested'].includes(interested)) {
      res.status(400);
      throw new Error('Interest must be either Interested or Not Interested');
    }

    if (countWords(remarks) > 200) {
      res.status(400);
      throw new Error('Remarks cannot exceed 200 words');
    }

    // Check for duplicate phone number across ALL employees (including self)
    const normalized = normalizeMobile(cpMobile);
    if (normalized.length === 10) {
      const allCPs = await ChannelPartner.find({}, 'cpMobile employee');
      const duplicate = allCPs.find((cp) => normalizeMobile(cp.cpMobile) === normalized);
      if (duplicate) {
        res.status(409);
        if (duplicate.employee.toString() === employee._id.toString()) {
          throw new Error('You have already added this channel partner.');
        }
        throw new Error('This channel partner is already added by someone. Check with your team.');
      }
    }

    const record = await ChannelPartner.create({
      employee: employee._id,
      cpName,
      cpMobile,
      address,
      firmName,
      interested: interested || 'Interested',
      remarks,
    });

    res.status(201).json(record);
  } catch (error) {
    next(error);
  }
};

// @desc    Get my channel partner visits
// @route   GET /api/channel-partners/my
// @access  Private
const getMyChannelPartners = async (req, res, next) => {
  try {
    const employee = await Employee.findOne({ user: req.user._id });
    if (!employee) {
      res.status(404);
      throw new Error('Employee profile not found');
    }

    const records = await ChannelPartner.find({ employee: employee._id }).sort({ createdAt: -1 });
    res.json(records);
  } catch (error) {
    next(error);
  }
};

// @desc    Get all channel partner visits (Admin)
// @route   GET /api/channel-partners
// @access  Private/Admin
const getAllChannelPartners = async (req, res, next) => {
  const { employeeId } = req.query;

  try {
    const query = {};

    if (employeeId) {
      const emp = await Employee.findOne({ employeeId });
      // Unknown employee -> return no records instead of every record
      if (!emp) return res.json([]);
      query.employee = emp._id;
    }

    const records = await ChannelPartner.find(query)
      .populate('employee', 'fullName employeeId department')
      .sort({ createdAt: -1 });

    res.json(records);
  } catch (error) {
    next(error);
  }
};

// @desc    Export channel partner visits to Excel (Admin)
// @route   GET /api/channel-partners/export
// @access  Private/Admin
const exportChannelPartners = async (req, res, next) => {
  const { employeeId } = req.query;

  try {
    const query = {};
    let fileSuffix = 'all';

    if (employeeId) {
      const emp = await Employee.findOne({ employeeId });
      // Unknown employee -> export an empty file instead of everyone's data
      if (!emp) {
        query.employee = null;
      } else {
        query.employee = emp._id;
        fileSuffix = emp.employeeId || 'employee';
      }
    }

    const records = await ChannelPartner.find(query)
      .populate('employee', 'fullName employeeId')
      .sort({ createdAt: -1 });

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Channel Partners');

    worksheet.columns = [
      { header: 'Submitted', key: 'submitted', width: 22 },
      { header: 'Employee Name', key: 'employeeName', width: 20 },
      { header: 'Employee ID', key: 'employeeId', width: 15 },
      { header: 'CP Name', key: 'cpName', width: 22 },
      { header: 'Firm Name', key: 'firmName', width: 22 },
      { header: 'Interest', key: 'interested', width: 16 },
      { header: 'Mobile No.', key: 'cpMobile', width: 16 },
      { header: 'Address', key: 'address', width: 24 },
      { header: 'Remarks', key: 'remarks', width: 50 },
    ];

    records.forEach((rec) => {
      worksheet.addRow({
        submitted: new Date(rec.createdAt).toLocaleString('en-IN'),
        employeeName: rec.employee?.fullName || 'Unknown',
        employeeId: rec.employee?.employeeId || '',
        cpName: rec.cpName,
        firmName: rec.firmName || '',
        interested: rec.interested || 'Interested',
        cpMobile: rec.cpMobile,
        address: rec.address || '',
        remarks: rec.remarks || '',
      });
    });

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename=channel_partners_${fileSuffix}.xlsx`);

    await workbook.xlsx.write(res);
    res.end();
  } catch (error) {
    next(error);
  }
};

// @desc    Update my channel partner entry
// @route   PUT /api/channel-partners/:id
// @access  Private
const updateChannelPartner = async (req, res, next) => {
  const { cpName, cpMobile, address, firmName, interested, remarks } = req.body;

  try {
    const employee = await Employee.findOne({ user: req.user._id });
    if (!employee) {
      res.status(404);
      throw new Error('Employee profile not found');
    }

    // Employees can only edit their own entries
    const record = await ChannelPartner.findOne({ _id: req.params.id, employee: employee._id });
    if (!record) {
      res.status(404);
      throw new Error('Entry not found');
    }

    if (!cpName || !cpName.trim() || !cpMobile || !cpMobile.trim()) {
      res.status(400);
      throw new Error('Channel partner name and mobile number are required');
    }

    if (interested && !['Interested', 'Not Interested'].includes(interested)) {
      res.status(400);
      throw new Error('Interest must be either Interested or Not Interested');
    }

    if (countWords(remarks) > 200) {
      res.status(400);
      throw new Error('Remarks cannot exceed 200 words');
    }

    // Check for duplicate phone number (exclude the record being edited)
    const normalized = normalizeMobile(cpMobile);
    if (normalized.length === 10) {
      const allCPs = await ChannelPartner.find({ _id: { $ne: record._id } }, 'cpMobile');
      const duplicate = allCPs.find((cp) => normalizeMobile(cp.cpMobile) === normalized);
      if (duplicate) {
        res.status(409);
        throw new Error('This channel partner is already added by someone. Check with your team.');
      }
    }

    record.cpName = cpName;
    record.cpMobile = cpMobile;
    record.address = address;
    record.firmName = firmName;
    record.interested = interested || record.interested;
    record.remarks = remarks;

    const updated = await record.save();
    res.json(updated);
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a channel partner entry (Admin)
// @route   DELETE /api/channel-partners/:id
// @access  Private/Admin
const deleteChannelPartner = async (req, res, next) => {
  try {
    const record = await ChannelPartner.findByIdAndDelete(req.params.id);
    if (!record) {
      res.status(404);
      throw new Error('Entry not found');
    }

    res.json({ message: 'Entry deleted' });
  } catch (error) {
    next(error);
  }
};

export { addChannelPartner, getMyChannelPartners, getAllChannelPartners, exportChannelPartners, updateChannelPartner, deleteChannelPartner };
