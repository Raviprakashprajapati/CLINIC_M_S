# 🏥 Clinic Management System

A comprehensive full-stack clinic management system built with **React**, **TailwindCSS**, **Node.js**, **Express**, and **MongoDB** for managing appointments, patient records, and doctor availability.

## 📋 Features

### Three User Roles

#### 👨‍⚕️ Doctor
- Create and manage availability time slots
- View and manage appointments
- Accept/reject appointment requests
- Add and update patient medical records
- View patient history

#### 👤 Patient
- Register and create account
- Browse and search doctors by specialization
- Book appointments with available slots
- View appointment history
- Access medical records (read-only)
- Cancel appointments

#### 🔐 Receptionist/Admin
- Manage all users (patients, doctors, receptionists)
- View and manage all appointments
- Access all medical records
- Clinic-wide analytics and insights

## 🛠️ Tech Stack

### Frontend
- **React 18** - UI library
- **React Router v6** - Client-side routing
- **TailwindCSS** - Utility-first CSS framework
- **Axios** - HTTP client
- **React Toastify** - Toast notifications
- **Lucide React** - Icon library
- **Vite** - Build tool

### Backend
- **Node.js** - JavaScript runtime
- **Express.js** - Web framework
- **MongoDB** - NoSQL database
- **Mongoose** - ODM for MongoDB
- **JWT** - Authentication
- **Bcrypt.js** - Password hashing

## 📁 Project Structure

```
clinic-management-system/
├── backend/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── userController.js
│   │   ├── slotController.js
│   │   ├── appointmentController.js
│   │   └── recordController.js
│   ├── middleware/
│   │   └── auth.js
│   ├── models/
│   │   ├── User.js
│   │   ├── Slot.js
│   │   ├── Appointment.js
│   │   └── PatientRecord.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── userRoutes.js
│   │   ├── slotRoutes.js
│   │   ├── appointmentRoutes.js
│   │   └── recordRoutes.js
│   ├── .env
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.jsx
│   │   │   ├── ProtectedRoute.jsx
│   │   │   └── Loading.jsx
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   ├── pages/
│   │   │   ├── Login.jsx
│   │   │   ├── Register.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Appointments.jsx
│   │   │   ├── patient/
│   │   │   │   ├── Doctors.jsx
│   │   │   │   └── MedicalRecords.jsx
│   │   │   └── doctor/
│   │   │       └── Slots.jsx
│   │   ├── utils/
│   │   │   ├── api.js
│   │   │   └── helpers.js
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── postcss.config.js
└── README.md
```

## 🚀 Getting Started

### Prerequisites

- **Node.js** (v16 or higher)
- **MongoDB** (v4.4 or higher)
- **npm** or **yarn**

### Installation

1. **Clone the repository**
```bash
git clone <repository-url>
cd clinic-management-system
```

2. **Install Backend Dependencies**
```bash
cd backend
npm install
```

3. **Install Frontend Dependencies**
```bash
cd ../frontend
npm install
```

### Configuration

1. **Backend Configuration**

Create a `.env` file in the `backend` directory:

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/clinic-management
JWT_SECRET=your_jwt_secret_key_change_this_in_production
JWT_EXPIRE=7d
NODE_ENV=development
```

2. **MongoDB Setup**

Make sure MongoDB is running on your system:

```bash
# Start MongoDB (macOS/Linux)
mongod

# Or using MongoDB service
sudo systemctl start mongod
```

### Running the Application

1. **Start the Backend Server**

```bash
cd backend
npm run dev
```

The backend will run on `http://localhost:5000`

2. **Start the Frontend Development Server**

Open a new terminal:

```bash
cd frontend
npm run dev
```

The frontend will run on `http://localhost:3000`

3. **Access the Application**

Open your browser and navigate to: `http://localhost:3000`

## 👥 Demo Accounts

You can create your own accounts or use these demo credentials:

**Patient**
- Email: patient@demo.com
- Password: password

**Doctor**
- Email: doctor@demo.com
- Password: password

**Receptionist/Admin**
- Email: admin@demo.com
- Password: password

*Note: You'll need to create these accounts manually during first setup*

## 🔑 Key Features Explained

### 1. Role-Based Access Control (RBAC)
- JWT-based authentication
- Middleware protection for routes
- Role-specific dashboards and features

### 2. Appointment Management
- Real-time slot availability checking
- Prevents double-booking
- Status tracking (pending, confirmed, cancelled, completed)
- Email notifications (can be implemented)

