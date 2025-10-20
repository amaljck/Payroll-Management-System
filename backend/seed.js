const mongoose = require('mongoose');
const User = require('./models/User');
const Employee = require('./models/Employee');
const Payroll = require('./models/Payroll');
require('dotenv').config();

/**
 * Connect to MongoDB
 */
const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/payroll_system');
        console.log('✅ MongoDB Connected Successfully');
    } catch (error) {
        console.error('❌ MongoDB Connection Error:', error.message);
        process.exit(1);
    }
};

/**
 * Create Admin and HR Users
 */
const createUsers = async () => {
    try {
        // Clear existing users
        await User.deleteMany({});

        // Create Admin User
        const adminUser = await User.create({
            username: 'admin',
            email: 'admin@payroll.com',
            password: 'Admin@123',
            role: 'admin',
            isActive: true
        });
        console.log('✅ Admin user created successfully');
        console.log('   Username: admin');
        console.log('   Email: admin@payroll.com');
        console.log('   Password: Admin@123\n');

        // Create HR User
        const hrUser = await User.create({
            username: 'hr_manager',
            email: 'hr@payroll.com',
            password: 'Hr@123456',
            role: 'hr',
            isActive: true
        });
        console.log('✅ HR user created successfully');
        console.log('   Username: hr_manager');
        console.log('   Email: hr@payroll.com');
        console.log('   Password: Hr@123456\n');

        return { adminUser, hrUser };
    } catch (error) {
        console.error('❌ Error creating users:', error.message);
        throw error;
    }
};

/**
 * Create Sample Employees
 */
const createEmployees = async () => {
    try {
        // Clear existing employees
        await Employee.deleteMany({});

        const employees = [
            {
                firstName: 'Rajesh',
                lastName: 'Kumar',
                email: 'rajesh.kumar@company.com',
                phone: '+91 9876543210',
                employeeId: 'EMP001',
                dateOfBirth: new Date('1990-05-15'),
                address: {
                    street: '123 MG Road',
                    city: 'Mumbai',
                    state: 'Maharashtra',
                    zipCode: '400001',
                    country: 'India'
                },
                department: 'Engineering',
                position: 'Senior Software Developer',
                dateOfJoining: new Date('2020-01-15'),
                salary: 75000,
                salaryType: 'monthly',
                bankDetails: {
                    bankName: 'State Bank of India',
                    accountNumber: '1234567890123456',
                    accountHolderName: 'Rajesh Kumar',
                    routingNumber: 'SBIN0001234'
                },
                emergencyContact: {
                    name: 'Priya Kumar',
                    relationship: 'Spouse',
                    phone: '+91 9876543211'
                },
                status: 'active'
            },
            {
                firstName: 'Priya',
                lastName: 'Sharma',
                email: 'priya.sharma@company.com',
                phone: '+91 9876543212',
                employeeId: 'EMP002',
                dateOfBirth: new Date('1992-08-20'),
                address: {
                    street: '456 Park Street',
                    city: 'Delhi',
                    state: 'Delhi',
                    zipCode: '110001',
                    country: 'India'
                },
                department: 'Marketing',
                position: 'Marketing Manager',
                dateOfJoining: new Date('2021-03-20'),
                salary: 67000,
                salaryType: 'monthly',
                bankDetails: {
                    bankName: 'HDFC Bank',
                    accountNumber: '2345678901234567',
                    accountHolderName: 'Priya Sharma',
                    routingNumber: 'HDFC0001234'
                },
                emergencyContact: {
                    name: 'Amit Sharma',
                    relationship: 'Father',
                    phone: '+91 9876543213'
                },
                status: 'active'
            },
            {
                firstName: 'Amit',
                lastName: 'Patel',
                email: 'amit.patel@company.com',
                phone: '+91 9876543214',
                employeeId: 'EMP003',
                dateOfBirth: new Date('1988-11-10'),
                address: {
                    street: '789 Ring Road',
                    city: 'Bangalore',
                    state: 'Karnataka',
                    zipCode: '560001',
                    country: 'India'
                },
                department: 'Finance',
                position: 'Finance Manager',
                dateOfJoining: new Date('2019-06-10'),
                salary: 83000,
                salaryType: 'monthly',
                bankDetails: {
                    bankName: 'ICICI Bank',
                    accountNumber: '3456789012345678',
                    accountHolderName: 'Amit Patel',
                    routingNumber: 'ICIC0001234'
                },
                emergencyContact: {
                    name: 'Neha Patel',
                    relationship: 'Spouse',
                    phone: '+91 9876543215'
                },
                status: 'active'
            },
            {
                firstName: 'Sneha',
                lastName: 'Reddy',
                email: 'sneha.reddy@company.com',
                phone: '+91 9876543216',
                employeeId: 'EMP004',
                dateOfBirth: new Date('1995-03-25'),
                address: {
                    street: '321 Lake View',
                    city: 'Hyderabad',
                    state: 'Telangana',
                    zipCode: '500001',
                    country: 'India'
                },
                department: 'HR',
                position: 'HR Executive',
                dateOfJoining: new Date('2022-02-15'),
                salary: 52000,
                salaryType: 'monthly',
                bankDetails: {
                    bankName: 'Axis Bank',
                    accountNumber: '4567890123456789',
                    accountHolderName: 'Sneha Reddy',
                    routingNumber: 'UTIB0001234'
                },
                emergencyContact: {
                    name: 'Lakshmi Reddy',
                    relationship: 'Mother',
                    phone: '+91 9876543217'
                },
                status: 'active'
            },
            {
                firstName: 'Vikram',
                lastName: 'Singh',
                email: 'vikram.singh@company.com',
                phone: '+91 9876543218',
                employeeId: 'EMP005',
                dateOfBirth: new Date('1991-07-30'),
                address: {
                    street: '654 Civil Lines',
                    city: 'Pune',
                    state: 'Maharashtra',
                    zipCode: '411001',
                    country: 'India'
                },
                department: 'Operations',
                position: 'Operations Manager',
                dateOfJoining: new Date('2020-09-01'),
                salary: 72000,
                salaryType: 'monthly',
                bankDetails: {
                    bankName: 'Punjab National Bank',
                    accountNumber: '5678901234567890',
                    accountHolderName: 'Vikram Singh',
                    routingNumber: 'PUNB0001234'
                },
                emergencyContact: {
                    name: 'Rajesh Singh',
                    relationship: 'Brother',
                    phone: '+91 9876543219'
                },
                status: 'active'
            }
        ];

        const createdEmployees = await Employee.insertMany(employees);
        console.log(`✅ ${createdEmployees.length} sample employees created successfully\n`);
        return createdEmployees;
    } catch (error) {
        console.error('❌ Error creating sample employees:', error.message);
        throw error;
    }
};

