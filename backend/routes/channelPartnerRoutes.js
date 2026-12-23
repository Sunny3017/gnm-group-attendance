import express from 'express';
const router = express.Router();
import {
  addChannelPartner,
  getMyChannelPartners,
  getAllChannelPartners,
  exportChannelPartners,
  updateChannelPartner,
  deleteChannelPartner,
} from '../controllers/channelPartnerController.js';
import { protect, admin } from '../middleware/authMiddleware.js';

router.route('/')
  .post(protect, addChannelPartner)
  .get(protect, admin, getAllChannelPartners);

router.get('/my', protect, getMyChannelPartners);
router.get('/export', protect, admin, exportChannelPartners);
router.put('/:id', protect, updateChannelPartner);
router.delete('/:id', protect, admin, deleteChannelPartner);

export default router;
