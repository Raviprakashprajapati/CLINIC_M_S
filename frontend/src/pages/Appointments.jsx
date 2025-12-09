import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { appointmentAPI } from '../utils/api';
import { toast } from 'react-toastify';
import { 
  Calendar, Clock, User, X, CheckCircle, XCircle, 
  Filter, Search, Phone, Mail, MapPin, Stethoscope,
  AlertCircle, FileText, ChevronDown
} from 'lucide-react';
import Loading from '../components/Loading';
import { formatDate, formatTime, getStatusBadgeClass } from '../utils/helpers';

const Appointments = () => {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  
  // Filters
  const [statusFilter, setStatusFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [showFilters, setShowFilters] = useState(false);

  // Stats
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    confirmed: 0,
    completed: 0,
    cancelled: 0
  });

  useEffect(() => {
    loadAppointments();
  }, [user]);

  useEffect(() => {
    calculateStats();
  }, [appointments]);

  const loadAppointments = async () => {
    setLoading(true);
    try {
      let response;
      if (user.role === 'patient') {
        response = await appointmentAPI.getMyAppointments();
      } else if (user.role === 'doctor') {
        response = await appointmentAPI.getDoctorAppointments();
      } else if (user.role === 'receptionist') {
        response = await appointmentAPI.getAll();
      }
      setAppointments(response.data.appointments);
    } catch (error) {
      toast.error('Failed to load appointments');
    } finally {
      setLoading(false);
    }
  };

  const calculateStats = () => {
    const newStats = {
      total: appointments.length,
      pending: appointments.filter(a => a.status === 'pending').length,
      confirmed: appointments.filter(a => a.status === 'confirmed').length,
      completed: appointments.filter(a => a.status === 'completed').length,
      cancelled: appointments.filter(a => a.status === 'cancelled').length
    };
    setStats(newStats);
  };

  const handleCancelAppointment = async (appointmentId) => {
    if (!window.confirm('Are you sure you want to cancel this appointment?')) {
      return;
    }

    try {
      await appointmentAPI.cancel(appointmentId, 'Cancelled by user');
      toast.success('Appointment cancelled successfully');
      loadAppointments();
      setShowDetailsModal(false);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to cancel appointment');
    }
  };

  const handleUpdateStatus = async (appointmentId, status) => {
    try {
      await appointmentAPI.update(appointmentId, { status });
      toast.success(`Appointment ${status} successfully`);
      loadAppointments();
    } catch (error) {
      toast.error('Failed to update appointment status');
    }
  };

  // Filter logic
  const getFilteredAppointments = () => {
    let filtered = appointments;

    // Status filter
    if (statusFilter !== 'all') {
      filtered = filtered.filter(apt => apt.status === statusFilter);
    }

    // Date filter
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    if (dateFilter === 'today') {
      filtered = filtered.filter(apt => {
        const aptDate = new Date(apt.date);
        aptDate.setHours(0, 0, 0, 0);
        return aptDate.getTime() === today.getTime();
      });
    } else if (dateFilter === 'upcoming') {
      filtered = filtered.filter(apt => new Date(apt.date) >= today);
    } else if (dateFilter === 'past') {
      filtered = filtered.filter(apt => new Date(apt.date) < today);
    } else if (dateFilter === 'week') {
      const weekFromNow = new Date(today);
      weekFromNow.setDate(weekFromNow.getDate() + 7);
      filtered = filtered.filter(apt => {
        const aptDate = new Date(apt.date);
        return aptDate >= today && aptDate <= weekFromNow;
      });
    }

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(apt => {
        const searchLower = searchTerm.toLowerCase();
        const doctorName = apt.doctorId?.name?.toLowerCase() || '';
        const patientName = apt.patientId?.name?.toLowerCase() || '';
        const reason = apt.reason?.toLowerCase() || '';
        
        return doctorName.includes(searchLower) || 
               patientName.includes(searchLower) || 
               reason.includes(searchLower);
      });
    }

    return filtered;
  };

  const filteredAppointments = getFilteredAppointments();

  if (loading) return <Loading />;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-display font-bold text-gray-900 mb-2">
            {user.role === 'patient' && 'My Appointments'}
            {user.role === 'doctor' && 'Appointments'}
            {user.role === 'receptionist' && 'All Appointments'}
          </h1>
          <p className="text-gray-600">
            {user.role === 'patient' && 'View and manage your appointments'}
            {user.role === 'doctor' && 'Manage patient appointments and schedules'}
            {user.role === 'receptionist' && 'Monitor and manage all clinic appointments'}
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
          <StatCard
            label="Total"
            value={stats.total}
            color="blue"
            icon={Calendar}
          />
          <StatCard
            label="Pending"
            value={stats.pending}
            color="yellow"
            icon={AlertCircle}
          />
          <StatCard
            label="Confirmed"
            value={stats.confirmed}
            color="green"
            icon={CheckCircle}
          />
          <StatCard
            label="Completed"
            value={stats.completed}
            color="purple"
            icon={FileText}
          />
          <StatCard
            label="Cancelled"
            value={stats.cancelled}
            color="red"
            icon={XCircle}
          />
        </div>

        {/* Filters Section */}
        <div className="card mb-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            {/* Search */}
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search by doctor, patient, or reason..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="input-field pl-10 w-full"
              />
            </div>

            {/* Filter Toggle Button */}
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="btn-secondary flex items-center space-x-2"
            >
              <Filter className="h-4 w-4" />
              <span>Filters</span>
              <ChevronDown className={`h-4 w-4 transition-transform ${showFilters ? 'rotate-180' : ''}`} />
            </button>
          </div>

          {/* Expandable Filters */}
          {showFilters && (
            <div className="mt-4 pt-4 border-t border-gray-200 grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Status Filter */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Status
                </label>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="input-field"
                >
                  <option value="all">All Status</option>
                  <option value="pending">Pending</option>
                  <option value="confirmed">Confirmed</option>
                  <option value="completed">Completed</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>

              {/* Date Filter */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Date Range
                </label>
                <select
                  value={dateFilter}
                  onChange={(e) => setDateFilter(e.target.value)}
                  className="input-field"
                >
                  <option value="all">All Dates</option>
                  <option value="today">Today</option>
                  <option value="week">This Week</option>
                  <option value="upcoming">Upcoming</option>
                  <option value="past">Past</option>
                </select>
              </div>
            </div>
          )}

          {/* Active Filters Display */}
          {(statusFilter !== 'all' || dateFilter !== 'all' || searchTerm) && (
            <div className="mt-4 pt-4 border-t border-gray-200 flex flex-wrap items-center gap-2">
              <span className="text-sm text-gray-600">Active filters:</span>
              {statusFilter !== 'all' && (
                <span className="badge bg-blue-100 text-blue-800">
                  Status: {statusFilter}
                  <button
                    onClick={() => setStatusFilter('all')}
                    className="ml-2 hover:text-blue-900"
                  >
                    ×
                  </button>
                </span>
              )}
              {dateFilter !== 'all' && (
                <span className="badge bg-blue-100 text-blue-800">
                  Date: {dateFilter}
                  <button
                    onClick={() => setDateFilter('all')}
                    className="ml-2 hover:text-blue-900"
                  >
                    ×
                  </button>
                </span>
              )}
              {searchTerm && (
                <span className="badge bg-blue-100 text-blue-800">
                  Search: "{searchTerm}"
                  <button
                    onClick={() => setSearchTerm('')}
                    className="ml-2 hover:text-blue-900"
                  >
                    ×
                  </button>
                </span>
              )}
              <button
                onClick={() => {
                  setStatusFilter('all');
                  setDateFilter('all');
                  setSearchTerm('');
                }}
                className="text-sm text-medical hover:underline"
              >
                Clear all
              </button>
            </div>
          )}
        </div>

        {/* Results Count */}
        <div className="mb-4 text-sm text-gray-600">
          Showing {filteredAppointments.length} of {appointments.length} appointments
        </div>

        {/* Appointments List */}
        {filteredAppointments.length === 0 ? (
          <div className="card text-center py-12">
            <Calendar className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500 text-lg font-medium mb-2">No appointments found</p>
            <p className="text-gray-400 text-sm">
              {searchTerm || statusFilter !== 'all' || dateFilter !== 'all'
                ? 'Try adjusting your filters'
                : 'You don\'t have any appointments yet'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {filteredAppointments.map(appointment => (
              <AppointmentCard
                key={appointment._id}
                appointment={appointment}
                userRole={user.role}
                onViewDetails={() => {
                  setSelectedAppointment(appointment);
                  setShowDetailsModal(true);
                }}
                onUpdateStatus={handleUpdateStatus}
              />
            ))}
          </div>
        )}
      </div>

      {/* Details Modal */}
      {showDetailsModal && selectedAppointment && (
        <AppointmentDetailsModal
          appointment={selectedAppointment}
          userRole={user.role}
          onClose={() => setShowDetailsModal(false)}
          onCancel={handleCancelAppointment}
          onUpdateStatus={handleUpdateStatus}
        />
      )}
    </div>
  );
};

