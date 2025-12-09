import { useEffect, useState } from 'react';
import { appointmentAPI } from '../../utils/api';
import { toast } from 'react-toastify';
import { 
  Calendar, Clock, User, MapPin, Phone, Mail, 
  Stethoscope, DollarSign, AlertCircle, X, XCircle,
  CheckCircle, Navigation, Bell,
} from 'lucide-react';
import Loading from '../../components/Loading';
import { formatDate, formatTime } from '../../utils/helpers';

const TodayAppointments = () => {
  const [todayAppointments, setTodayAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [showCancelModal, setShowCancelModal] = useState(false);

  useEffect(() => {
    loadTodayAppointments();
    // Refresh every 5 minutes
    const interval = setInterval(loadTodayAppointments, 300000);
    return () => clearInterval(interval);
  }, []);

  const loadTodayAppointments = async () => {
    setLoading(true);
    try {
      const response = await appointmentAPI.getMyAppointments();
      
      // Filter for today's appointments
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);
      
      const todaysAppts = response.data.appointments.filter(apt => {
        const aptDate = new Date(apt.date);
        aptDate.setHours(0, 0, 0, 0);
        return aptDate.getTime() === today.getTime();
      });

      // Sort by time
      todaysAppts.sort((a, b) => {
        return a.startTime.localeCompare(b.startTime);
      });

      setTodayAppointments(todaysAppts);
    } catch (error) {
      toast.error('Failed to load appointments');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleCancelAppointment = async (appointmentId) => {
    try {
      await appointmentAPI.cancel(appointmentId, 'Cancelled by patient');
      toast.success('Appointment cancelled successfully');
      setShowCancelModal(false);
      setSelectedAppointment(null);
      loadTodayAppointments();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to cancel appointment');
    }
  };

  const getTimeStatus = (appointment) => {
    const now = new Date();
    const [hours, minutes] = appointment.startTime.split(':');
    const appointmentTime = new Date();
    appointmentTime.setHours(parseInt(hours), parseInt(minutes), 0);

    const diffMinutes = Math.floor((appointmentTime - now) / 60000);

    if (diffMinutes < -30) {
      return { status: 'past', message: 'Appointment time has passed', color: 'gray' };
    } else if (diffMinutes < 0) {
      return { status: 'ongoing', message: 'Appointment in progress', color: 'green' };
    } else if (diffMinutes < 30) {
      return { status: 'soon', message: `Starting in ${diffMinutes} minutes`, color: 'red' };
    } else if (diffMinutes < 60) {
      return { status: 'upcoming', message: `Starting in ${diffMinutes} minutes`, color: 'yellow' };
    } else {
      const hours = Math.floor(diffMinutes / 60);
      return { status: 'later', message: `Starting in ${hours} hour${hours > 1 ? 's' : ''}`, color: 'blue' };
    }
  };

  if (loading) return <Loading />;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center space-x-3 mb-2">
            <Calendar className="h-8 w-8 text-medical" />
            <h1 className="text-3xl font-display font-bold text-gray-900">
              Today's Appointments
            </h1>
          </div>
          <p className="text-gray-600 flex items-center space-x-2">
            <Clock className="h-4 w-4" />
            <span>{formatDate(new Date())}</span>
          </p>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="card bg-gradient-to-br from-blue-500 to-blue-600 text-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm opacity-90">Total Today</p>
                <p className="text-3xl font-bold">{todayAppointments.length}</p>
              </div>
              <Calendar className="h-10 w-10 opacity-80" />
            </div>
          </div>

          <div className="card bg-gradient-to-br from-yellow-500 to-yellow-600 text-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm opacity-90">Pending</p>
                <p className="text-3xl font-bold">
                  {todayAppointments.filter(a => a.status === 'pending').length}
                </p>
              </div>
              <AlertCircle className="h-10 w-10 opacity-80" />
            </div>
          </div>

          <div className="card bg-gradient-to-br from-green-500 to-green-600 text-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm opacity-90">Confirmed</p>
                <p className="text-3xl font-bold">
                  {todayAppointments.filter(a => a.status === 'confirmed').length}
                </p>
              </div>
              <CheckCircle className="h-10 w-10 opacity-80" />
            </div>
          </div>

          <div className="card bg-gradient-to-br from-purple-500 to-purple-600 text-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm opacity-90">Completed</p>
                <p className="text-3xl font-bold">
                  {todayAppointments.filter(a => a.status === 'completed').length}
                </p>
              </div>
              <CheckCircle className="h-10 w-10 opacity-80" />
            </div>
          </div>
        </div>

        {/* Appointments List */}
        {todayAppointments.length === 0 ? (
          <div className="card text-center py-16">
            <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <Calendar className="h-12 w-12 text-gray-400" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              No Appointments Today
            </h3>
            <p className="text-gray-600 mb-6">
              You don't have any appointments scheduled for today.
            </p>
            <button
              onClick={() => window.location.href = '/doctors'}
              className="btn-primary"
            >
              Book an Appointment
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            {todayAppointments.map(appointment => {
              const timeStatus = getTimeStatus(appointment);
              
              return (
                <div
                  key={appointment._id}
                  className="card hover:shadow-2xl transition-all border-l-4 border-medical"
                >
                  <div className="flex flex-col lg:flex-row gap-6">
                    {/* Left Section - Time & Status */}
                    <div className="lg:w-48 flex-shrink-0">
                      <div className="text-center lg:text-left">
                        <div className="inline-flex items-center justify-center w-16 h-16 bg-medical-light rounded-full mb-3">
                          <Clock className="h-8 w-8 text-medical" />
                        </div>
                        <div className="mb-3">
                          <p className="text-3xl font-bold text-gray-900">
                            {appointment.startTime}
                          </p>
                          <p className="text-sm text-gray-600">
                            to {appointment.endTime}
                          </p>
                        </div>

                        {/* Time Status Badge */}
                        <div className={`inline-block px-3 py-1 rounded-full text-sm font-semibold ${
                          timeStatus.color === 'red' ? 'bg-red-100 text-red-800' :
                          timeStatus.color === 'yellow' ? 'bg-yellow-100 text-yellow-800' :
                          timeStatus.color === 'green' ? 'bg-green-100 text-green-800' :
                          timeStatus.color === 'blue' ? 'bg-blue-100 text-blue-800' :
                          'bg-gray-100 text-gray-800'
                        }`}>
                          {timeStatus.message}
                        </div>

                        {/* Appointment Status */}
                        <div className="mt-3">
                          <span className={`badge ${
                            appointment.status === 'confirmed' ? 'badge-confirmed' :
                            appointment.status === 'pending' ? 'badge-pending' :
                            appointment.status === 'completed' ? 'badge-completed' :
                            'badge-cancelled'
                          }`}>
                            {appointment.status.charAt(0).toUpperCase() + appointment.status.slice(1)}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Middle Section - Doctor Info */}
                    <div className="flex-1">
                      <div className="mb-4">
                        <h3 className="text-2xl font-bold text-gray-900 mb-1">
                          Dr. {appointment.doctorId?.name}
                        </h3>
                        <p className="text-medical font-semibold flex items-center">
                          <Stethoscope className="h-4 w-4 mr-2" />
                          {appointment.doctorId?.specialization}
                        </p>
                      </div>

                      {/* Doctor Details Grid */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                        <div className="flex items-center text-gray-700">
                          <Phone className="h-5 w-5 mr-3 text-gray-400" />
                          <div>
                            <p className="text-xs text-gray-500">Phone</p>
                            <p className="font-semibold">{appointment.doctorId?.phone || '9953905676'}</p>
                          </div>
                        </div>

                        <div className="flex items-center text-gray-700">
                          <DollarSign className="h-5 w-5 mr-3 text-gray-400" />
                          <div>
                            <p className="text-xs text-gray-500">Consultation Fee</p>
                            <p className="font-semibold">₹{appointment.doctorId?.consultationFee}</p>
                          </div>
                        </div>

                        <div className="flex items-center text-gray-700">
                          <User className="h-5 w-5 mr-3 text-gray-400" />
                          <div>
                            <p className="text-xs text-gray-500">Qualification</p>
                            <p className="font-semibold">{appointment.doctorId?.qualification}</p>
                          </div>
                        </div>

                        <div className="flex items-center text-gray-700">
                          <Calendar className="h-5 w-5 mr-3 text-gray-400" />
                          <div>
                            <p className="text-xs text-gray-500">Experience</p>
                            <p className="font-semibold">{appointment.doctorId?.experience} years</p>
                          </div>
                        </div>

                      {appointment.doctorId?.clinicAddress && (
                        <div className="md:col-span-2 p-4 bg-blue-50 rounded-lg border border-blue-200">
                          <div className="flex items-start text-gray-700">
                            <MapPin className="h-5 w-5 mr-3 text-blue-600 flex-shrink-0 mt-1" />
                            <div className="flex-1">
                              <p className="text-xs text-gray-500 mb-1">Clinic Address</p>
                              <p className="font-semibold text-sm text-gray-900 mb-3">{appointment.doctorId.clinicAddress}</p>
                              <button
                                onClick={() => {
                                  const mapUrl = appointment.doctorId?.clinicLocation || 
                                              `https://maps.google.com/?q=${encodeURIComponent(appointment.doctorId?.clinicAddress)}`;
                                  window.open(mapUrl, '_blank');
                                }}
                                className="inline-flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
                              >
                                <MapPin className="h-4 w-4" />
                                <span>Open in Google Maps</span>
                              </button>
                            </div>
                          </div>
                        </div>
                      )}
                      </div>

                      {/* Reason for Visit */}
                      <div className="p-4 bg-yellow-50 rounded-lg border border-yellow-200">
                        <p className="text-sm font-semibold text-gray-700 mb-1 flex items-center">
                          <AlertCircle className="h-4 w-4 mr-2 text-yellow-600" />
                          Reason for Visit
                        </p>
                        <p className="text-gray-800">{appointment.reason}</p>
                      </div>
                    </div>

                    {/* Right Section - Actions */}
                    <div className="lg:w-48 flex-shrink-0 flex flex-col space-y-3">
                      {/* Preparation Checklist */}
                      <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                        <p className="text-sm font-semibold text-blue-900 mb-2 flex items-center">
                          <Bell className="h-4 w-4 mr-2" />
                          Prepare
                        </p>
                        <ul className="text-xs text-blue-800 space-y-1">
                          <li>✓ Bring ID proof</li>
                          <li>✓ Previous reports</li>
                          <li>✓ Insurance card</li>
                          <li>✓ Arrive 10 min early</li>
                        </ul>
                      </div>

                      
                      {/* Actions */}
                      {(appointment.status === 'pending' || appointment.status === 'confirmed') && 
                      timeStatus.status !== 'past' && (
                        <button
                          onClick={() => {
                            setSelectedAppointment(appointment);
                            setShowCancelModal(true);
                          }}
                          className="btn-danger w-full flex items-center justify-center space-x-2"
                        >
                          <XCircle className="h-4 w-4" />
                          <span>Cancel</span>
                        </button>
                      )}
                      {appointment.status === 'cancelled' && (
                        <div className="p-3 bg-red-50 rounded-lg border border-red-200 text-center">
                          <XCircle className="h-6 w-6 text-red-600 mx-auto mb-1" />
                          <p className="text-xs text-red-800 font-semibold">
                            Cancelled
                          </p>
                        </div>
                      )}

                      {appointment.status === 'completed' && (
                        <div className="p-3 bg-green-50 rounded-lg border border-green-200 text-center">
                          <CheckCircle className="h-6 w-6 text-green-600 mx-auto mb-1" />
                          <p className="text-xs text-green-800 font-semibold">
                            Completed
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Helpful Tips */}
        {todayAppointments.length > 0 && (
          <div className="mt-8 card bg-gradient-to-r from-blue-50 to-green-50 border-blue-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-3 flex items-center">
              <AlertCircle className="h-5 w-5 mr-2 text-blue-600" />
              Important Reminders
            </h3>
            <ul className="space-y-2 text-sm text-gray-700">
              <li className="flex items-start">
                <span className="text-blue-600 mr-2">•</span>
                <span>Please arrive 10-15 minutes before your scheduled time</span>
              </li>
              <li className="flex items-start">
                <span className="text-blue-600 mr-2">•</span>
                <span>Bring your ID proof and previous medical reports if any</span>
              </li>
              <li className="flex items-start">
                <span className="text-blue-600 mr-2">•</span>
                <span>Wear a mask and maintain social distancing at the clinic</span>
              </li>
              <li className="flex items-start">
                <span className="text-blue-600 mr-2">•</span>
                <span>If you need to cancel, please do so at least 2 hours in advance</span>
              </li>
            </ul>
          </div>
        )}
      </div>

      {/* Cancel Confirmation Modal */}
      {showCancelModal && selectedAppointment && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-md w-full p-6">
            <div className="flex items-center justify-center w-16 h-16 bg-red-100 rounded-full mx-auto mb-4">
              <AlertCircle className="h-8 w-8 text-red-600" />
            </div>
            
            <h3 className="text-xl font-bold text-gray-900 text-center mb-2">
              Cancel Appointment?
            </h3>
            
            <p className="text-gray-600 text-center mb-6">
              Are you sure you want to cancel your appointment with Dr. {selectedAppointment.doctorId?.name} 
              at {selectedAppointment.startTime}?
            </p>

            <div className="flex space-x-3">
              <button
                onClick={() => {
                  setShowCancelModal(false);
                  setSelectedAppointment(null);
                }}
                className="flex-1 btn-secondary"
              >
                Keep Appointment
              </button>
              <button
                onClick={() => handleCancelAppointment(selectedAppointment._id)}
                className="flex-1 btn-danger"
              >
                Yes, Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TodayAppointments;