import { useEffect, useState } from 'react';
import { recordAPI } from '../../utils/api';
import { toast } from 'react-toastify';
import { FileText, Calendar, User, X } from 'lucide-react';
import Loading from '../../components/Loading';
import { formatDate } from '../../utils/helpers';

const MedicalRecords = () => {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);

  useEffect(() => {
    loadRecords();
  }, []);

  const loadRecords = async () => {
    setLoading(true);
    try {
      const response = await recordAPI.getMyRecords();
      setRecords(response.data.records);
    } catch (error) {
      toast.error('Failed to load medical records');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <Loading />;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-3xl font-display font-bold text-gray-900 mb-8">
          My Medical Records
        </h1>

        {records.length === 0 ? (
          <div className="card text-center py-12">
            <FileText className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500">No medical records found</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {records.map(record => (
              <div
                key={record._id}
                className="card hover:shadow-lg transition-shadow cursor-pointer"
                onClick={() => {
                  setSelectedRecord(record);
                  setShowDetailsModal(true);
                }}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4 flex-1">
                    <div className="flex-shrink-0">
                      <div className="w-14 h-14 bg-purple-100 rounded-full flex items-center justify-center">
                        <FileText className="h-7 w-7 text-purple-600" />
                      </div>
                    </div>
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-gray-900 mb-1">
                        Dr. {record.doctorId?.name}
                      </h3>
                      <div className="flex items-center space-x-4 text-sm text-gray-600">
                        <span className="flex items-center">
                          <Calendar className="h-4 w-4 mr-1" />
                          {formatDate(record.visitDate)}
                        </span>
                        <span className="flex items-center">
                          <User className="h-4 w-4 mr-1" />
                          {record.doctorId?.specialization}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium text-gray-900">
                      {record.diagnosis}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Details Modal */}
      {showDetailsModal && selectedRecord && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-white rounded-xl max-w-4xl w-full my-8">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-900">
                  Medical Record Details
                </h2>
                <button
                  onClick={() => setShowDetailsModal(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="h-6 w-6" />
                </button>
              </div>

              <div className="space-y-6">
                <div className="grid grid-cols-2 gap-4 pb-4 border-b">
                  <div>
                    <label className="block text-sm font-medium text-gray-600 mb-1">
                      Doctor
                    </label>
                    <p className="text-gray-900 font-semibold">
                      Dr. {selectedRecord.doctorId?.name}
                    </p>
                    <p className="text-sm text-gray-600">
                      {selectedRecord.doctorId?.specialization}
                    </p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-600 mb-1">
                      Visit Date
                    </label>
                    <p className="text-gray-900">{formatDate(selectedRecord.visitDate)}</p>
                  </div>
                </div>

                {selectedRecord.vitalSigns && (
                  <div className="pb-4 border-b">
                    <h3 className="font-semibold text-gray-900 mb-3">Vital Signs</h3>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                      {selectedRecord.vitalSigns.bloodPressure && (
                        <div>
                          <p className="text-sm text-gray-600">Blood Pressure</p>
                          <p className="font-medium">{selectedRecord.vitalSigns.bloodPressure}</p>
                        </div>
                      )}
                      {selectedRecord.vitalSigns.temperature && (
                        <div>
                          <p className="text-sm text-gray-600">Temperature</p>
                          <p className="font-medium">{selectedRecord.vitalSigns.temperature}°F</p>
                        </div>
                      )}
                      {selectedRecord.vitalSigns.heartRate && (
                        <div>
                          <p className="text-sm text-gray-600">Heart Rate</p>
                          <p className="font-medium">{selectedRecord.vitalSigns.heartRate} bpm</p>
                        </div>
                      )}
                      {selectedRecord.vitalSigns.weight && (
                        <div>
                          <p className="text-sm text-gray-600">Weight</p>
                          <p className="font-medium">{selectedRecord.vitalSigns.weight} kg</p>
                        </div>
                      )}
                      {selectedRecord.vitalSigns.height && (
                        <div>
                          <p className="text-sm text-gray-600">Height</p>
                          <p className="font-medium">{selectedRecord.vitalSigns.height} cm</p>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                <div className="pb-4 border-b">
                  <h3 className="font-semibold text-gray-900 mb-2">Symptoms</h3>
                  <p className="text-gray-700">{selectedRecord.symptoms}</p>
                </div>

                <div className="pb-4 border-b">
                  <h3 className="font-semibold text-gray-900 mb-2">Diagnosis</h3>
                  <p className="text-gray-700">{selectedRecord.diagnosis}</p>
                </div>

                {selectedRecord.prescription && selectedRecord.prescription.length > 0 && (
                  <div className="pb-4 border-b">
                    <h3 className="font-semibold text-gray-900 mb-3">Prescription</h3>
                    <div className="space-y-3">
                      {selectedRecord.prescription.map((med, index) => (
                        <div key={index} className="bg-gray-50 p-4 rounded-lg">
                          <p className="font-semibold text-gray-900">{med.medicine}</p>
                          <div className="grid grid-cols-2 gap-4 mt-2 text-sm">
                            <div>
                              <span className="text-gray-600">Dosage:</span>{' '}
                              <span className="text-gray-900">{med.dosage}</span>
                            </div>
                            <div>
                              <span className="text-gray-600">Duration:</span>{' '}
                              <span className="text-gray-900">{med.duration}</span>
                            </div>
                          </div>
                          {med.instructions && (
                            <p className="text-sm text-gray-600 mt-2">
                              <span className="font-medium">Instructions:</span> {med.instructions}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {selectedRecord.labTests && selectedRecord.labTests.length > 0 && (
                  <div className="pb-4 border-b">
                    <h3 className="font-semibold text-gray-900 mb-3">Lab Tests</h3>
                    <div className="space-y-2">
                      {selectedRecord.labTests.map((test, index) => (
                        <div key={index} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                          <span className="text-gray-900">{test.testName}</span>
                          {test.result && (
                            <span className="text-sm text-gray-600">{test.result}</span>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {selectedRecord.notes && (
                  <div className="pb-4 border-b">
                    <h3 className="font-semibold text-gray-900 mb-2">Additional Notes</h3>
                    <p className="text-gray-700">{selectedRecord.notes}</p>
                  </div>
                )}

                {selectedRecord.followUpDate && (
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-2">Follow-up Date</h3>
                    <p className="text-gray-700">{formatDate(selectedRecord.followUpDate)}</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MedicalRecords;
