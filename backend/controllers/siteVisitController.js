import SiteVisit from '../models/SiteVisit.js';
import Employee from '../models/Employee.js';

// @desc    Add a site visit
// @route   POST /api/site-visits
// @access  Private
const addSiteVisit = async (req, res, next) => {
  const {
    projectName,
    propertyDetails,
    visitSource,
    cpName,
    cpMobile,
    clientName,
    clientMobile,
    budget,
    purpose,
    clientFeedback,
  } = req.body;

  try {
    const employee = await Employee.findOne({ user: req.user._id });
    if (!employee) {
      res.status(404);
      throw new Error('Employee profile not found');
    }

    if (!projectName || !visitSource) {
      res.status(400);
      throw new Error('Project name and visit source are required');
    }

    if (!['Direct', 'Channel Partner'].includes(visitSource)) {
      res.status(400);
      throw new Error('Visit source must be either Direct or Channel Partner');
    }

    if (visitSource === 'Channel Partner' && (!cpName || !cpMobile)) {
      res.status(400);
      throw new Error('Channel partner name and mobile number are required');
    }

    if (visitSource === 'Direct' && (!clientName || !clientMobile)) {
      res.status(400);
      throw new Error('Client name and mobile number are required');
    }

    const isCp = visitSource === 'Channel Partner';

    const record = await SiteVisit.create({
      employee: employee._id,
      projectName,
      propertyDetails,
      visitSource,
      cpName: isCp ? cpName : undefined,
      cpMobile: isCp ? cpMobile : undefined,
      clientName: isCp ? undefined : clientName,
      clientMobile: isCp ? undefined : clientMobile,
      budget: budget || undefined,
      purpose: purpose || undefined,
      clientFeedback,
    });

    res.status(201).json(record);
  } catch (error) {
    next(error);
  }
};

// @desc    Get my site visits
// @route   GET /api/site-visits/my
// @access  Private
const getMySiteVisits = async (req, res, next) => {
  try {
    const employee = await Employee.findOne({ user: req.user._id });
    if (!employee) {
      res.status(404);
      throw new Error('Employee profile not found');
    }

    const records = await SiteVisit.find({ employee: employee._id }).sort({ createdAt: -1 });
    res.json(records);
  } catch (error) {
    next(error);
  }
};

// @desc    Get all site visits (Admin)
// @route   GET /api/site-visits
// @access  Private/Admin
const getAllSiteVisits = async (req, res, next) => {
  const { employeeId } = req.query;

  try {
    const query = {};

    if (employeeId) {
      const emp = await Employee.findOne({ employeeId });
      // Unknown employee -> return no records instead of every record
      if (!emp) return res.json([]);
      query.employee = emp._id;
    }

    const records = await SiteVisit.find(query)
      .populate('employee', 'fullName employeeId department')
      .sort({ createdAt: -1 });

    res.json(records);
  } catch (error) {
    next(error);
  }
};

// @desc    Update my site visit entry
// @route   PUT /api/site-visits/:id
// @access  Private
const updateSiteVisit = async (req, res, next) => {
  const {
    projectName,
    propertyDetails,
    visitSource,
    cpName,
    cpMobile,
    clientName,
    clientMobile,
    budget,
    purpose,
    clientFeedback,
  } = req.body;

  try {
    const employee = await Employee.findOne({ user: req.user._id });
    if (!employee) {
      res.status(404);
      throw new Error('Employee profile not found');
    }

    // Employees can only edit their own entries
    const record = await SiteVisit.findOne({ _id: req.params.id, employee: employee._id });
    if (!record) {
      res.status(404);
      throw new Error('Entry not found');
    }

    const source = visitSource || record.visitSource;

    if (!['Direct', 'Channel Partner'].includes(source)) {
      res.status(400);
      throw new Error('Visit source must be either Direct or Channel Partner');
    }

    if (!projectName || !projectName.trim()) {
      res.status(400);
      throw new Error('Project name is required');
    }

    if (source === 'Channel Partner' && (!cpName || !cpMobile)) {
      res.status(400);
      throw new Error('Channel partner name and mobile number are required');
    }

    if (source === 'Direct' && (!clientName || !clientMobile)) {
      res.status(400);
      throw new Error('Client name and mobile number are required');
    }

    const isCp = source === 'Channel Partner';

    record.projectName = projectName;
    record.propertyDetails = propertyDetails;
    record.visitSource = source;
    record.cpName = isCp ? cpName : undefined;
    record.cpMobile = isCp ? cpMobile : undefined;
    record.clientName = isCp ? undefined : clientName;
    record.clientMobile = isCp ? undefined : clientMobile;
    record.budget = budget || undefined;
    record.purpose = purpose || undefined;
    record.clientFeedback = clientFeedback;

    const updated = await record.save();
    res.json(updated);
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a site visit entry (Admin)
// @route   DELETE /api/site-visits/:id
// @access  Private/Admin
const deleteSiteVisit = async (req, res, next) => {
  try {
    const record = await SiteVisit.findByIdAndDelete(req.params.id);
    if (!record) {
      res.status(404);
      throw new Error('Entry not found');
    }

    res.json({ message: 'Entry deleted' });
  } catch (error) {
    next(error);
  }
};

export { addSiteVisit, getMySiteVisits, getAllSiteVisits, updateSiteVisit, deleteSiteVisit };
