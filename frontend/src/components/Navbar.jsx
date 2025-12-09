import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  User, Calendar, FileText, Users, 
  LogOut, Activity, Home, Menu, X
} from 'lucide-react';
import { useState } from 'react';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getNavLinks = () => {
    if (!user) return [];

    const commonLinks = [
      { to: '/dashboard', icon: Home, label: 'Dashboard' }
    ];

    if (user.role === 'patient') {
      return [
        ...commonLinks,
        { to: '/today', icon: Calendar, label: "Today's Appointments" }, 
        { to: '/doctors', icon: Users, label: 'Doctors' },
        { to: '/appointments', icon: Calendar, label: 'My Appointments' },
        // { to: '/medical-records', icon: FileText, label: 'Medical Records' }
      ];
    }

    if (user.role === 'doctor') {
      return [
        ...commonLinks,
        { to: '/appointments', icon: Calendar, label: 'Appointments' },
        { to: '/slots', icon: Activity, label: 'Manage Slots' },
        { to: '/patients', icon: Users, label: 'Patients' }
      ];
    }

    if (user.role === 'receptionist') {
      return [
        ...commonLinks,
        { to: '/users', icon: Users, label: 'Manage Users' },
        { to: '/appointments', icon: Calendar, label: 'All Appointments' },
        { to: '/records', icon: FileText, label: 'All Records' }
      ];
    }

    return commonLinks;
  };

  const navLinks = getNavLinks();

  // Get role color scheme
  const getRoleColors = () => {
    if (user.role === 'doctor') {
      return {
        badge: 'bg-blue-100 text-blue-800 border-blue-300',
        hover: 'hover:bg-blue-50',
        accent: 'text-blue-600'
      };
    }
    if (user.role === 'patient') {
      return {
        badge: 'bg-green-100 text-green-800 border-green-300',
        hover: 'hover:bg-green-50',
        accent: 'text-green-600'
      };
    }
    if (user.role === 'receptionist') {
      return {
        badge: 'bg-purple-100 text-purple-800 border-purple-300',
        hover: 'hover:bg-purple-50',
        accent: 'text-purple-600'
      };
    }
    return {
      badge: 'bg-gray-100 text-gray-800 border-gray-300',
      hover: 'hover:bg-gray-50',
      accent: 'text-gray-600'
    };
  };

  const roleColors = getRoleColors();

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="bg-white shadow-md border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <div className="flex items-center space-x-8">
            <Link to="/dashboard" className="flex items-center space-x-2">
              <Activity className="h-8 w-8 text-medical" />
              <span className="font-display text-xl font-bold text-gray-900">
                ClinicMS
              </span>
            </Link>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center space-x-1">
              {navLinks.map((link) => {
                const Icon = link.icon;
                const active = isActive(link.to);
                return (
                  <Link
                    key={link.to}
                    to={link.to}
                    className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-all duration-200 ${
                      active
                        ? 'bg-medical text-white'
                        : 'text-gray-700 hover:bg-medical-light hover:text-medical'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span className="text-sm font-medium">{link.label}</span>
                  </Link>
                );
              })}
            </div>
          </div>

          {/* Right Section */}
          <div className="flex items-center space-x-3">
            {/* Role Badge - Prominent */}
            <div className={`hidden sm:flex items-center space-x-2 px-4 py-2 rounded-lg border-2 ${roleColors.badge}`}>
              <div className="flex flex-col">
                <span className="text-xs font-semibold uppercase tracking-wider">
                  {user?.role}
                </span>
                {/* <span className="text-sm font-bold">
                  {user?.name}
                </span> */}
              </div>
            </div>

            {/* User Info Card - Desktop */}
            {/* User Info Card - Desktop - Make it clickable */}
            <Link
              to="/profile"
              className={`hidden lg:flex items-center space-x-3 px-4 py-2 bg-gray-50 rounded-lg ${roleColors.hover} transition-colors cursor-pointer`}
            >
              <div className="w-10 h-10 bg-medical-light rounded-full flex items-center justify-center">
                <User className="h-5 w-5 text-medical" />
              </div>
              <div className="flex flex-col">
                <span className="text-sm font-semibold text-gray-900">{user?.name}</span>
                <span className={`text-xs font-medium ${roleColors.accent}`}>
                  {user?.role === 'doctor' && '👨‍⚕️ Doctor'}
                  {user?.role === 'patient' && '🧑‍🦱 Patient'}
                  {user?.role === 'receptionist' && '💼 Admin'}
                </span>
              </div>
            </Link>

            {/* Logout Button */}
            <button
              onClick={handleLogout}
              className="flex items-center space-x-2 px-4 py-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-all duration-200"
            >
              <LogOut className="h-4 w-4" />
              <span className="text-sm font-medium hidden sm:inline">Logout</span>
            </button>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 rounded-lg text-gray-600 hover:bg-gray-100"
            >
              {mobileMenuOpen ? (
                <X className="h-6 w-6" />
              ) : (
                <Menu className="h-6 w-6" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-gray-200 bg-white">
          <div className="px-4 py-3 space-y-1">
            {/* Mobile User Info with Role */}
            {/* Mobile User Info with Role - Make it clickable */}
<Link
  to="/profile"
  onClick={() => setMobileMenuOpen(false)}
  className={`flex items-center space-x-3 p-3 rounded-lg border-2 mb-3 ${roleColors.badge} cursor-pointer hover:opacity-80 transition-opacity`}
>
  <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center">
    <User className={`h-6 w-6 ${roleColors.accent}`} />
  </div>
  <div className="flex flex-col">
    <span className="text-sm font-bold">{user?.name}</span>
    <span className="text-xs font-semibold uppercase tracking-wider">
      {user?.role === 'doctor' && '👨‍⚕️ Doctor'}
      {user?.role === 'patient' && '🧑‍🦱 Patient'}
      {user?.role === 'receptionist' && '💼 Admin'}
    </span>
  </div>
</Link>

            {/* Mobile Navigation Links */}
            {navLinks.map((link) => {
              const Icon = link.icon;
              const active = isActive(link.to);
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-all ${
                    active
                      ? 'bg-medical text-white'
                      : 'text-gray-700 hover:bg-medical-light'
                  }`}
                >
                  <Icon className="h-5 w-5" />
                  <span className="font-medium">{link.label}</span>
                </Link>
              );
            })}
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;