import { useEffect, useState } from 'react';
// import { slotAPI } from '../utils/api';
import { toast } from 'react-toastify';
import { Calendar, Plus, Trash2, X } from 'lucide-react';
// import Loading from '../components/Loading';
import { formatDate, generateTimeSlots } from '../../utils/helpers';
import { slotAPI } from '../../utils/api';
import Loading from '../../components/Loading';

const Slots = () => {
  const [slots, setSlots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedSlots, setSelectedSlots] = useState([]);
  const [creating, setCreating] = useState(false);

  const timeSlots = generateTimeSlots(9, 17, 30);

  useEffect(() => {
    loadSlots();
  }, []);

  const loadSlots = async () => {
    setLoading(true);
    try {
      const response = await slotAPI.getMySlots();
      setSlots(response.data.slots);
    } catch (error) {
      toast.error('Failed to load slots');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateSlots = async () => {
    if (!selectedDate || selectedSlots.length === 0) {
      toast.error('Please select date and time slots');
      return;
    }

    setCreating(true);
    try {
      const slotsData = selectedSlots.map(slot => ({
        date: selectedDate,
        startTime: slot.startTime,
        endTime: slot.endTime
      }));

      await slotAPI.createBulk(slotsData);
      toast.success('Slots created successfully!');
      setShowCreateModal(false);
      setSelectedDate('');
      setSelectedSlots([]);
      loadSlots();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create slots');
    } finally {
      setCreating(false);
    }
  };

  const handleDeleteSlot = async (slotId) => {
    if (!window.confirm('Are you sure you want to delete this slot?')) {
      return;
    }

    try {
      await slotAPI.delete(slotId);
      toast.success('Slot deleted successfully');
      loadSlots();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to delete slot');
    }
  };

  const toggleSlotSelection = (slot) => {
    const exists = selectedSlots.find(s => s.startTime === slot.startTime);
    if (exists) {
      setSelectedSlots(selectedSlots.filter(s => s.startTime !== slot.startTime));
    } else {
      setSelectedSlots([...selectedSlots, slot]);
    }
  };

  // Group slots by date
  const slotsByDate = slots.reduce((acc, slot) => {
    const dateKey = new Date(slot.date).toDateString();
    if (!acc[dateKey]) {
      acc[dateKey] = [];
    }
    acc[dateKey].push(slot);
    return acc;
  }, {});

  if (loading) return <Loading />;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-display font-bold text-gray-900">
            Manage Availability Slots
          </h1>
          <button
            onClick={() => setShowCreateModal(true)}
            className="btn-primary flex items-center space-x-2"
          >
            <Plus className="h-5 w-5" />
            <span>Create Slots</span>
          </button>
        </div>

        {Object.keys(slotsByDate).length === 0 ? (
          <div className="card text-center py-12">
            <Calendar className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500">No availability slots created yet</p>
            <button
              onClick={() => setShowCreateModal(true)}
              className="btn-primary mt-4 mx-auto"
            >
              Create Your First Slots
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            {Object.entries(slotsByDate)
              .sort((a, b) => new Date(a[0]) - new Date(b[0]))
              .map(([dateKey, dateSlots]) => (
                <div key={dateKey} className="card">
                  <h3 className="text-xl font-semibold text-gray-900 mb-4">
                    {formatDate(dateSlots[0].date)}
                  </h3>
                  <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
                    {dateSlots
                      .sort((a, b) => a.startTime.localeCompare(b.startTime))
                      .map(slot => (
                        <div
                          key={slot._id}
                          className={`relative p-3 rounded-lg border-2 ${
                            slot.isBooked
                              ? 'bg-gray-100 border-gray-300 text-gray-500'
                              : 'bg-white border-medical text-medical'
                          }`}
                        >
                          <div className="text-center">
                            <p className="font-semibold text-sm">
                              {slot.startTime} - {slot.endTime}
                            </p>
                            <p className="text-xs mt-1">
                              {slot.isBooked ? 'Booked' : 'Available'}
                            </p>
                          </div>
                          {!slot.isBooked && (
                            <button
                              onClick={() => handleDeleteSlot(slot._id)}
                              className="absolute top-1 right-1 p-1 bg-red-100 text-red-600 rounded hover:bg-red-200 transition-colors"
                            >
                              <Trash2 className="h-3 w-3" />
                            </button>
                          )}
                        </div>
                      ))}
                  </div>
                </div>
              ))}
          </div>
        )}
      </div>

      {/* Create Slots Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-900">
                  Create Availability Slots
                </h2>
                <button
                  onClick={() => setShowCreateModal(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="h-6 w-6" />
                </button>
              </div>

              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Select Date
                  </label>
                  <input
                    type="date"
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value)}
                    min={new Date().toISOString().split('T')[0]}
                    className="input-field"
                  />
                </div>

                {selectedDate && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Select Time Slots ({selectedSlots.length} selected)
                    </label>
                    <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
                      {timeSlots.map((slot, index) => {
                        const isSelected = selectedSlots.some(
                          s => s.startTime === slot.startTime
                        );
                        return (
                          <button
                            key={index}
                            onClick={() => toggleSlotSelection(slot)}
                            className={`p-3 rounded-lg border-2 transition-all text-sm ${
                              isSelected
                                ? 'border-medical bg-medical-light text-medical'
                                : 'border-gray-200 hover:border-medical'
                            }`}
                          >
                            {slot.startTime} - {slot.endTime}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                <div className="flex space-x-4">
                  <button
                    onClick={() => setShowCreateModal(false)}
                    className="btn-secondary flex-1"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleCreateSlots}
                    disabled={!selectedDate || selectedSlots.length === 0 || creating}
                    className="btn-primary flex-1"
                  >
                    {creating ? 'Creating...' : `Create ${selectedSlots.length} Slots`}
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

export default Slots;