/**
 * Create Sample Payroll Records
 */
const createPayrollRecords = async (employees, adminUser) => {
    try {
        // Clear existing payroll records
        await Payroll.deleteMany({});

        const payrollRecords = [];
        const currentDate = new Date();
        const currentMonth = currentDate.getMonth();
        const currentYear = currentDate.getFullYear();

        // Create payroll for last 3 months for each employee
        for (let monthOffset = 0; monthOffset < 3; monthOffset++) {
            const payMonth = currentMonth - monthOffset;
            const payYear = currentYear;

            // Calculate start and end dates for the pay period
            const startDate = new Date(payYear, payMonth, 1);
            const endDate = new Date(payYear, payMonth + 1, 0); // Last day of the month

            for (const employee of employees) {
                const workingDays = 22;
                const presentDays = Math.floor(Math.random() * 3) + 20; // 20-22 days
                const overtimeHours = Math.floor(Math.random() * 20); // 0-20 hours

                // Calculate salary components from the monthly salary
                const monthlySalary = employee.salary;
                const basicSalary = Math.round(monthlySalary * 0.60); // 60% basic
                const houseRent = Math.round(monthlySalary * 0.25); // 25% HRA
                const transportation = Math.round(monthlySalary * 0.10); // 10% transport
                const medical = Math.round(monthlySalary * 0.05); // 5% medical
                const overtimePay = overtimeHours * 500; // ₹500 per hour

                // Deductions
                const providentFund = Math.round(basicSalary * 0.12); // 12% of basic
                const tax = Math.round(basicSalary * 0.10); // 10% tax
                const socialSecurity = 500;
                const insurance = 300;

                // Random status
                const statuses = ['pending', 'approved', 'paid'];
                const status = statuses[Math.floor(Math.random() * statuses.length)];

                payrollRecords.push({
                    employee: employee._id,
                    payPeriod: {
                        startDate,
                        endDate,
                        month: payMonth + 1,
                        year: payYear
                    },
                    basicSalary,
                    allowances: {
                        houseRent,
                        transportation,
                        medical,
                        bonus: 0,
                        overtime: overtimePay,
                        other: 0
                    },
                    deductions: {
                        tax,
                        socialSecurity,
                        insurance,
                        providentFund,
                        loan: 0,
                        other: 0
                    },
                    attendance: {
                        workingDays,
                        presentDays,
                        absentDays: workingDays - presentDays,
                        leaveDays: 0,
                        overtimeHours
                    },
                    grossSalary: 0, // Will be calculated by pre-save hook
                    totalDeductions: 0, // Will be calculated by pre-save hook
                    netSalary: 0, // Will be calculated by pre-save hook
                    status,
                    paymentDate: status === 'paid' ? new Date(payYear, payMonth, 28) : null,
                    generatedBy: adminUser._id
                });
            }
        }

        const createdPayrolls = await Payroll.insertMany(payrollRecords);
        console.log(`✅ ${createdPayrolls.length} sample payroll records created successfully\n`);
        return createdPayrolls;
    } catch (error) {
        console.error('❌ Error creating payroll records:', error.message);
        throw error;
    }
};

/**
 * Main seed function
 */
const seedDatabase = async () => {
    try {
        console.log('🌱 Starting database seeding...\n');

        // Connect to database
        await connectDB();

        // Create users
        const { adminUser, hrUser } = await createUsers();

        // Create employees
        const employees = await createEmployees();

        // Create payroll records (pass adminUser for generatedBy field)
        await createPayrollRecords(employees, adminUser);

        console.log('✅ Database seeded successfully!\n');
        console.log('📝 Summary:');
        console.log('   - 2 Users created (admin, hr_manager)');
        console.log('   - 5 Employees created');
        console.log('   - 15 Payroll records created (3 months per employee)\n');
        console.log('🎯 You can now login with:');
        console.log('   Admin: admin / Admin@123');
        console.log('   HR: hr_manager / Hr@123456\n');

        process.exit(0);
    } catch (error) {
        console.error('❌ Seeding failed:', error);
        process.exit(1);
    }
};

// Run the seed function
seedDatabase();
