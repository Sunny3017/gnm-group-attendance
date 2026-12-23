import mongoose from 'mongoose';

const sourcingSchema = mongoose.Schema({
  employee: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee', required: true },
  projectName: { type: String, required: true, trim: true },
  askingPrice: { type: String, trim: true },
  date: { type: Date, required: true },
  size: { type: String, trim: true },
  unitNo: { type: String, trim: true },
  floor: { type: String, trim: true },
  cpName: { type: String, trim: true },
  cpMobile: { type: String, trim: true },
  // Whether a loan is running on the property
  loan: { type: String, enum: ['Yes', 'No'], default: 'No' },
  // Bank in which the property loan is already running (only when loan = 'Yes')
  bankName: { type: String, trim: true },
  // Whether the property has a video / picture
  hasVideo: { type: String, enum: ['Yes', 'No'], default: 'No' },
  // Deal type chosen for this property (Rental Plan / Payment 5% / Payment 10% / custom)
  dealType: { type: String, enum: ['Rental Plan', 'Payment 5%', 'Payment 10%', 'Write'] },
  // Custom text written by the employee (only when dealType = 'Write')
  dealTypeNote: { type: String, trim: true },
  // Offer price shared by the admin for this property
  offerPrice: { type: String, trim: true },
  offerAt: { type: Date },
}, { timestamps: true });

const Sourcing = mongoose.model('Sourcing', sourcingSchema);
export default Sourcing;
