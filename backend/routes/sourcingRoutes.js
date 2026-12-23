import express from 'express';
const router = express.Router();
import {
  addSourcing,
  getMySourcing,
  getAllSourcing,
  updateSourcing,
  setSourcingOffer,
  exportSourcing,
  deleteSourcing,
} from '../controllers/sourcingController.js';
import { protect, admin } from '../middleware/authMiddleware.js';

router.route('/')
  .post(protect, addSourcing)
  .get(protect, admin, getAllSourcing);

router.get('/my', protect, getMySourcing);
router.get('/export', protect, admin, exportSourcing);
router.put('/:id', protect, updateSourcing);
router.put('/:id/offer', protect, admin, setSourcingOffer);
router.delete('/:id', protect, admin, deleteSourcing);

export default router;
