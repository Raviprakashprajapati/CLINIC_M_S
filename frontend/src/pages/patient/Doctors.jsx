import { useEffect, useState } from 'react';
import { userAPI, slotAPI, appointmentAPI } from '../../utils/api';
import { toast } from 'react-toastify';
import { Search, Stethoscope, Award, DollarSign, Calendar, X,MapPin } from 'lucide-react';
import Loading from '../../components/Loading';
import { formatDate } from '../../utils/helpers';

const Doctors = () => {
  const [doctors, setDoctors] = useState([]);
  const [filteredDoctors, setFilteredDoctors] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [specializationFilter, setSpecializationFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [availableSlots, setAvailableSlots] = useState([]);
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [reason, setReason] = useState('');
  const [bookingLoading, setBookingLoading] = useState(false);

  useEffect(() => {
    loadDoctors();
  }, []);

  useEffect(() => {
    filterDoctors();
  }, [searchTerm, specializationFilter, doctors]);

  const loadDoctors = async () => {
    try {
      const response = await userAPI.getDoctors();
      setDoctors(response.data.doctors);
      setFilteredDoctors(response.data.doctors);
    } catch (error) {
      toast.error('Failed to load doctors');
    } finally {
      setLoading(false);
    }
  };

  const filterDoctors = () => {
    let filtered = doctors;

    if (searchTerm) {
      filtered = filtered.filter(doc =>
        doc.name.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (specializationFilter) {
      filtered = filtered.filter(doc =>
        doc.specialization.toLowerCase().includes(specializationFilter.toLowerCase())
      );
    }

    setFilteredDoctors(filtered);
  };

  const handleBookAppointment = async (doctor) => {
    setSelectedDoctor(doctor);
    setShowBookingModal(true);
    setSelectedDate('');
    setSelectedSlot(null);
    setAvailableSlots([]);
  };

  const loadSlots = async (date) => {
    try {
      const response = await slotAPI.getAll({
        doctorId: selectedDoctor._id,
        date,
        isAvailable: true,
        isBooked: false
      });
      setAvailableSlots(response.data.slots);
    } catch (error) {
      toast.error('Failed to load available slots');
    }
  };

  const handleDateChange = (e) => {
    const date = e.target.value;
    setSelectedDate(date);
    setSelectedSlot(null);
    if (date) {
      loadSlots(date);
    }
  };

  const handleBooking = async () => {
    if (!selectedSlot || !reason.trim()) {
      toast.error('Please select a slot and provide a reason');
      return;
    }

    setBookingLoading(true);
    try {
      await appointmentAPI.create({
        doctorId: selectedDoctor._id,
        slotId: selectedSlot._id,
        reason
      });
      toast.success('Appointment booked successfully!');
      setShowBookingModal(false);
      setReason('');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to book appointment');
    } finally {
      setBookingLoading(false);
    }
  };

  const uniqueSpecializations = [...new Set(doctors.map(d => d.specialization))];

  if (loading) return <Loading />;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-3xl font-display font-bold text-gray-900 mb-8">
          Find a Doctor
        </h1>

        {/* Filters */}
        <div className="card mb-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search by name..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="input-field pl-10"
              />
            </div>
            <select
              value={specializationFilter}
              onChange={(e) => setSpecializationFilter(e.target.value)}
              className="input-field"
            >
              <option value="">All Specializations</option>
              {uniqueSpecializations.map(spec => (
                <option key={spec} value={spec}>{spec}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Doctors Grid */}
        {filteredDoctors.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-500">No doctors found</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredDoctors.map(doctor => (
              <div key={doctor._id} className="card hover:shadow-xl transition-shadow">
                <div className="text-center mb-4">
                  <div className="w-20 h-20 bg-medical-light rounded-full mx-auto mb-3 flex items-center justify-center">
                    <Stethoscope className="h-10 w-10 text-medical" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900">Dr. {doctor.name}</h3>
                  <p className="text-medical font-medium">{doctor.specialization}</p>
                </div>

                <div className="space-y-2 mb-4">
                  <div className="flex items-center text-sm text-gray-600">
                    <Award className="h-4 w-4 mr-2 text-gray-400" />
                    {doctor.qualification}
                  </div>
                  <div className="flex items-center text-sm text-gray-600">
                    <Calendar className="h-4 w-4 mr-2 text-gray-400" />
                    {doctor.experience} years experience
                  </div>
                  <div className="flex items-center text-sm text-gray-600">
                    <DollarSign className="h-4 w-4 mr-2 text-gray-400" />
                    ₹{doctor.consultationFee} consultation fee
                  </div>
                  {doctor?.clinicAddress && (
                    <div className="flex items-start text-sm text-gray-600">
                      <MapPin className="h-4 w-4 mr-2 text-gray-400 flex-shrink-0 mt-0.5" />
                      <span className="line-clamp-2">{doctor?.clinicAddress}</span>
                    </div>
                  )}
                </div>

                <button
                  onClick={() => handleBookAppointment(doctor)}
                  className="btn-primary w-full"
                >
                  Book Appointment
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Booking Modal */}
      {showBookingModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-900">
                  Book Appointment with Dr. {selectedDoctor?.name}
                </h2>
                <button
                  onClick={() => setShowBookingModal(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="h-6 w-6" />
                </button>
              </div>

              <div className="space-y-6">
                  {selectedDoctor?.clinicAddress && (
                    <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                      <h3 className="font-semibold text-gray-900 mb-2 flex items-center">
                        <MapPin className="h-5 w-5 mr-2 text-blue-600" />
                        Clinic Location
                      </h3>

                      <p className="text-sm text-gray-700 mb-3">
                        {selectedDoctor.clinicAddress}
                      </p>

                      {selectedDoctor.clinicLocation && (
                        <a
                          href={selectedDoctor.clinicLocation}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
                        >
                          <MapPin className="h-4 w-4" />
                          <span>Open in Google Maps</span>
                        </a>
                      )}
                    </div>
                  )}

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Select Date
                  </label>
                  <input
                    type="date"
                    value={selectedDate}
                    onChange={handleDateChange}
                    min={new Date().toISOString().split('T')[0]}
                    className="input-field"
                  />
                </div>

                {selectedDate && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Available Slots
                    </label>
                    {availableSlots.length === 0 ? (
                      <p className="text-gray-500 text-center py-4">
                        No available slots for this date
                      </p>
                    ) : (
                      <div className="grid grid-cols-3 gap-3">
                        {availableSlots.map(slot => (
                          <button
                            key={slot._id}
                            onClick={() => setSelectedSlot(slot)}
                            className={`p-3 rounded-lg border-2 transition-all ${
                              selectedSlot?._id === slot._id
                                ? 'border-medical bg-medical-light text-medical'
                                : 'border-gray-200 hover:border-medical'
                            }`}
                          >
                            {slot.startTime} - {slot.endTime}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {selectedSlot && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Reason for Visit
                    </label>
                    <textarea
                      value={reason}
                      onChange={(e) => setReason(e.target.value)}
                      className="input-field"
                      rows="4"
                      placeholder="Please describe your symptoms or reason for consultation..."
                    />
                  </div>
                )}

                <div className="flex space-x-4">
                  <button
                    onClick={() => setShowBookingModal(false)}
                    className="btn-secondary flex-1"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleBooking}
                    disabled={!selectedSlot || !reason.trim() || bookingLoading}
                    className="btn-primary flex-1"
                  >
                    {bookingLoading ? 'Booking...' : 'Confirm Booking'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Doctors;
