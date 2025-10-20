# Payroll Management System

A modern, full-stack payroll management system built with the MERN stack, featuring a sleek dark theme UI with animations and comprehensive payroll functionality.

## 🚀 Features

### Admin Authentication
- Secure JWT-based authentication
- Role-based access control
- Password encryption with bcrypt

### Employee Management
- Add, edit, and manage employees
- Complete employee profiles with personal and bank details
- Department-wise organization
- Employee status tracking (Active/Inactive/Terminated)

### Payroll Management
- Generate monthly payrolls
- Comprehensive salary calculation with allowances and deductions
- Payroll approval workflow
- PDF payslip generation
- Payment tracking and history

### Dashboard & Analytics
- Real-time statistics and KPIs
- Interactive charts and graphs
- Department-wise employee distribution
- Monthly payroll trends
- Pending payrolls overview

### Modern UI/UX
- Dark theme with glassmorphism effects
- Smooth animations with Framer Motion
- Responsive design for all devices
- Beautiful gradient elements and hover effects
- Loading states and error handling

## 🛠️ Tech Stack

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM
- **JWT** - Authentication
- **bcryptjs** - Password hashing
- **PDFKit** - PDF generation
- **Multer** - File uploads

### Frontend
- **React 18** - UI library
- **React Router** - Navigation
- **Tailwind CSS** - Styling
- **Framer Motion** - Animations
- **Heroicons** - Icons
- **Recharts** - Charts and graphs
- **React Hot Toast** - Notifications
- **Axios** - HTTP client

## 📦 Installation

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local or cloud)
- npm or yarn

### Backend Setup
1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create a `.env` file with the following variables:
   ```env
   PORT=5000
   CLIENT_URL=http://localhost:3000
   MONGODB_URI=mongodb://localhost:27017/payroll_system
   JWT_SECRET=your_super_secret_jwt_key_here
   JWT_EXPIRE=30d
   ```

4. Start the development server:
   ```bash
   npm run dev
   ```

### Frontend Setup
1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create a `.env` file (optional):
   ```env
   REACT_APP_API_URL=http://localhost:5000/api
   ```

4. Start the development server:
   ```bash
   npm start
   ```

## 🔧 Usage

### Initial Setup
1. Start both backend and frontend servers
2. Navigate to `http://localhost:3000`
3. Register the first admin user or use demo credentials:
   - Username: `admin`
   - Password: `123456`

### Employee Management
1. Navigate to the Employees page
2. Click "Add Employee" to create new employee records
3. Fill in all required information including personal details, job information, and bank details
4. Edit or delete employees as needed

### Payroll Processing
1. Go to the Payroll page
2. Click "Generate Payroll" to create new payroll records
3. Select employees and pay period
4. Configure allowances and deductions
5. Approve and process payments
6. Generate and download PDF payslips

## 📊 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new admin
- `POST /api/auth/login` - Login
- `GET /api/auth/me` - Get current user
- `POST /api/auth/logout` - Logout

### Employees
- `GET /api/employees` - Get all employees
- `POST /api/employees` - Create employee
- `GET /api/employees/:id` - Get employee by ID
- `PUT /api/employees/:id` - Update employee
- `DELETE /api/employees/:id` - Delete employee

### Payroll
- `GET /api/payroll` - Get all payrolls
- `POST /api/payroll` - Create payroll
- `GET /api/payroll/:id` - Get payroll by ID
- `PUT /api/payroll/:id` - Update payroll
- `PUT /api/payroll/:id/approve` - Approve payroll
- `PUT /api/payroll/:id/pay` - Mark as paid
- `GET /api/payroll/:id/payslip` - Generate PDF payslip

### Dashboard
- `GET /api/dashboard/stats` - Get dashboard statistics
- `GET /api/dashboard/pending-payrolls` - Get pending payrolls

## 🎨 Design Features

### Dark Theme
- Modern dark color scheme
- High contrast for accessibility
- Consistent color palette

### Animations
- Smooth page transitions
- Hover effects and micro-interactions
- Loading animations
- Staggered list animations

### Responsive Design
- Mobile-first approach
- Tablet and desktop optimized
- Flexible grid layouts

## 🔒 Security

- JWT-based authentication
- Password hashing with bcrypt
- Input validation and sanitization
- CORS protection
- Rate limiting (recommended for production)

## 🚧 Future Enhancements

- [ ] Role-based permissions (HR, Manager, Employee)
- [ ] Email notifications for payroll activities
- [ ] Advanced reporting and analytics
- [ ] Mobile application
- [ ] Integration with accounting systems
- [ ] Automated tax calculations
- [ ] Leave management integration
- [ ] Performance tracking

## 📝 Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## 📄 License

This project is licensed under the MIT License.

## 👥 Support

For support and questions, please open an issue in the repository.

---

Built with ❤️ using the MERN stack
