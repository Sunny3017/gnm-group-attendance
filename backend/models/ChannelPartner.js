import mongoose from 'mongoose';

const channelPartnerSchema = mongoose.Schema({
  employee: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee', required: true },
  cpName: { type: String, required: true, trim: true },
  cpMobile: { type: String, required: true, trim: true },
  address: { type: String, trim: true },
  firmName: { type: String, trim: true },
  interested: { type: String, enum: ['Interested', 'Not Interested'], default: 'Interested' },
  remarks: { type: String, trim: true },
}, { timestamps: true });

const ChannelPartner = mongoose.model('ChannelPartner', channelPartnerSchema);
export default ChannelPartner;
