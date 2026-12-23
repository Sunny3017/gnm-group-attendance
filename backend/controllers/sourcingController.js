import Sourcing from '../models/Sourcing.js';
import Employee from '../models/Employee.js';
import ExcelJS from 'exceljs';

// @desc    Add a sourcing entry
// @route   POST /api/sourcing
// @access  Private
const addSourcing = async (req, res, next) => {
  const {
    projectName,
    askingPrice,
    date,
    size,
    unitNo,
    floor,
    cpName,
    cpMobile,
    loan,
    bankName,
    hasVideo,
    dealType,
    dealTypeNote,
  } = req.body;

  try {
    const employee = await Employee.findOne({ user: req.user._id });
    if (!employee) {
      res.status(404);
      throw new Error('Employee profile not found');
    }

    if (!projectName || !projectName.trim()) {
      res.status(400);
      throw new Error('Project name is required');
    }

    if (!date) {
      res.status(400);
      throw new Error('Date is required');
    }

    if (!['Yes', 'No'].includes(loan)) {
      res.status(400);
      throw new Error('Loan must be either Yes or No');
    }

    if (loan === 'Yes' && (!bankName || !bankName.trim())) {
      res.status(400);
      throw new Error('Bank name is required when loan is Yes');
    }

    const videoValue = hasVideo || 'No';
    if (!['Yes', 'No'].includes(videoValue)) {
      res.status(400);
      throw new Error('Video/Pic must be either Yes or No');
    }

    if (dealType && !['Rental Plan', 'Payment 5%', 'Payment 10%', 'Write'].includes(dealType)) {
      res.status(400);
      throw new Error('Invalid deal type selected');
    }

    if (dealType === 'Write' && (!dealTypeNote || !dealTypeNote.trim())) {
      res.status(400);
      throw new Error('Please write the deal type');
    }

    const record = await Sourcing.create({
      employee: employee._id,
      projectName,
      askingPrice,
      date,
      size,
      unitNo,
      floor,
      cpName,
      cpMobile,
      loan,
      bankName: loan === 'Yes' ? bankName : undefined,
      hasVideo: videoValue,
      dealType: dealType || undefined,
      dealTypeNote: dealType === 'Write' ? dealTypeNote : undefined,
    });

    res.status(201).json(record);
  } catch (error) {
    next(error);
  }
};

// @desc    Get my sourcing entries
// @route   GET /api/sourcing/my
// @access  Private
const getMySourcing = async (req, res, next) => {
  try {
    const employee = await Employee.findOne({ user: req.user._id });
    if (!employee) {
      res.status(404);
      throw new Error('Employee profile not found');
    }

    const records = await Sourcing.find({ employee: employee._id }).sort({ createdAt: -1 });
    res.json(records);
  } catch (error) {
    next(error);
  }
};

// @desc    Get all sourcing entries (Admin)
// @route   GET /api/sourcing
// @access  Private/Admin
const getAllSourcing = async (req, res, next) => {
  const { employeeId } = req.query;

  try {
    const query = {};

    if (employeeId) {
      const emp = await Employee.findOne({ employeeId });
      // Unknown employee -> return no records instead of every record
      if (!emp) return res.json([]);
      query.employee = emp._id;
    }

    const records = await Sourcing.find(query)
      .populate('employee', 'fullName employeeId department')
      .sort({ createdAt: -1 });

    res.json(records);
  } catch (error) {
    next(error);
  }
};

// @desc    Update my sourcing entry
// @route   PUT /api/sourcing/:id
// @access  Private
const updateSourcing = async (req, res, next) => {
  const {
    projectName,
    askingPrice,
    date,
    size,
    unitNo,
    floor,
    cpName,
    cpMobile,
    loan,
    bankName,
    hasVideo,
    dealType,
    dealTypeNote,
  } = req.body;

  try {
    const employee = await Employee.findOne({ user: req.user._id });
    if (!employee) {
      res.status(404);
      throw new Error('Employee profile not found');
    }

    // Employees can only edit their own entries
    const record = await Sourcing.findOne({ _id: req.params.id, employee: employee._id });
    if (!record) {
      res.status(404);
      throw new Error('Entry not found');
    }

    if (!projectName || !projectName.trim()) {
      res.status(400);
      throw new Error('Project name is required');
    }

    if (!date) {
      res.status(400);
      throw new Error('Date is required');
    }

    const loanValue = loan || record.loan;

    if (!['Yes', 'No'].includes(loanValue)) {
      res.status(400);
      throw new Error('Loan must be either Yes or No');
    }

    if (loanValue === 'Yes' && (!bankName || !bankName.trim())) {
      res.status(400);
      throw new Error('Bank name is required when loan is Yes');
    }

    const videoValue = hasVideo || record.hasVideo || 'No';
    if (!['Yes', 'No'].includes(videoValue)) {
      res.status(400);
      throw new Error('Video/Pic must be either Yes or No');
    }

    if (dealType && !['Rental Plan', 'Payment 5%', 'Payment 10%', 'Write'].includes(dealType)) {
      res.status(400);
      throw new Error('Invalid deal type selected');
    }

    if (dealType === 'Write' && (!dealTypeNote || !dealTypeNote.trim())) {
      res.status(400);
      throw new Error('Please write the deal type');
    }

    record.projectName = projectName;
    record.askingPrice = askingPrice;
    record.date = date;
    record.size = size;
    record.unitNo = unitNo;
    record.floor = floor;
    record.cpName = cpName;
    record.cpMobile = cpMobile;
    record.loan = loanValue;
    record.bankName = loanValue === 'Yes' ? bankName : undefined;
    record.hasVideo = videoValue;
    record.dealType = dealType || undefined;
    record.dealTypeNote = dealType === 'Write' ? dealTypeNote : undefined;

    const updated = await record.save();
    res.json(updated);
  } catch (error) {
    next(error);
  }
};

