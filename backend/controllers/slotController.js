const Slot = require('../models/Slot');
const User = require('../models/User');

// @desc    Create new slot
// @route   POST /api/slots
// @access  Private/Doctor
exports.createSlot = async (req, res) => {
  try {
    const { date, startTime, endTime } = req.body;

    // Verify the user is a doctor
    if (req.user.role !== 'doctor') {
      return res.status(403).json({
        success: false,
        message: 'Only doctors can create slots'
      });
    }

    // Check if slot already exists
    const existingSlot = await Slot.findOne({
      doctorId: req.user.id,
      date,
      startTime,
      endTime
    });

    if (existingSlot) {
      return res.status(400).json({
        success: false,
        message: 'Slot already exists for this time'
      });
    }

    // Create slot
    const slot = await Slot.create({
      doctorId: req.user.id,
      date,
      startTime,
      endTime
    });

    res.status(201).json({
      success: true,
      slot
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Create multiple slots
// @route   POST /api/slots/bulk
// @access  Private/Doctor
exports.createBulkSlots = async (req, res) => {
  try {
    const { slots } = req.body;

    if (!Array.isArray(slots) || slots.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Please provide an array of slots'
      });
    }

    // Add doctorId to each slot
    const slotsWithDoctor = slots.map(slot => ({
      ...slot,
      doctorId: req.user.id
    }));

    // Create slots
    const createdSlots = await Slot.insertMany(slotsWithDoctor, { ordered: false });

    res.status(201).json({
      success: true,
      count: createdSlots.length,
      slots: createdSlots
    });
  } catch (error) {
    // Handle duplicate key errors
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'Some slots already exist. Duplicates were skipped.',
        created: error.insertedDocs?.length || 0
      });
    }
    
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get all slots
// @route   GET /api/slots
// @access  Public
exports.getAllSlots = async (req, res) => {
  try {
    const { doctorId, date, isBooked, isAvailable } = req.query;

    let query = {};

    if (doctorId) {
      query.doctorId = doctorId;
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

    if (isBooked !== undefined) {
      query.isBooked = isBooked === 'true';
    }

    if (isAvailable !== undefined) {
      query.isAvailable = isAvailable === 'true';
    }

    const slots = await Slot.find(query)
    .populate('doctorId', 'name specialization consultationFee qualification experience phone clinicAddress clinicLocation')
    .sort({ date: 1, startTime: 1 });

    res.status(200).json({
      success: true,
      count: slots.length,
      slots
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get doctor's slots
// @route   GET /api/slots/my-slots
// @access  Private/Doctor
exports.getMySlots = async (req, res) => {
  try {
    const { date, isBooked } = req.query;

    let query = { doctorId: req.user.id };

    if (date) {
      const startDate = new Date(date);
      const endDate = new Date(date);
      endDate.setDate(endDate.getDate() + 1);
      
      query.date = {
        $gte: startDate,
        $lt: endDate
      };
    }

    if (isBooked !== undefined) {
      query.isBooked = isBooked === 'true';
    }

    const slots = await Slot.find(query).sort({ date: 1, startTime: 1 });

    res.status(200).json({
      success: true,
      count: slots.length,
      slots
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Update slot
// @route   PUT /api/slots/:id
// @access  Private/Doctor
exports.updateSlot = async (req, res) => {
  try {
    let slot = await Slot.findById(req.params.id);

    if (!slot) {
      return res.status(404).json({
        success: false,
        message: 'Slot not found'
      });
    }

    // Check if user is the doctor who owns this slot or a receptionist
    if (slot.doctorId.toString() !== req.user.id && req.user.role !== 'receptionist') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this slot'
      });
    }

    // Prevent updating if slot is already booked
    if (slot.isBooked && req.body.date) {
      return res.status(400).json({
        success: false,
        message: 'Cannot modify booked slot'
      });
    }

    slot = await Slot.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    res.status(200).json({
      success: true,
      slot
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Delete slot
// @route   DELETE /api/slots/:id
// @access  Private/Doctor
exports.deleteSlot = async (req, res) => {
  try {
    const slot = await Slot.findById(req.params.id);

    if (!slot) {
      return res.status(404).json({
        success: false,
        message: 'Slot not found'
      });
    }

    // Check if user is the doctor who owns this slot or a receptionist
    if (slot.doctorId.toString() !== req.user.id && req.user.role !== 'receptionist') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this slot'
      });
    }

    // Prevent deleting if slot is booked
    if (slot.isBooked) {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete a booked slot. Cancel the appointment first.'
      });
    }

    await slot.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Slot deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
