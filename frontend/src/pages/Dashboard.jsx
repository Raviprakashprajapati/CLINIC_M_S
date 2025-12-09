import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { appointmentAPI, recordAPI, userAPI } from '../utils/api';
import { Calendar, Users, FileText, Activity, Clock, CheckCircle } from 'lucide-react';
import Loading from '../components/Loading';
import { formatDate } from '../utils/helpers';

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({});
  const [recentAppointments, setRecentAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, [user]);

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      if (user.role === 'patient') {
        const appointmentsRes = await appointmentAPI.getMyAppointments();
        const recordsRes = await recordAPI.getMyRecords();
        
        setStats({
          totalAppointments: appointmentsRes.data.count,
          upcomingAppointments: appointmentsRes.data.appointments.filter(
            a => a.status !== 'completed' && a.status !== 'cancelled'
          ).length,
          totalRecords: recordsRes.data.count
        });
        setRecentAppointments(appointmentsRes.data.appointments.slice(0, 5));
      } else if (user.role === 'doctor') {
        const appointmentsRes = await appointmentAPI.getDoctorAppointments();
        const recordsRes = await recordAPI.getDoctorRecords();
        
        setStats({
          totalAppointments: appointmentsRes.data.count,
          pendingAppointments: appointmentsRes.data.appointments.filter(
            a => a.status === 'pending'
          ).length,
          todayAppointments: appointmentsRes.data.appointments.filter(
            a => new Date(a.date).toDateString() === new Date().toDateString()
          ).length,
          totalRecords: recordsRes.data.count
        });
        setRecentAppointments(appointmentsRes.data.appointments.slice(0, 5));
      } else if (user.role === 'receptionist') {
        const appointmentsRes = await appointmentAPI.getAll();
        const usersRes = await userAPI.getAll();
        const recordsRes = await recordAPI.getAll();
        
        setStats({
          totalUsers: usersRes.data.count,
          totalAppointments: appointmentsRes.data.count,
          pendingAppointments: appointmentsRes.data.appointments.filter(
            a => a.status === 'pending'
          ).length,
          totalRecords: recordsRes.data.count
        });
        setRecentAppointments(appointmentsRes.data.appointments.slice(0, 5));
      }
    } catch (error) {
      console.error('Error loading dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <Loading />;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-display font-bold text-gray-900">
            Welcome back, {user.name}!
          </h1>
          <p className="text-gray-600 mt-2">
            {user.role === 'patient' && 'Manage your appointments and view your medical records'}
            {user.role === 'doctor' && 'View and manage your appointments and patient records'}
            {user.role === 'receptionist' && 'Manage the clinic operations and user accounts'}
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {user.role === 'patient' && (
            <>
              <StatCard
                icon={Calendar}
                title="Total Appointments"
                value={stats.totalAppointments}
                color="blue"
              />
              <StatCard
                icon={Clock}
                title="Upcoming Appointments"
                value={stats.upcomingAppointments}
                color="green"
              />
              <StatCard
                icon={FileText}
                title="Medical Records"
                value={stats.totalRecords}
                color="purple"
              />
            </>
          )}

          {user.role === 'doctor' && (
            <>
              <StatCard
                icon={Calendar}
                title="Total Appointments"
                value={stats.totalAppointments}
                color="blue"
              />
              <StatCard
                icon={Clock}
                title="Pending Appointments"
                value={stats.pendingAppointments}
                color="yellow"
              />
              <StatCard
                icon={Activity}
                title="Today's Appointments"
                value={stats.todayAppointments}
                color="green"
              />
            </>
          )}

          {user.role === 'receptionist' && (
            <>
              <StatCard
                icon={Users}
                title="Total Users"
                value={stats.totalUsers}
                color="blue"
              />
              <StatCard
                icon={Calendar}
                title="Total Appointments"
                value={stats.totalAppointments}
                color="green"
              />
              <StatCard
                icon={FileText}
                title="Medical Records"
                value={stats.totalRecords}
                color="purple"
              />
            </>
          )}
        </div>

        {/* Recent Appointments */}
        <div className="card">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">
            Recent Appointments
          </h2>
          {recentAppointments.length === 0 ? (
            <p className="text-gray-500 text-center py-8">No appointments found</p>
          ) : (
            <div className="space-y-3">
              {recentAppointments.map((appointment) => (
                <div
                  key={appointment._id}
                  className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <div className="flex items-center space-x-4">
                    <div className="flex-shrink-0">
                      <div className="w-12 h-12 bg-medical-light rounded-full flex items-center justify-center">
                        <Calendar className="h-6 w-6 text-medical" />
                      </div>
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900">
                        {user.role === 'patient' 
                          ? `Dr. ${appointment.doctorId?.name}`
                          : appointment.patientId?.name
                        }
                      </p>
                      <p className="text-sm text-gray-600">
                        {formatDate(appointment.date)} • {appointment.startTime} - {appointment.endTime}
                      </p>
                    </div>
                  </div>
                  <span className={`badge badge-${appointment.status}`}>
                    {appointment.status.charAt(0).toUpperCase() + appointment.status.slice(1)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const StatCard = ({ icon: Icon, title, value, color }) => {
  const colorClasses = {
    blue: 'bg-blue-100 text-blue-600',
    green: 'bg-green-100 text-green-600',
    yellow: 'bg-yellow-100 text-yellow-600',
    purple: 'bg-purple-100 text-purple-600'
  };

  return (
    <div className="card hover:shadow-lg transition-shadow">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600 mb-1">{title}</p>
          <p className="text-3xl font-bold text-gray-900">{value || 0}</p>
        </div>
        <div className={`w-14 h-14 rounded-xl flex items-center justify-center ${colorClasses[color]}`}>
          <Icon className="h-7 w-7" />
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
