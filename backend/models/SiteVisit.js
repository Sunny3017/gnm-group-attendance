import mongoose from 'mongoose';

const siteVisitSchema = mongoose.Schema({
  employee: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee', required: true },
  projectName: { type: String, required: true, trim: true },
  propertyDetails: { type: String, trim: true },
  visitSource: { type: String, enum: ['Direct', 'Channel Partner'], required: true },

  // Channel partner details (when visitSource = 'Channel Partner')
  cpName: { type: String, trim: true },
  cpMobile: { type: String, trim: true },

  // Direct client details (when visitSource = 'Direct')
  clientName: { type: String, trim: true },
  clientMobile: { type: String, trim: true },
  budget: { type: String, trim: true },
  purpose: { type: String, enum: ['Self Use', 'Investment', 'Rental'] },

  clientFeedback: { type: String, trim: true },
}, { timestamps: true });

const SiteVisit = mongoose.model('SiteVisit', siteVisitSchema);
export default SiteVisit;
