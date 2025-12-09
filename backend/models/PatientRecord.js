const mongoose = require('mongoose');

const patientRecordSchema = new mongoose.Schema({
  patientId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  doctorId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  appointmentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Appointment'
  },
  visitDate: {
    type: Date,
    required: true,
    default: Date.now
  },
  symptoms: {
    type: String,
    required: true
  },
  diagnosis: {
    type: String,
    required: true
  },
  prescription: [{
    medicine: {
      type: String,
      required: true
    },
    dosage: {
      type: String,
      required: true
    },
    duration: {
      type: String,
      required: true
    },
    instructions: {
      type: String
    }
  }],
  labTests: [{
    testName: String,
    result: String,
    date: Date
  }],
  vitalSigns: {
    bloodPressure: String,
    temperature: String,
    heartRate: String,
    weight: String,
    height: String
  },
  notes: {
    type: String
  },
  followUpDate: {
    type: Date
  }
}, {
  timestamps: true
});

// Index for efficient querying
patientRecordSchema.index({ patientId: 1, visitDate: -1 });
patientRecordSchema.index({ doctorId: 1, visitDate: -1 });

module.exports = mongoose.model('PatientRecord', patientRecordSchema);
