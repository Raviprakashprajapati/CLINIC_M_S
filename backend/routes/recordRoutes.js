const express = require('express');
const router = express.Router();
const {
  createRecord,
  getAllRecords,
  getMyRecords,
  getDoctorRecords,
  getRecord,
  updateRecord,
  deleteRecord
} = require('../controllers/recordController');
const { protect, authorize } = require('../middleware/auth');

router.post('/', protect, authorize('doctor'), createRecord);
router.get('/', protect, authorize('receptionist'), getAllRecords);
router.get('/my-records', protect, authorize('patient'), getMyRecords);
router.get('/doctor-records', protect, authorize('doctor'), getDoctorRecords);
router.get('/:id', protect, getRecord);
router.put('/:id', protect, authorize('doctor', 'receptionist'), updateRecord);
router.delete('/:id', protect, authorize('receptionist'), deleteRecord);

module.exports = router;