// Stat Card Component
const StatCard = ({ label, value, color, icon: Icon }) => {
  const colorClasses = {
    blue: 'bg-blue-100 text-blue-600',
    yellow: 'bg-yellow-100 text-yellow-600',
    green: 'bg-green-100 text-green-600',
    purple: 'bg-purple-100 text-purple-600',
    red: 'bg-red-100 text-red-600'
  };

  return (
    <div className="card hover:shadow-lg transition-shadow">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-600 mb-1">{label}</p>
          <p className="text-2xl font-bold text-gray-900">{value}</p>
        </div>
        <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${colorClasses[color]}`}>
          <Icon className="h-6 w-6" />
        </div>
      </div>
    </div>
  );
};

// Appointment Card Component
const AppointmentCard = ({ appointment, userRole, onViewDetails, onUpdateStatus }) => {
  const isPast = new Date(appointment.date) < new Date();
  const isDoctor = userRole === 'doctor';
  const isPatient = userRole === 'patient';

  return (
    <div className="card hover:shadow-xl transition-all">
      <div className="flex flex-col md:flex-row md:items-center gap-4">
        {/* Left Section - Avatar & Basic Info */}
        <div className="flex items-center space-x-4 flex-1">
          <div className="flex-shrink-0">
            <div className={`w-16 h-16 rounded-full flex items-center justify-center ${
              appointment.status === 'completed' ? 'bg-green-100' :
              appointment.status === 'confirmed' ? 'bg-blue-100' :
              appointment.status === 'cancelled' ? 'bg-red-100' :
              'bg-yellow-100'
            }`}>
              <User className={`h-8 w-8 ${
                appointment.status === 'completed' ? 'text-green-600' :
                appointment.status === 'confirmed' ? 'text-blue-600' :
                appointment.status === 'cancelled' ? 'text-red-600' :
                'text-yellow-600'
              }`} />
            </div>
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center space-x-3 mb-2">
              <h3 className="text-lg font-semibold text-gray-900 truncate">
                {isPatient
                  ? `Dr. ${appointment.doctorId?.name}`
                  : appointment.patientId?.name
                }
              </h3>
              <span className={`badge ${getStatusBadgeClass(appointment.status)}`}>
                {appointment.status.charAt(0).toUpperCase() + appointment.status.slice(1)}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm text-gray-600">
              <div className="flex items-center">
                <Calendar className="h-4 w-4 mr-2 text-gray-400" />
                <span className="font-medium">{formatDate(appointment.date)}</span>
                {isPast && <span className="ml-2 text-xs text-gray-500">(Past)</span>}
              </div>
              <div className="flex items-center">
                <Clock className="h-4 w-4 mr-2 text-gray-400" />
                <span>{appointment.startTime} - {appointment.endTime}</span>
              </div>
              {isDoctor && (
                <>
                  <div className="flex items-center">
                    <Phone className="h-4 w-4 mr-2 text-gray-400" />
                    <span>{appointment.patientId?.phone}</span>
                  </div>
                  <div className="flex items-center">
                    <Mail className="h-4 w-4 mr-2 text-gray-400 flex-shrink-0" />
                    <span className="truncate">{appointment.patientId?.email}</span>
                  </div>
                </>
              )}
              {isPatient && appointment.doctorId?.specialization && (
                <div className="flex items-center">
                  <Stethoscope className="h-4 w-4 mr-2 text-gray-400" />
                  <span>{appointment.doctorId.specialization}</span>
                </div>
              )}
            </div>

            <div className="mt-2 text-sm text-gray-700">
              <span className="font-medium">Reason:</span> {appointment.reason}
            </div>
          </div>
        </div>

        {/* Right Section - Actions */}
        <div className="flex flex-col md:flex-row items-stretch md:items-center gap-2 md:ml-4">
          <button
            onClick={onViewDetails}
            className="btn-secondary whitespace-nowrap"
          >
            View Details
          </button>

          {/* Doctor Actions */}
          {isDoctor && (
            <>
              {appointment.status === 'pending' && (
                <div className="flex gap-2">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onUpdateStatus(appointment._id, 'confirmed');
                    }}
                    className="flex-1 md:flex-none btn-primary bg-green-600 hover:bg-green-700 flex items-center justify-center space-x-2"
                  >
                    <CheckCircle className="h-4 w-4" />
                    <span>Accept</span>
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onUpdateStatus(appointment._id, 'cancelled');
                    }}
                    className="flex-1 md:flex-none btn-danger flex items-center justify-center space-x-2"
                  >
                    <XCircle className="h-4 w-4" />
                    <span>Reject</span>
                  </button>
                </div>
              )}
              
              {appointment.status === 'confirmed' && !isPast && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onUpdateStatus(appointment._id, 'completed');
                  }}
                  className="btn-primary bg-blue-600 hover:bg-blue-700 flex items-center justify-center space-x-2"
                >
                  <CheckCircle className="h-4 w-4" />
                  <span>Complete</span>
                </button>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

// Appointment Details Modal Component
const AppointmentDetailsModal = ({ appointment, userRole, onClose, onCancel, onUpdateStatus }) => {
  const isDoctor = userRole === 'doctor';
  const isPatient = userRole === 'patient';
  const isPast = new Date(appointment.date) < new Date();

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          {/* Header */}
          <div className="flex justify-between items-start mb-6 pb-4 border-b">
            <div>
              <div className="flex items-center space-x-3 mb-2">
                <h2 className="text-2xl font-bold text-gray-900">
                  Appointment Details
                </h2>
                <span className={`badge ${getStatusBadgeClass(appointment.status)}`}>
                  {appointment.status.charAt(0).toUpperCase() + appointment.status.slice(1)}
                </span>
              </div>
              <p className="text-gray-600">
                {formatDate(appointment.date)} • {appointment.startTime} - {appointment.endTime}
              </p>
            </div>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600"
            >
              <X className="h-6 w-6" />
            </button>
          </div>

          {/* Content */}
          <div className="space-y-6">
            {/* Doctor/Patient Information */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {isPatient ? (
                <div className="p-4 bg-blue-50 rounded-lg">
                  <h3 className="font-semibold text-gray-900 mb-3 flex items-center">
                    <Stethoscope className="h-5 w-5 mr-2" />
                    Doctor Information
                  </h3>
                  <div className="space-y-2 text-sm">
                    <p><span className="font-medium">Name:</span> Dr. {appointment.doctorId?.name}</p>
                    <p><span className="font-medium">Specialization:</span> {appointment.doctorId?.specialization}</p>
                    <p><span className="font-medium">Qualification:</span> {appointment.doctorId?.qualification}</p>
                    <p><span className="font-medium">Experience:</span> {appointment.doctorId?.experience} years</p>
                    <p><span className="font-medium">Fee:</span> ₹{appointment.doctorId?.consultationFee}</p>
                    {appointment.doctorId?.clinicAddress && (
                      <>
                        <p>
                          <span className="font-medium">Address:</span> {appointment.doctorId.clinicAddress}
                        </p>

                        {appointment.doctorId.clinicLocation && (
                          <a
                            href={appointment.doctorId.clinicLocation}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center space-x-1 text-blue-600 hover:text-blue-700 font-medium"
                          >
                            <MapPin className="h-4 w-4" />
                            <span>Open in Maps</span>
                          </a>
                        )}
                      </>
                    )}

                  </div>
                </div>
              ) : (
                <div className="p-4 bg-purple-50 rounded-lg">
                  <h3 className="font-semibold text-gray-900 mb-3 flex items-center">
                    <User className="h-5 w-5 mr-2" />
                    Patient Information
                  </h3>
                  <div className="space-y-2 text-sm">
                    <p><span className="font-medium">Name:</span> {appointment.patientId?.name}</p>
                    <p><span className="font-medium">Phone:</span> {appointment.patientId?.phone}</p>
                    <p><span className="font-medium">Email:</span> {appointment.patientId?.email}</p>
                    {appointment.patientId?.bloodGroup && (
                      <p><span className="font-medium">Blood Group:</span> {appointment.patientId?.bloodGroup}</p>
                    )}
                    {appointment.patientId?.gender && (
                      <p><span className="font-medium">Gender:</span> {appointment.patientId?.gender}</p>
                    )}
                  </div>
                </div>
              )}

              <div className="p-4 bg-gray-50 rounded-lg">
                <h3 className="font-semibold text-gray-900 mb-3 flex items-center">
                  <Calendar className="h-5 w-5 mr-2" />
                  Appointment Details
                </h3>
                <div className="space-y-2 text-sm">
                  <p><span className="font-medium">Date:</span> {formatDate(appointment.date)}</p>
                  <p><span className="font-medium">Time:</span> {appointment.startTime} - {appointment.endTime}</p>
                  <p><span className="font-medium">Status:</span> 
                    <span className={`ml-2 badge ${getStatusBadgeClass(appointment.status)}`}>
                      {appointment.status}
                    </span>
                  </p>
                  <p><span className="font-medium">Booked on:</span> {formatDate(appointment.createdAt)}</p>
                </div>
              </div>
            </div>

            {/* Reason for Visit */}
            <div className="p-4 bg-yellow-50 rounded-lg">
              <h3 className="font-semibold text-gray-900 mb-2 flex items-center">
                <AlertCircle className="h-5 w-5 mr-2" />
                Reason for Visit
              </h3>
              <p className="text-gray-700">{appointment.reason}</p>
            </div>

            {/* Notes */}
            {appointment.notes && (
              <div className="p-4 bg-green-50 rounded-lg">
                <h3 className="font-semibold text-gray-900 mb-2">Notes</h3>
                <p className="text-gray-700">{appointment.notes}</p>
              </div>
            )}

            {/* Cancellation Reason */}
            {appointment.cancellationReason && (
              <div className="p-4 bg-red-50 rounded-lg">
                <h3 className="font-semibold text-gray-900 mb-2">Cancellation Reason</h3>
                <p className="text-gray-700">{appointment.cancellationReason}</p>
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="mt-6 pt-6 border-t border-gray-200 flex flex-wrap gap-3">
            {isDoctor && appointment.status === 'pending' && (
              <>
                <button
                  onClick={() => onUpdateStatus(appointment._id, 'confirmed')}
                  className="flex-1 btn-primary bg-green-600 hover:bg-green-700 flex items-center justify-center space-x-2"
                >
                  <CheckCircle className="h-5 w-5" />
                  <span>Accept Appointment</span>
                </button>
                <button
                  onClick={() => onUpdateStatus(appointment._id, 'cancelled')}
                  className="flex-1 btn-danger flex items-center justify-center space-x-2"
                >
                  <XCircle className="h-5 w-5" />
                  <span>Reject Appointment</span>
                </button>
              </>
            )}

            {isDoctor && appointment.status === 'confirmed' && !isPast && (
              <button
                onClick={() => onUpdateStatus(appointment._id, 'completed')}
                className="flex-1 btn-primary bg-blue-600 hover:bg-blue-700 flex items-center justify-center space-x-2"
              >
                <CheckCircle className="h-5 w-5" />
                <span>Mark as Completed</span>
              </button>
            )}

            {(appointment.status === 'pending' || appointment.status === 'confirmed') && !isPast && (
              <button
                onClick={() => onCancel(appointment._id)}
                className="flex-1 btn-danger flex items-center justify-center space-x-2"
              >
                <XCircle className="h-5 w-5" />
                <span>Cancel Appointment</span>
              </button>
            )}

            <button
              onClick={onClose}
              className="flex-1 btn-secondary"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Appointments;