### 3. Time Slot System
- Doctors create their availability
- 30-minute default intervals
- Visual slot selection interface
- Automatic booking on appointment creation

### 4. Medical Records
- Secure patient record storage
- Doctor access to own patients only
- Read-only access for patients
- Comprehensive medical history tracking

## 🔐 Security Features

- Password hashing with Bcrypt (10 salt rounds)
- JWT token authentication
- Protected API routes
- Role-based authorization
- Input validation
- CORS enabled

## 📊 Database Schema

### User Collection
```javascript
{
  name: String,
  email: String (unique),
  password: String (hashed),
  role: String (patient/doctor/receptionist),
  phone: String,
  // Doctor-specific
  specialization: String,
  qualification: String,
  experience: Number,
  consultationFee: Number,
  // Patient-specific
  dateOfBirth: Date,
  gender: String,
  bloodGroup: String,
  address: String
}
```

### Appointment Collection
```javascript
{
  patientId: ObjectId (ref: User),
  doctorId: ObjectId (ref: User),
  slotId: ObjectId (ref: Slot),
  date: Date,
  startTime: String,
  endTime: String,
  status: String,
  reason: String,
  notes: String
}
```

### Slot Collection
```javascript
{
  doctorId: ObjectId (ref: User),
  date: Date,
  startTime: String,
  endTime: String,
  isBooked: Boolean,
  isAvailable: Boolean
}
```

### PatientRecord Collection
```javascript
{
  patientId: ObjectId (ref: User),
  doctorId: ObjectId (ref: User),
  visitDate: Date,
  symptoms: String,
  diagnosis: String,
  prescription: Array,
  labTests: Array,
  vitalSigns: Object,
  notes: String
}
```

## 🎯 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user

### Users
- `GET /api/users` - Get all users (admin)
- `GET /api/users/doctors` - Get all doctors
- `GET /api/users/:id` - Get user by ID
- `PUT /api/users/:id` - Update user
- `DELETE /api/users/:id` - Deactivate user (admin)

### Slots
- `POST /api/slots` - Create slot (doctor)
- `POST /api/slots/bulk` - Create multiple slots (doctor)
- `GET /api/slots` - Get all slots
- `GET /api/slots/my-slots` - Get doctor's slots
- `PUT /api/slots/:id` - Update slot
- `DELETE /api/slots/:id` - Delete slot

### Appointments
- `POST /api/appointments` - Book appointment (patient)
- `GET /api/appointments` - Get all appointments (admin)
- `GET /api/appointments/my-appointments` - Get patient's appointments
- `GET /api/appointments/doctor-appointments` - Get doctor's appointments
- `PUT /api/appointments/:id` - Update appointment status
- `PUT /api/appointments/:id/cancel` - Cancel appointment
- `DELETE /api/appointments/:id` - Delete appointment (admin)

### Medical Records
- `POST /api/records` - Create record (doctor)
- `GET /api/records` - Get all records (admin)
- `GET /api/records/my-records` - Get patient's records
- `GET /api/records/doctor-records` - Get doctor's patient records
- `PUT /api/records/:id` - Update record
- `DELETE /api/records/:id` - Delete record (admin)

## 🎨 UI Features

- Responsive design for all screen sizes
- Clean and modern interface
- Toast notifications for user feedback
- Loading states
- Error handling
- Modal dialogs for forms
- Color-coded status badges
- Intuitive navigation

## 📝 Future Enhancements

- [ ] Email notifications
- [ ] SMS reminders
- [ ] Payment integration
- [ ] Video consultation
- [ ] Prescription printing
- [ ] Medical report upload
- [ ] Analytics dashboard
- [ ] Export data to PDF
- [ ] Multi-language support
- [ ] Dark mode

## 🐛 Troubleshooting

### MongoDB Connection Issues
```bash
# Check if MongoDB is running
sudo systemctl status mongod

# Restart MongoDB
sudo systemctl restart mongod
```

### Port Already in Use
```bash
# Kill process on port 5000
lsof -ti:5000 | xargs kill -9

# Kill process on port 3000
lsof -ti:3000 | xargs kill -9
```

### Dependencies Issues
```bash
# Clear npm cache and reinstall
rm -rf node_modules package-lock.json
npm cache clean --force
npm install
```

## 📄 License

This project is created for educational purposes as a college project.

## 👨‍💻 Author

Created for MCA College Project

## 🙏 Acknowledgments

- React Documentation
- TailwindCSS Documentation
- MongoDB Documentation
- Express.js Documentation
- Stack Overflow Community

---

For any questions or issues, please create an issue in the repository.
