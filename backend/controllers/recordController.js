const PatientRecord = require('../models/PatientRecord');
const User = require('../models/User');

// @desc    Create patient record
// @route   POST /api/records
// @access  Private/Doctor
exports.createRecord = async (req, res) => {
  try {
    const { patientId, appointmentId, symptoms, diagnosis, prescription, labTests, vitalSigns, notes, followUpDate } = req.body;

    // Verify patient exists
    const patient = await User.findById(patientId);
    if (!patient || patient.role !== 'patient') {
      return res.status(404).json({
        success: false,
        message: 'Patient not found'
      });
    }

    // Create record
    const record = await PatientRecord.create({
      patientId,
      doctorId: req.user.id,
      appointmentId,
      symptoms,
      diagnosis,
      prescription,
      labTests,
      vitalSigns,
      notes,
      followUpDate
    });

    const populatedRecord = await PatientRecord.findById(record._id)
      .populate('patientId', 'name email phone dateOfBirth gender bloodGroup')
      .populate('doctorId', 'name specialization');

    res.status(201).json({
      success: true,
      record: populatedRecord
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get all records (Receptionist only)
// @route   GET /api/records
// @access  Private/Receptionist
exports.getAllRecords = async (req, res) => {
  try {
    const { patientId, doctorId } = req.query;

    let query = {};

    if (patientId) {
      query.patientId = patientId;
    }

    if (doctorId) {
      query.doctorId = doctorId;
    }

    const records = await PatientRecord.find(query)
      .populate('patientId', 'name email phone dateOfBirth gender bloodGroup')
      .populate('doctorId', 'name specialization')
      .sort({ visitDate: -1 });

    res.status(200).json({
      success: true,
      count: records.length,
      records
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get patient's own records
// @route   GET /api/records/my-records
// @access  Private/Patient
exports.getMyRecords = async (req, res) => {
  try {
    const records = await PatientRecord.find({ patientId: req.user.id })
      .populate('doctorId', 'name specialization')
      .sort({ visitDate: -1 });

    res.status(200).json({
      success: true,
      count: records.length,
      records
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get records for doctor's patients
// @route   GET /api/records/doctor-records
// @access  Private/Doctor
exports.getDoctorRecords = async (req, res) => {
  try {
    const { patientId } = req.query;

    let query = { doctorId: req.user.id };

    if (patientId) {
      query.patientId = patientId;
    }

    const records = await PatientRecord.find(query)
      .populate('patientId', 'name email phone dateOfBirth gender bloodGroup')
      .sort({ visitDate: -1 });

    res.status(200).json({
      success: true,
      count: records.length,
      records
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get single record
// @route   GET /api/records/:id
// @access  Private
exports.getRecord = async (req, res) => {
  try {
    const record = await PatientRecord.findById(req.params.id)
      .populate('patientId', 'name email phone dateOfBirth gender bloodGroup')
      .populate('doctorId', 'name specialization');

    if (!record) {
      return res.status(404).json({
        success: false,
        message: 'Record not found'
      });
    }

    // Check authorization
    if (
      req.user.role !== 'receptionist' &&
      record.patientId._id.toString() !== req.user.id &&
      record.doctorId._id.toString() !== req.user.id
    ) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to access this record'
      });
    }

    res.status(200).json({
      success: true,
      record
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Update record
// @route   PUT /api/records/:id
// @access  Private/Doctor
exports.updateRecord = async (req, res) => {
  try {
    let record = await PatientRecord.findById(req.params.id);

    if (!record) {
      return res.status(404).json({
        success: false,
        message: 'Record not found'
      });
    }

    // Check if user is the doctor who created this record or a receptionist
    if (record.doctorId.toString() !== req.user.id && req.user.role !== 'receptionist') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this record'
      });
    }

    record = await PatientRecord.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    )
      .populate('patientId', 'name email phone dateOfBirth gender bloodGroup')
      .populate('doctorId', 'name specialization');

    res.status(200).json({
      success: true,
      record
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Delete record
// @route   DELETE /api/records/:id
// @access  Private/Receptionist
exports.deleteRecord = async (req, res) => {
  try {
    const record = await PatientRecord.findById(req.params.id);

    if (!record) {
      return res.status(404).json({
        success: false,
        message: 'Record not found'
      });
    }

    await record.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Record deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
