const express = require('express');
const router = express.Router();
const {
  createSlot,
  createBulkSlots,
  getAllSlots,
  getMySlots,
  updateSlot,
  deleteSlot
} = require('../controllers/slotController');
const { protect, authorize } = require('../middleware/auth');

router.post('/', protect, authorize('doctor'), createSlot);
router.post('/bulk', protect, authorize('doctor'), createBulkSlots);
router.get('/', getAllSlots);
router.get('/my-slots', protect, authorize('doctor'), getMySlots);
router.put('/:id', protect, authorize('doctor', 'receptionist'), updateSlot);
router.delete('/:id', protect, authorize('doctor', 'receptionist'), deleteSlot);

module.exports = router;
