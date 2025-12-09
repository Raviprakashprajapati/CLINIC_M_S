import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { userAPI } from '../utils/api';
import { toast } from 'react-toastify';
import { 
  User, Mail, Phone, MapPin, Calendar, Droplet, 
  Edit2, Save, X, Stethoscope, Award, Briefcase,
  DollarSign, FileText
} from 'lucide-react';
import Loading from '../components/Loading';
import { formatDate, calculateAge } from '../utils/helpers';

const Profile = () => {
  const { user, login } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [userData, setUserData] = useState(null);
  const [editData, setEditData] = useState({});

  console.log("dfgfdgdg ",user);
  
  useEffect(() => {
    loadUserData();
  }, []);

  const loadUserData = async () => {
    try {
      const response = await userAPI.getById(user._id);
      setUserData(response.data.user);
      setEditData(response.data.user);
    } catch (error) {
      toast.error('Failed to load profile');
    }
  };

  const handleEditToggle = () => {
    if (isEditing) {
      setEditData(userData); // Reset changes
    }
    setIsEditing(!isEditing);
  };

  const handleChange = (e) => {
    setEditData({
      ...editData,
      [e.target.name]: e.target.value
    });
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      const response = await userAPI.update(user._id, editData);
      setUserData(response.data.user);
      setIsEditing(false);
      toast.success('Profile updated successfully!');
      
      // Refresh auth context if name changed
      if (editData.name !== userData.name) {
        window.location.reload();
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  if (!userData) return <Loading />;

  // Get role-specific color scheme
  const getRoleColors = () => {
    if (user.role === 'doctor') {
      return {
        gradient: 'from-blue-500 to-blue-600',
        light: 'bg-blue-50',
        text: 'text-blue-600',
        badge: 'bg-blue-100 text-blue-800'
      };
    }
    if (user.role === 'patient') {
      return {
        gradient: 'from-green-500 to-green-600',
        light: 'bg-green-50',
        text: 'text-green-600',
        badge: 'bg-green-100 text-green-800'
      };
    }
    return {
      gradient: 'from-purple-500 to-purple-600',
      light: 'bg-purple-50',
      text: 'text-purple-600',
      badge: 'bg-purple-100 text-purple-800'
    };
  };

  const colors = getRoleColors();

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header Card */}
        <div className={`card bg-gradient-to-r ${colors.gradient} text-white mb-8`}>
          <div className="flex flex-col md:flex-row items-center md:items-start space-y-4 md:space-y-0 md:space-x-6">
            {/* Avatar */}
            <div className="flex-shrink-0">
              <div className="w-32 h-32 bg-white rounded-full flex items-center justify-center shadow-lg">
                <User className={`h-16 w-16 ${colors.text}`} />
              </div>
            </div>

            {/* User Info */}
            <div className="flex-1 text-center md:text-left">
              <div className="flex flex-col md:flex-row md:items-center md:space-x-4 mb-2">
                <h1 className="text-3xl font-display font-bold">{userData.name}</h1>
                <span className="inline-block px-4 py-1 bg-white bg-opacity-20 rounded-full text-sm font-semibold mt-2 md:mt-0">
                  {user.role === 'doctor' && '👨‍⚕️ Doctor'}
                  {user.role === 'patient' && '🧑‍🦱 Patient'}
                  {user.role === 'receptionist' && '💼 Receptionist'}
                </span>
              </div>
              <div className="flex flex-col md:flex-row md:items-center md:space-x-6 text-sm opacity-90">
                <span className="flex items-center justify-center md:justify-start">
                  <Mail className="h-4 w-4 mr-2" />
                  {userData.email}
                </span>
                <span className="flex items-center justify-center md:justify-start">
                  <Phone className="h-4 w-4 mr-2" />
                  {userData.phone}
                </span>
              </div>
            </div>

            {/* Edit Button */}
            <div className="flex-shrink-0">
              {!isEditing ? (
                <button
                  onClick={handleEditToggle}
                  className="flex items-center space-x-2 px-6 py-3 bg-white text-gray-800 rounded-lg hover:bg-gray-100 transition-colors font-medium"
                >
                  <Edit2 className="h-4 w-4" />
                  <span>Edit Profile</span>
                </button>
              ) : (
                <div className="flex space-x-2">
                  <button
                    onClick={handleSave}
                    disabled={loading}
                    className="flex items-center space-x-2 px-6 py-3 bg-white text-green-600 rounded-lg hover:bg-gray-100 transition-colors font-medium"
                  >
                    <Save className="h-4 w-4" />
                    <span>Save</span>
                  </button>
                  <button
                    onClick={handleEditToggle}
                    className="flex items-center space-x-2 px-6 py-3 bg-white bg-opacity-20 text-white rounded-lg hover:bg-opacity-30 transition-colors font-medium"
                  >
                    <X className="h-4 w-4" />
                    <span>Cancel</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Profile Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Basic Info */}
          <div className="lg:col-span-2 space-y-6">
            {/* Personal Information */}
            <div className="card">
              <h2 className="text-xl font-semibold text-gray-900 mb-6 flex items-center">
                <User className="h-5 w-5 mr-2" />
                Personal Information
              </h2>

              <div className="space-y-4">
                {/* Name */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Full Name
                  </label>
                  {isEditing ? (
                    <input
                      type="text"
                      name="name"
                      value={editData.name || ''}
                      onChange={handleChange}
                      className="input-field"
                    />
                  ) : (
                    <p className="text-gray-900 font-medium">{userData.name}</p>
                  )}
                </div>

                {/* Email (Read-only) */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Email Address
                  </label>
                  <p className="text-gray-900 font-medium flex items-center">
                    <Mail className="h-4 w-4 mr-2 text-gray-400" />
                    {userData.email}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">Email cannot be changed</p>
                </div>

                {/* Phone */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Phone Number
                  </label>
                  {isEditing ? (
                    <input
                      type="tel"
                      name="phone"
                      value={editData.phone || ''}
                      onChange={handleChange}
                      className="input-field"
                    />
                  ) : (
                    <p className="text-gray-900 font-medium flex items-center">
                      <Phone className="h-4 w-4 mr-2 text-gray-400" />
                      {userData.phone}
                    </p>
                  )}
                </div>

                {/* Address */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Address
                  </label>
                  {isEditing ? (
                    <textarea
                      name="address"
                      value={editData.address || ''}
                      onChange={handleChange}
                      className="input-field"
                      rows="2"
                    />
                  ) : (
                    <p className="text-gray-900 font-medium flex items-start">
                      <MapPin className="h-4 w-4 mr-2 text-gray-400 mt-1 flex-shrink-0" />
                      <span>{userData.address || 'Not provided'}</span>
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Patient-specific fields */}
            {user.role === 'patient' && (
              <div className="card">
                <h2 className="text-xl font-semibold text-gray-900 mb-6 flex items-center">
                  <FileText className="h-5 w-5 mr-2" />
                  Medical Information
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Date of Birth */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Date of Birth
                    </label>
                    {isEditing ? (
                      <input
                        type="date"
                        name="dateOfBirth"
                        value={editData.dateOfBirth ? new Date(editData.dateOfBirth).toISOString().split('T')[0] : ''}
                        onChange={handleChange}
                        className="input-field"
                      />
                    ) : (
                      <p className="text-gray-900 font-medium">
                        {formatDate(userData.dateOfBirth)} ({calculateAge(userData.dateOfBirth)} years)
                      </p>
                    )}
                  </div>

                  {/* Gender */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Gender
                    </label>
                    {isEditing ? (
                      <select
                        name="gender"
                        value={editData.gender || ''}
                        onChange={handleChange}
                        className="input-field"
                      >
                        <option value="male">Male</option>
                        <option value="female">Female</option>
                        <option value="other">Other</option>
                      </select>
                    ) : (
                      <p className="text-gray-900 font-medium capitalize">{userData.gender}</p>
                    )}
                  </div>

                  {/* Blood Group */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Blood Group
                    </label>
                    {isEditing ? (
                      <select
                        name="bloodGroup"
                        value={editData.bloodGroup || ''}
                        onChange={handleChange}
                        className="input-field"
                      >
                        <option value="A+">A+</option>
                        <option value="A-">A-</option>
                        <option value="B+">B+</option>
                        <option value="B-">B-</option>
                        <option value="AB+">AB+</option>
                        <option value="AB-">AB-</option>
                        <option value="O+">O+</option>
                        <option value="O-">O-</option>
                      </select>
                    ) : (
                      <p className="text-gray-900 font-medium flex items-center">
                        <Droplet className="h-4 w-4 mr-2 text-red-500" />
                        {userData.bloodGroup}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Doctor-specific fields */}
            {user.role === 'doctor' && (
              <div className="card">
                <h2 className="text-xl font-semibold text-gray-900 mb-6 flex items-center">
                  <Stethoscope className="h-5 w-5 mr-2" />
                  Professional Information
                </h2>

                <div className="space-y-4">
                  {/* Specialization */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Specialization
                    </label>
                    {isEditing ? (
                      <input
                        type="text"
                        name="specialization"
                        value={editData.specialization || ''}
                        onChange={handleChange}
                        className="input-field"
                      />
                    ) : (
                      <p className="text-gray-900 font-medium flex items-center">
                        <Stethoscope className="h-4 w-4 mr-2 text-gray-400" />
                        {userData.specialization}
                      </p>
                    )}
                  </div>

                  {/* Qualification */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Qualification
                    </label>
                    {isEditing ? (
                      <input
                        type="text"
                        name="qualification"
                        value={editData.qualification || ''}
                        onChange={handleChange}
                        className="input-field"
                      />
                    ) : (
                      <p className="text-gray-900 font-medium flex items-center">
                        <Award className="h-4 w-4 mr-2 text-gray-400" />
                        {userData.qualification}
                      </p>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Experience */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Experience (years)
                      </label>
                      {isEditing ? (
                        <input
                          type="number"
                          name="experience"
                          value={editData.experience || ''}
                          onChange={handleChange}
                          className="input-field"
                          min="0"
                        />
                      ) : (
                        <p className="text-gray-900 font-medium flex items-center">
                          <Briefcase className="h-4 w-4 mr-2 text-gray-400" />
                          {userData.experience} years
                        </p>
                      )}
                    </div>

                    {/* Consultation Fee */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Consultation Fee (₹)
                      </label>
                      {isEditing ? (
                        <input
                          type="number"
                          name="consultationFee"
                          value={editData.consultationFee || ''}
                          onChange={handleChange}
                          className="input-field"
                          min="0"
                        />
                      ) : (
                        <p className="text-gray-900 font-medium flex items-center">
                          <DollarSign className="h-4 w-4 mr-2 text-gray-400" />
                          ₹{userData.consultationFee}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Clinic Address */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Clinic Address
                    </label>
                    {isEditing ? (
                      <textarea
                        name="clinicAddress"
                        value={editData.clinicAddress || ''}
                        onChange={handleChange}
                        className="input-field"
                        rows="2"
                      />
                    ) : (
                      <p className="text-gray-900 font-medium flex items-start">
                        <MapPin className="h-4 w-4 mr-2 text-gray-400 mt-1 flex-shrink-0" />
                        <span>{userData.clinicAddress || 'Not provided'}</span>
                      </p>
                    )}
                  </div>

                  {/* Google Maps Link */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Google Maps Link
                    </label>
                    {isEditing ? (
                      <input
                        type="url"
                        name="clinicLocation"
                        value={editData.clinicLocation || ''}
                        onChange={handleChange}
                        className="input-field"
                        placeholder="https://maps.google.com/?q=..."
                      />
                    ) : (
                      <p className="text-gray-900 font-medium">
                        {userData.clinicLocation ? (
                          <a
                            href={userData.clinicLocation}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-blue-600 hover:underline flex items-center"
                          >
                            <MapPin className="h-4 w-4 mr-2" />
                            View on Google Maps
                          </a>
                        ) : (
                          'Not provided'
                        )}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Right Column - Quick Stats */}
          <div className="space-y-6">
            {/* Account Status */}
            <div className="card">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Account Status</h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Account Type</span>
                  <span className={`badge ${colors.badge} capitalize`}>
                    {user.role}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Status</span>
                  <span className="badge bg-green-100 text-green-800">
                    Active
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Member Since</span>
                  <span className="text-sm font-medium text-gray-900">
                    {formatDate(userData.createdAt)}
                  </span>
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className={`card ${colors.light}`}>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
              <div className="space-y-2">
                {user.role === 'patient' && (
                  <>
                    <button
                      onClick={() => window.location.href = '/doctors'}
                      className="w-full btn-secondary text-left"
                    >
                      Book Appointment
                    </button>
                    <button
                      onClick={() => window.location.href = '/appointments'}
                      className="w-full btn-secondary text-left"
                    >
                      View Appointments
                    </button>
                    <button
                      onClick={() => window.location.href = '/medical-records'}
                      className="w-full btn-secondary text-left"
                    >
                      Medical Records
                    </button>
                  </>
                )}
                {user.role === 'doctor' && (
                  <>
                    <button
                      onClick={() => window.location.href = '/appointments'}
                      className="w-full btn-secondary text-left"
                    >
                      View Appointments
                    </button>
                    <button
                      onClick={() => window.location.href = '/slots'}
                      className="w-full btn-secondary text-left"
                    >
                      Manage Slots
                    </button>
                    <button
                      onClick={() => window.location.href = '/patients'}
                      className="w-full btn-secondary text-left"
                    >
                      View Patients
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;