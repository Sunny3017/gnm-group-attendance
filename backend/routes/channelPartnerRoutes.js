import express from 'express';
const router = express.Router();
import {
  addChannelPartner,
  getMyChannelPartners,
  getAllChannelPartners,
  exportChannelPartners,
} from '../controllers/channelPartnerController.js';
import { protect, admin } from '../middleware/authMiddleware.js';

router.route('/')
  .post(protect, addChannelPartner)
  .get(protect, admin, getAllChannelPartners);

router.get('/my', protect, getMyChannelPartners);
router.get('/export', protect, admin, exportChannelPartners);

export default router;
