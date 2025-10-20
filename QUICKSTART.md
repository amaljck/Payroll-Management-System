# 🚀 Payroll Management System - Quick Start Guide

## ⚡ Quick Setup (5 Minutes)

### Step 1: Install Dependencies

Open PowerShell and navigate to the project folder:

```powershell
cd C:\Users\Admin\Desktop\Payroll

# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install

cd ..
```

### Step 2: Start MongoDB

Make sure MongoDB is running on your system. If you have MongoDB installed:

```powershell
# Start MongoDB service (if not already running)
net start MongoDB
```

Or if using MongoDB Compass, just open it.

### Step 3: Seed the Database

This will create sample data including admin user:

```powershell
cd backend
npm run seed
```

**Important:** Note the admin credentials shown after seeding:
- **Username:** `admin`
- **Password:** `Admin@123`

### Step 4: Start the Application

Open TWO PowerShell windows:

**Window 1 - Backend Server:**
```powershell
cd C:\Users\Admin\Desktop\Payroll\backend
npm run dev
```

Wait until you see: `🚀 MongoDB Connected Successfully` and `🌟 Server is running on port 5000`

**Window 2 - Frontend Application:**
```powershell
cd C:\Users\Admin\Desktop\Payroll\frontend
npm start
```

The browser should automatically open to `http://localhost:3000`

### Step 5: Login

Use the admin credentials:
- **Username:** `admin`
- **Password:** `Admin@123`

## 🎯 Features Overview

### Dashboard
- View employee statistics
- See payroll summaries
- Check recent payroll records
- View monthly trends and department distribution

### Employees Management
- ✅ **Add New Employee** - Click "Add Employee" button
- ✅ **Edit Employee** - Click pencil icon on any employee
- ✅ **Delete Employee** - Click trash icon (soft delete)
- ✅ **Search & Filter** - By department, status, or search term

### Payroll Management
- ✅ **Generate Payroll** - Click "Generate Payroll" button
- ✅ **Approve Payroll** - Click checkmark on pending payrolls
- ✅ **Mark as Paid** - Click dollar icon on approved payrolls
- ✅ **Download Payslip** - Click download icon (PDF)
- ✅ **Filter Payrolls** - By status, month, year

## 🔧 Common Issues & Solutions

### Issue 1: Cannot connect to MongoDB
**Solution:** Make sure MongoDB is running
```powershell
# Check if MongoDB is running
Get-Service MongoDB

# Start MongoDB if not running
net start MongoDB
```

### Issue 2: Port 3000 or 5000 already in use
**Solution:** Kill the process using that port
```powershell
# Find and kill process on port 5000
Get-Process -Id (Get-NetTCPConnection -LocalPort 5000).OwningProcess | Stop-Process -Force

# Find and kill process on port 3000
Get-Process -Id (Get-NetTCPConnection -LocalPort 3000).OwningProcess | Stop-Process -Force
```

### Issue 3: Login not working
**Solutions:**
1. Make sure both backend and frontend are running
2. Check that backend shows "MongoDB Connected Successfully"
3. Re-run the seed script: `cd backend && npm run seed`
4. Clear browser cache and cookies
5. Try using demo credentials shown on login page

### Issue 4: "Employees not loading" or "404 errors"
**Solution:** Make sure the backend server is running and MongoDB is connected

## 📝 Test Data

After seeding, you'll have:
- **2 Users** (admin, hr_manager)
- **5 Sample Employees** 
- **15 Payroll Records** (3 months of data)

## 🎨 Using the Application

### Adding an Employee
1. Go to **Employees** page
2. Click **"Add Employee"** button
3. Fill in the required fields:
   - Employee ID (e.g., EMP006)
   - First Name & Last Name
   - Email
   - Department & Position
   - Date of Joining
   - Salary
4. Click **"Add Employee"**

### Generating Payroll
1. Go to **Payroll** page
2. Click **"Generate Payroll"** button
3. Select **Month** and **Year**
4. Select employees (or Select All)
5. Click **"Generate Payroll"**

### Approving & Paying Payroll
1. Go to **Payroll** page
2. Find a **pending** payroll
3. Click the **checkmark icon** to approve
4. Click the **dollar icon** to mark as paid
5. Click the **download icon** to get PDF payslip

## 🛠️ VS Code Tasks

You can also use VS Code tasks:
- Press `Ctrl+Shift+B` to see available tasks
- **Start Backend Server** - Runs backend
- **Start Frontend** - Runs frontend  
- **Seed Database** - Seeds the database

## 📦 Project Structure

```
Payroll/
├── backend/           # Express.js API
│   ├── models/       # MongoDB models
│   ├── routes/       # API routes
│   ├── middleware/   # Auth middleware
│   └── server.js     # Main server file
│
├── frontend/         # React application
│   ├── src/
│   │   ├── components/  # Reusable components
│   │   ├── pages/       # Page components
│   │   ├── context/     # React Context
│   │   ├── services/    # API services
│   │   └── utils/       # Helper functions
│   └── public/
│
└── README.md
```

## 🔐 Default Credentials

**Admin Account:**
- Username: `admin`
- Password: `Admin@123`

**HR Account:**
- Username: `hr_manager`
- Password: `Hr@123456`

## 🎉 You're All Set!

The application should now be fully functional with:
- ✅ Login working
- ✅ Dashboard showing statistics
- ✅ Add/Edit/Delete employees
- ✅ Generate/Approve/Pay payrolls
- ✅ Download payslips
- ✅ All buttons clickable and functional

## 📞 Need Help?

If you encounter any issues:
1. Check that MongoDB is running
2. Check that both backend and frontend servers are running
3. Check browser console for errors (F12)
4. Check backend terminal for errors
5. Try restarting both servers

Enjoy using the Payroll Management System! 🎊
