import { format, parseISO } from 'date-fns';

// Format date
export const formatDate = (date) => {
  if (!date) return '';
  try {
    return format(parseISO(date), 'MMM dd, yyyy');
  } catch {
    return format(new Date(date), 'MMM dd, yyyy');
  }
};

// Format date and time
export const formatDateTime = (date) => {
  if (!date) return '';
  try {
    return format(parseISO(date), 'MMM dd, yyyy hh:mm a');
  } catch {
    return format(new Date(date), 'MMM dd, yyyy hh:mm a');
  }
};

// Format time
export const formatTime = (time) => {
  if (!time) return '';
  return time;
};

// Get status badge class
export const getStatusBadgeClass = (status) => {
  const classes = {
    pending: 'badge-pending',
    confirmed: 'badge-confirmed',
    cancelled: 'badge-cancelled',
    completed: 'badge-completed'
  };
  return classes[status] || 'badge-pending';
};

// Calculate age from date of birth
export const calculateAge = (dateOfBirth) => {
  if (!dateOfBirth) return '';
  const today = new Date();
  const birthDate = new Date(dateOfBirth);
  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }
  return age;
};

// Generate time slots
export const generateTimeSlots = (startHour = 9, endHour = 17, interval = 30) => {
  const slots = [];
  for (let hour = startHour; hour < endHour; hour++) {
    for (let minute = 0; minute < 60; minute += interval) {
      const time = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
      const nextMinute = minute + interval;
      const nextHour = nextMinute >= 60 ? hour + 1 : hour;
      const endTime = `${nextHour.toString().padStart(2, '0')}:${(nextMinute % 60).toString().padStart(2, '0')}`;
      
      if (nextHour < endHour || (nextHour === endHour && nextMinute % 60 === 0)) {
        slots.push({ startTime: time, endTime });
      }
    }
  }
  return slots;
};

// Validate email
export const isValidEmail = (email) => {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
};

// Validate phone
export const isValidPhone = (phone) => {
  const re = /^[0-9]{10}$/;
  return re.test(phone.replace(/[- ]/g, ''));
};

export default {
  formatDate,
  formatDateTime,
  formatTime,
  getStatusBadgeClass,
  calculateAge,
  generateTimeSlots,
  isValidEmail,
  isValidPhone
};
