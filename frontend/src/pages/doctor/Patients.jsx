import { useEffect, useState } from 'react';
import { appointmentAPI, recordAPI } from '../../utils/api';
import { toast } from 'react-toastify';
import { User, Calendar, FileText, Phone, Mail, Heart, Droplet, X } from 'lucide-react';
import Loading from '../../components/Loading';
import { formatDate, calculateAge } from '../../utils/helpers';

const Patients = () => {
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [patientAppointments, setPatientAppointments] = useState([]);
  const [patientRecords, setPatientRecords] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    loadPatients();
  }, []);

  const loadPatients = async () => {
    setLoading(true);
    try {
      // Get all appointments for this doctor
      const appointmentsRes = await appointmentAPI.getDoctorAppointments();
      
      // Extract unique patients
      const uniquePatients = [];
      const patientIds = new Set();
      
      appointmentsRes.data.appointments.forEach(appointment => {
        if (appointment.patientId && !patientIds.has(appointment.patientId._id)) {
          patientIds.add(appointment.patientId._id);
          uniquePatients.push({
            ...appointment.patientId,
            lastVisit: appointment.date,
            appointmentCount: appointmentsRes.data.appointments.filter(
              a => a.patientId?._id === appointment.patientId._id
            ).length
          });
        }
      });

      // Sort by last visit date
      uniquePatients.sort((a, b) => new Date(b.lastVisit) - new Date(a.lastVisit));
      
      setPatients(uniquePatients);
    } catch (error) {
      toast.error('Failed to load patients');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const loadPatientDetails = async (patientId) => {
    try {
      // Load appointments
      const appointmentsRes = await appointmentAPI.getDoctorAppointments({ 
        patientId 
      });
      setPatientAppointments(appointmentsRes.data.appointments);

      // Load medical records
      const recordsRes = await recordAPI.getDoctorRecords({ patientId });
      setPatientRecords(recordsRes.data.records);
    } catch (error) {
      toast.error('Failed to load patient details');
      console.error(error);
    }
  };

  const handleViewPatient = (patient) => {
    setSelectedPatient(patient);
    loadPatientDetails(patient._id);
    setShowDetailsModal(true);
  };

  const filteredPatients = patients.filter(patient =>
    patient.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    patient.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    patient.phone?.includes(searchTerm)
  );

  if (loading) return <Loading />;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-display font-bold text-gray-900 mb-2">
            My Patients
          </h1>
          <p className="text-gray-600">
            View and manage your patient records
          </p>
        </div>

        {/* Search Bar */}
        <div className="card mb-6">
          <input
            type="text"
            placeholder="Search by name, email, or phone..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="input-field"
          />
        </div>

        {/* Patients Grid */}
        {filteredPatients.length === 0 ? (
          <div className="card text-center py-12">
            <User className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500">
              {searchTerm ? 'No patients found matching your search' : 'No patients yet'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredPatients.map(patient => (
              <div
                key={patient._id}
                className="card hover:shadow-xl transition-all cursor-pointer"
                onClick={() => handleViewPatient(patient)}
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    <div className="w-14 h-14 bg-medical-light rounded-full flex items-center justify-center">
                      <User className="h-7 w-7 text-medical" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">
                        {patient.name}
                      </h3>
                      <p className="text-sm text-gray-600">
                        {patient.gender && patient.dateOfBirth && (
                          <>
                            {patient.gender.charAt(0).toUpperCase() + patient.gender.slice(1)}, {calculateAge(patient.dateOfBirth)} years
                          </>
                        )}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="space-y-2 mb-4">
                  <div className="flex items-center text-sm text-gray-600">
                    <Phone className="h-4 w-4 mr-2 text-gray-400" />
                    {patient.phone}
                  </div>
                  <div className="flex items-center text-sm text-gray-600">
                    <Mail className="h-4 w-4 mr-2 text-gray-400" />
                    {patient.email}
                  </div>
                  {patient.bloodGroup && (
                    <div className="flex items-center text-sm text-gray-600">
                      <Droplet className="h-4 w-4 mr-2 text-red-500" />
                      Blood Group: <span className="font-semibold ml-1">{patient.bloodGroup}</span>
                    </div>
                  )}
                </div>

                <div className="pt-4 border-t border-gray-200 flex items-center justify-between text-sm">
                  <div className="flex items-center text-gray-600">
                    <Calendar className="h-4 w-4 mr-1" />
                    Last Visit: {formatDate(patient.lastVisit)}
                  </div>
                  <span className="bg-medical-light text-medical px-2 py-1 rounded-full text-xs font-medium">
                    {patient.appointmentCount} visits
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Patient Details Modal */}
      {showDetailsModal && selectedPatient && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-white rounded-xl max-w-6xl w-full my-8">
            <div className="p-6">
              {/* Header */}
              <div className="flex justify-between items-start mb-6 pb-4 border-b">
                <div className="flex items-center space-x-4">
                  <div className="w-16 h-16 bg-medical-light rounded-full flex items-center justify-center">
                    <User className="h-8 w-8 text-medical" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold text-gray-900">
                      {selectedPatient.name}
                    </h2>
                    <div className="flex items-center space-x-4 mt-1">
                      <span className="text-gray-600">
                        {selectedPatient.gender && 
                          selectedPatient.gender.charAt(0).toUpperCase() + selectedPatient.gender.slice(1)
                        }
                        {selectedPatient.dateOfBirth && 
                          `, ${calculateAge(selectedPatient.dateOfBirth)} years`
                        }
                      </span>
                      {selectedPatient.bloodGroup && (
                        <span className="flex items-center text-red-600 font-semibold">
                          <Droplet className="h-4 w-4 mr-1" />
                          {selectedPatient.bloodGroup}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => setShowDetailsModal(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="h-6 w-6" />
                </button>
              </div>

              {/* Contact Information */}
              <div className="mb-6 p-4 bg-gray-50 rounded-lg">
                <h3 className="text-lg font-semibold text-gray-900 mb-3">Contact Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex items-center text-gray-700">
                    <Phone className="h-5 w-5 mr-2 text-gray-400" />
                    <span>{selectedPatient.phone}</span>
                  </div>
                  <div className="flex items-center text-gray-700">
                    <Mail className="h-5 w-5 mr-2 text-gray-400" />
                    <span>{selectedPatient.email}</span>
                  </div>
                  {selectedPatient.address && (
                    <div className="col-span-2 flex items-start text-gray-700">
                      <User className="h-5 w-5 mr-2 text-gray-400 mt-0.5" />
                      <span>{selectedPatient.address}</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Appointment History */}
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                      <Calendar className="h-5 w-5 mr-2" />
                      Appointment History ({patientAppointments.length})
                    </h3>
                  </div>
                  
                  {patientAppointments.length === 0 ? (
                    <p className="text-gray-500 text-center py-8">No appointments</p>
                  ) : (
                    <div className="space-y-3 max-h-96 overflow-y-auto">
                      {patientAppointments.map(appointment => (
                        <div
                          key={appointment._id}
                          className="p-4 bg-gray-50 rounded-lg"
                        >
                          <div className="flex items-center justify-between mb-2">
                            <span className="font-semibold text-gray-900">
                              {formatDate(appointment.date)}
                            </span>
                            <span className={`badge badge-${appointment.status} text-xs`}>
                              {appointment.status}
                            </span>
                          </div>
                          <p className="text-sm text-gray-600 mb-1">
                            <strong>Time:</strong> {appointment.startTime} - {appointment.endTime}
                          </p>
                          <p className="text-sm text-gray-600">
                            <strong>Reason:</strong> {appointment.reason}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Medical Records */}
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                      <FileText className="h-5 w-5 mr-2" />
                      Medical Records ({patientRecords.length})
                    </h3>
                  </div>
                  
                  {patientRecords.length === 0 ? (
                    <p className="text-gray-500 text-center py-8">No medical records</p>
                  ) : (
                    <div className="space-y-3 max-h-96 overflow-y-auto">
                      {patientRecords.map(record => (
                        <div
                          key={record._id}
                          className="p-4 bg-purple-50 rounded-lg border border-purple-100"
                        >
                          <div className="mb-2">
                            <span className="font-semibold text-gray-900">
                              {formatDate(record.visitDate)}
                            </span>
                          </div>
                          <p className="text-sm text-gray-700 mb-1">
                            <strong>Diagnosis:</strong> {record.diagnosis}
                          </p>
                          <p className="text-sm text-gray-600">
                            <strong>Symptoms:</strong> {record.symptoms}
                          </p>
                          {record.prescription && record.prescription.length > 0 && (
                            <div className="mt-2 pt-2 border-t border-purple-200">
                              <p className="text-xs text-gray-600 font-semibold mb-1">
                                Prescribed:
                              </p>
                              <ul className="text-xs text-gray-600 space-y-1">
                                {record.prescription.map((med, idx) => (
                                  <li key={idx}>• {med.medicine} - {med.dosage}</li>
                                ))}
                              </ul>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Patients;