// @desc    Send/update the GNM offer price for a sourcing entry (Admin)
// @route   PUT /api/sourcing/:id/offer
// @access  Private/Admin
const setSourcingOffer = async (req, res, next) => {
  const { offerPrice } = req.body;

  try {
    if (!offerPrice || !offerPrice.trim()) {
      res.status(400);
      throw new Error('Offer price is required');
    }

    const record = await Sourcing.findById(req.params.id);
    if (!record) {
      res.status(404);
      throw new Error('Entry not found');
    }

    record.offerPrice = offerPrice;
    record.offerAt = new Date();

    const updated = await record.save();
    res.json(updated);
  } catch (error) {
    next(error);
  }
};

// @desc    Export sourcing entries to Excel (Admin)
// @route   GET /api/sourcing/export
// @access  Private/Admin
const exportSourcing = async (req, res, next) => {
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

    const records = await Sourcing.find(query)
      .populate('employee', 'fullName employeeId')
      .sort({ createdAt: -1 });

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Sourcing');

    worksheet.columns = [
      { header: 'Submitted', key: 'submitted', width: 22 },
      { header: 'Employee Name', key: 'employeeName', width: 20 },
      { header: 'Employee ID', key: 'employeeId', width: 15 },
      { header: 'Project Name', key: 'projectName', width: 24 },
      { header: 'Asking Price', key: 'askingPrice', width: 16 },
      { header: 'Date', key: 'date', width: 14 },
      { header: 'Size', key: 'size', width: 14 },
      { header: 'Unit No.', key: 'unitNo', width: 14 },
      { header: 'Floor', key: 'floor', width: 12 },
      { header: 'CP Name', key: 'cpName', width: 22 },
      { header: 'CP Mobile', key: 'cpMobile', width: 16 },
      { header: 'Loan on Property', key: 'loan', width: 16 },
      { header: 'Bank Name', key: 'bankName', width: 22 },
      { header: 'Video / Pic', key: 'hasVideo', width: 12 },
      { header: 'Deal Type', key: 'dealType', width: 16 },
      { header: 'Deal Note', key: 'dealTypeNote', width: 22 },
      { header: 'GNM Offer Price', key: 'offerPrice', width: 18 },
    ];

    records.forEach((rec) => {
      worksheet.addRow({
        submitted: new Date(rec.createdAt).toLocaleString('en-IN'),
        employeeName: rec.employee?.fullName || 'Unknown',
        employeeId: rec.employee?.employeeId || '',
        projectName: rec.projectName,
        askingPrice: rec.askingPrice || '',
        date: rec.date ? new Date(rec.date).toLocaleDateString('en-IN') : '',
        size: rec.size || '',
        unitNo: rec.unitNo || '',
        floor: rec.floor || '',
        cpName: rec.cpName || '',
        cpMobile: rec.cpMobile || '',
        loan: rec.loan || 'No',
        bankName: rec.loan === 'Yes' ? rec.bankName || '' : '',
        hasVideo: rec.hasVideo || 'No',
        dealType: rec.dealType || '',
        dealTypeNote: rec.dealType === 'Write' ? rec.dealTypeNote || '' : '',
        offerPrice: rec.offerPrice || '',
      });
    });

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename=sourcing_${fileSuffix}.xlsx`);

    await workbook.xlsx.write(res);
    res.end();
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a sourcing entry (Admin)
// @route   DELETE /api/sourcing/:id
// @access  Private/Admin
const deleteSourcing = async (req, res, next) => {
  try {
    const record = await Sourcing.findByIdAndDelete(req.params.id);
    if (!record) {
      res.status(404);
      throw new Error('Entry not found');
    }

    res.json({ message: 'Entry deleted' });
  } catch (error) {
    next(error);
  }
};

export { addSourcing, getMySourcing, getAllSourcing, updateSourcing, setSourcingOffer, exportSourcing, deleteSourcing };
