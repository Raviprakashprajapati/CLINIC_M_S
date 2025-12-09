const Appointment = require('../models/Appointment');
const Slot = require('../models/Slot');
const User = require('../models/User');

// @desc    Create new appointment
// @route   POST /api/appointments
// @access  Private/Patient
exports.createAppointment = async (req, res) => {
  try {
    const { doctorId, slotId, reason } = req.body;

    // Verify slot exists and is available
    const slot = await Slot.findById(slotId);

    if (!slot) {
      return res.status(404).json({
        success: false,
        message: 'Slot not found'
      });
    }

    // Check if slot is already booked
    if (slot.isBooked) {
      return res.status(400).json({
        success: false,
        message: 'This slot is already booked'
      });
    }

    // Check if slot is available
    if (!slot.isAvailable) {
      return res.status(400).json({
        success: false,
        message: 'This slot is not available'
      });
    }

    // Verify doctor exists
    const doctor = await User.findById(doctorId);
    if (!doctor || doctor.role !== 'doctor') {
      return res.status(404).json({
        success: false,
        message: 'Doctor not found'
      });
    }

    // Create appointment
    const appointment = await Appointment.create({
      patientId: req.user.id,
      doctorId,
      slotId,
      date: slot.date,
      startTime: slot.startTime,
      endTime: slot.endTime,
      reason,
      status: 'pending'
    });

    // Mark slot as booked
    slot.isBooked = true;
    await slot.save();

    // Populate appointment details
    const populatedAppointment = await Appointment.findById(appointment._id)
      .populate('patientId', 'name email phone dateOfBirth gender bloodGroup')
      .populate('doctorId', 'name specialization consultationFee qualification experience phone clinicAddress clinicLocation')
      .populate('slotId');

    res.status(201).json({
      success: true,
      appointment: populatedAppointment
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get all appointments
// @route   GET /api/appointments
// @access  Private/Receptionist
exports.getAllAppointments = async (req, res) => {
  try {
    const { status, date, doctorId, patientId } = req.query;

    let query = {};

    if (status) {
      query.status = status;
    }

    if (doctorId) {
      query.doctorId = doctorId;
    }

    if (patientId) {
      query.patientId = patientId;
    }

    if (date) {
      const startDate = new Date(date);
      const endDate = new Date(date);
      endDate.setDate(endDate.getDate() + 1);
      
      query.date = {
        $gte: startDate,
        $lt: endDate
      };
    }

   const appointments = await Appointment.find(query)
    .populate('patientId', 'name email phone dateOfBirth gender bloodGroup')
    .populate('doctorId', 'name specialization consultationFee qualification experience phone clinicAddress clinicLocation')
    .populate('slotId')
    .sort({ date: -1, startTime: 1 });

    res.status(200).json({
      success: true,
      count: appointments.length,
      appointments
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get patient's appointments
// @route   GET /api/appointments/my-appointments
// @access  Private/Patient
exports.getMyAppointments = async (req, res) => {
  try {
    const { status } = req.query;

    let query = { patientId: req.user.id };

    if (status) {
      query.status = status;
    }

    const appointments = await Appointment.find(query)
    .populate('doctorId', 'name specialization consultationFee qualification experience phone clinicAddress clinicLocation')
    .populate('slotId')
    .sort({ date: -1, startTime: 1 });

    res.status(200).json({
      success: true,
      count: appointments.length,
      appointments
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get doctor's appointments
// @route   GET /api/appointments/doctor-appointments
// @access  Private/Doctor
exports.getDoctorAppointments = async (req, res) => {
  try {
    const { status, date } = req.query;

    let query = { doctorId: req.user.id };

    if (status) {
      query.status = status;
    }

    if (date) {
      const startDate = new Date(date);
      const endDate = new Date(date);
      endDate.setDate(endDate.getDate() + 1);
      
      query.date = {
        $gte: startDate,
        $lt: endDate
      };
    }

    const appointments = await Appointment.find(query)
      .populate('patientId', 'name email phone dateOfBirth gender bloodGroup')
      .populate('slotId')
      .sort({ date: -1, startTime: 1 });

    res.status(200).json({
      success: true,
      count: appointments.length,
      appointments
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get single appointment
// @route   GET /api/appointments/:id
// @access  Private
exports.getAppointment = async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id)
  .populate('patientId', 'name email phone dateOfBirth gender bloodGroup')
  .populate('doctorId', 'name specialization consultationFee qualification experience phone clinicAddress clinicLocation')
  .populate('slotId');

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found'
      });
    }

    // Check authorization
    if (
      req.user.role !== 'receptionist' &&
      appointment.patientId._id.toString() !== req.user.id &&
      appointment.doctorId._id.toString() !== req.user.id
    ) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to access this appointment'
      });
    }

    res.status(200).json({
      success: true,
      appointment
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Update appointment status
// @route   PUT /api/appointments/:id
// @access  Private/Doctor or Receptionist
exports.updateAppointment = async (req, res) => {
  try {
    let appointment = await Appointment.findById(req.params.id);

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found'
      });
    }

    // Check authorization
    if (
      req.user.role !== 'receptionist' &&
      appointment.doctorId.toString() !== req.user.id
    ) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this appointment'
      });
    }

    // Update appointment
    appointment = await Appointment.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    )
      .populate('patientId', 'name email phone dateOfBirth gender bloodGroup')
      .populate('doctorId', 'name specialization consultationFee')
      .populate('slotId');

    res.status(200).json({
      success: true,
      appointment
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Cancel appointment
// @route   PUT /api/appointments/:id/cancel
// @access  Private
exports.cancelAppointment = async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id);

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found'
      });
    }

    // Check authorization
    if (
      req.user.role !== 'receptionist' &&
      appointment.patientId.toString() !== req.user.id &&
      appointment.doctorId.toString() !== req.user.id
    ) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to cancel this appointment'
      });
    }

    // Check if appointment is already cancelled or completed
    if (appointment.status === 'cancelled' || appointment.status === 'completed') {
      return res.status(400).json({
        success: false,
        message: `Cannot cancel ${appointment.status} appointment`
      });
    }

    // Update appointment status
    appointment.status = 'cancelled';
    appointment.cancellationReason = req.body.cancellationReason;
    await appointment.save();

    // Free up the slot
    await Slot.findByIdAndUpdate(appointment.slotId, { isBooked: false });

    res.status(200).json({
      success: true,
      message: 'Appointment cancelled successfully',
      appointment
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Delete appointment
// @route   DELETE /api/appointments/:id
// @access  Private/Receptionist
exports.deleteAppointment = async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id);

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found'
      });
    }

    // Free up the slot if appointment was not cancelled
    if (appointment.status !== 'cancelled') {
      await Slot.findByIdAndUpdate(appointment.slotId, { isBooked: false });
    }

    await appointment.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Appointment deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
