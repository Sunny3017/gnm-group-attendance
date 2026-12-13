import express from 'express';
const router = express.Router();
import { authUser, getProfile, updateProfile } from '../controllers/userController.js';
import { protect } from '../middleware/authMiddleware.js';

router.post('/login', authUser);
router.route('/profile')
  .get(protect, getProfile)
  .put(protect, updateProfile);

export default router;
