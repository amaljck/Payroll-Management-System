# Payroll Management System - Setup & Run Guide

## Prerequisites
✅ Node.js installed
✅ MongoDB installed and running (or MongoDB Atlas account)

## Quick Start

### Step 1: MongoDB Setup
Make sure MongoDB is running on your system:
```bash
# Check if MongoDB is running (if using local MongoDB)
mongod --version

# If MongoDB is not running, start it:
# On Windows (as service):
net start MongoDB

# Or start manually:
mongod
```

### Step 2: Seed the Database
Open a terminal in the backend folder and run:
```bash
cd backend
npm run seed
```

You should see:
- ✅ 2 Users created (admin, hr_manager)
- ✅ 5 Employees created
- ✅ 15 Payroll records created

### Step 3: Start Backend Server
In the same terminal (or new one):
```bash
cd backend
npm run dev
```

Server will start on: http://localhost:5000

### Step 4: Start Frontend Application
Open a NEW terminal and run:
```bash
cd frontend
npm start
```

Frontend will start on: http://localhost:3000

## Login Credentials

### Admin Account
- **Username:** admin
- **Password:** Admin@123

### HR Account
- **Username:** hr_manager
- **Password:** Hr@123456

## Testing the Application

1. **Login Page** - http://localhost:3000
   - Enter admin credentials
   
2. **Dashboard** - View statistics and pending payrolls
   
3. **Employees** - Add, edit, delete, and search employees
   
4. **Payroll** - Generate payroll, approve, and mark as paid
   
5. **Generate Payslip** - Select employee and month to generate PDF

## Troubleshooting

### MongoDB Connection Error
- Make sure MongoDB is running
- Check `.env` file in backend folder for correct MONGODB_URI
- Default: `mongodb://localhost:27017/payroll_system`

### Port Already in Use
- Backend (5000): Change PORT in backend/.env
- Frontend (3000): Will prompt to use different port automatically

### API Connection Error
- Make sure backend server is running on port 5000
- Check frontend/.env has: `REACT_APP_API_URL=http://localhost:5000`

## Project Structure

```
Payroll/
├── backend/          # Express.js API Server
│   ├── models/       # MongoDB schemas
│   ├── routes/       # API endpoints
│   ├── middleware/   # Authentication
│   └── server.js     # Entry point
│
└── frontend/         # React Application
    ├── src/
    │   ├── pages/    # Main pages
    │   ├── components/ # Reusable components
    │   ├── context/  # Auth context
    │   └── services/ # API calls
    └── public/
```

## Features Implemented

✅ Admin Authentication with JWT
✅ Employee Management (CRUD)
✅ Payroll Generation & Management
✅ PDF Payslip Generation
✅ Dashboard with Charts
✅ Modern Dark Theme UI
✅ Smooth Animations
✅ Responsive Design

## Tech Stack

**Backend:**
- Node.js + Express.js
- MongoDB + Mongoose
- JWT Authentication
- bcryptjs for password hashing

**Frontend:**
- React 19
- Tailwind CSS v4
- Framer Motion
- Heroicons
- Recharts
- React Router DOM

---

**Happy Testing! 🚀**
