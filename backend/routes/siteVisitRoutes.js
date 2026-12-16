import express from 'express';
const router = express.Router();
import {
  addSiteVisit,
  getMySiteVisits,
  getAllSiteVisits,
  updateSiteVisit,
} from '../controllers/siteVisitController.js';
import { protect, admin } from '../middleware/authMiddleware.js';

router.route('/')
  .post(protect, addSiteVisit)
  .get(protect, admin, getAllSiteVisits);

router.get('/my', protect, getMySiteVisits);
router.put('/:id', protect, updateSiteVisit);

export default router;
