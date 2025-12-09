const express = require('express');
const router = express.Router();
const {
  createAppointment,
  getAllAppointments,
  getMyAppointments,
  getDoctorAppointments,
  getAppointment,
  updateAppointment,
  cancelAppointment,
  deleteAppointment
} = require('../controllers/appointmentController');
const { protect, authorize } = require('../middleware/auth');

router.post('/', protect, authorize('patient'), createAppointment);
router.get('/', protect, authorize('receptionist'), getAllAppointments);
router.get('/my-appointments', protect, authorize('patient'), getMyAppointments);
router.get('/doctor-appointments', protect, authorize('doctor'), getDoctorAppointments);
router.get('/:id', protect, getAppointment);
router.put('/:id', protect, authorize('doctor', 'receptionist'), updateAppointment);
router.put('/:id/cancel', protect, cancelAppointment);
router.delete('/:id', protect, authorize('receptionist'), deleteAppointment);

module.exports = router;
