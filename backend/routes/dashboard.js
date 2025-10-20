const express = require('express');
const Employee = require('../models/Employee');
const Payroll = require('../models/Payroll');
const { auth, hrOrAdmin } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/dashboard/stats
// @desc    Get dashboard statistics
// @access  Private (HR/Admin)
router.get('/stats', auth, hrOrAdmin, async (req, res) => {
    try {
        const currentDate = new Date();
        const currentMonth = currentDate.getMonth() + 1;
        const currentYear = currentDate.getFullYear();
        const lastMonth = currentMonth === 1 ? 12 : currentMonth - 1;
        const lastMonthYear = currentMonth === 1 ? currentYear - 1 : currentYear;

        // Employee Statistics
        const totalEmployees = await Employee.countDocuments();
        const activeEmployees = await Employee.countDocuments({ status: 'active' });
        const newEmployeesThisMonth = await Employee.countDocuments({
            status: 'active',
            dateOfJoining: {
                $gte: new Date(currentYear, currentMonth - 1, 1),
                $lt: new Date(currentYear, currentMonth, 1)
            }
        });

        // Payroll Statistics
        const pendingPayrolls = await Payroll.countDocuments({ status: 'pending' });
        const currentMonthPayrolls = await Payroll.countDocuments({
            'payPeriod.month': currentMonth,
            'payPeriod.year': currentYear
        });

        // Financial Statistics
        const currentMonthTotal = await Payroll.aggregate([
            {
                $match: {
                    'payPeriod.month': currentMonth,
                    'payPeriod.year': currentYear,
                    status: { $ne: 'cancelled' }
                }
            },
            {
                $group: {
                    _id: null,
                    totalAmount: { $sum: '$netSalary' },
                    paidAmount: {
                        $sum: {
                            $cond: [{ $eq: ['$status', 'paid'] }, '$netSalary', 0]
                        }
                    }
                }
            }
        ]);

        const lastMonthTotal = await Payroll.aggregate([
            {
                $match: {
                    'payPeriod.month': lastMonth,
                    'payPeriod.year': lastMonthYear,
                    status: 'paid'
                }
            },
            {
                $group: {
                    _id: null,
                    totalAmount: { $sum: '$netSalary' }
                }
            }
        ]);

        // Department wise employee count
        const departmentStats = await Employee.aggregate([
            { $match: { status: 'active' } },
            { $group: { _id: '$department', count: { $sum: 1 } } },
            { $sort: { count: -1 } }
        ]);

        // Recent payrolls (last 5)
        const recentPayrolls = await Payroll.find()
            .populate('employee', 'firstName lastName employeeId department')
            .sort({ createdAt: -1 })
            .limit(5);

        // Monthly payroll trend (last 6 months)
        const sixMonthsAgo = new Date();
        sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

        const monthlyTrend = await Payroll.aggregate([
            {
                $match: {
                    createdAt: { $gte: sixMonthsAgo },
                    status: 'paid'
                }
            },
            {
                $group: {
                    _id: {
                        month: '$payPeriod.month',
                        year: '$payPeriod.year'
                    },
                    totalAmount: { $sum: '$netSalary' },
                    count: { $sum: 1 }
                }
            },
            { $sort: { '_id.year': 1, '_id.month': 1 } }
        ]);

        res.json({
            success: true,
            data: {
                employeeStats: {
                    total: totalEmployees,
                    active: activeEmployees,
                    newThisMonth: newEmployeesThisMonth,
                    departments: departmentStats
                },
                payrollStats: {
                    pending: pendingPayrolls,
                    currentMonth: currentMonthPayrolls,
                    currentMonthTotal: currentMonthTotal[0]?.totalAmount || 0,
                    currentMonthPaid: currentMonthTotal[0]?.paidAmount || 0,
                    lastMonthTotal: lastMonthTotal[0]?.totalAmount || 0
                },
                recentPayrolls,
                monthlyTrend
            }
        });
    } catch (error) {
        console.error('Get dashboard stats error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while fetching dashboard statistics',
            error: error.message
        });
    }
});

// @route   GET /api/dashboard/pending-payrolls
// @desc    Get pending payrolls for dashboard
// @access  Private (HR/Admin)
router.get('/pending-payrolls', auth, hrOrAdmin, async (req, res) => {
    try {
        const pendingPayrolls = await Payroll.find({ status: 'pending' })
            .populate('employee', 'firstName lastName employeeId department position')
            .sort({ createdAt: -1 })
            .limit(10);

        res.json({
            success: true,
            data: pendingPayrolls
        });
    } catch (error) {
        console.error('Get pending payrolls error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while fetching pending payrolls',
            error: error.message
        });
    }
});

// @route   GET /api/dashboard/upcoming-payments
// @desc    Get upcoming payment deadlines
// @access  Private (HR/Admin)
router.get('/upcoming-payments', auth, hrOrAdmin, async (req, res) => {
    try {
        const currentDate = new Date();
        const nextMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1);
        
        // Get employees who don't have payroll for next month
        const allActiveEmployees = await Employee.find({ status: 'active' }).select('_id');
        const employeeIds = allActiveEmployees.map(emp => emp._id);
        
        const existingPayrolls = await Payroll.find({
            employee: { $in: employeeIds },
            'payPeriod.month': nextMonth.getMonth() + 1,
            'payPeriod.year': nextMonth.getFullYear()
        }).select('employee');
        
        const existingEmployeeIds = existingPayrolls.map(p => p.employee.toString());
        const upcomingPaymentEmployees = await Employee.find({
            _id: { $in: employeeIds.filter(id => !existingEmployeeIds.includes(id.toString())) }
        }).select('firstName lastName employeeId department salary');

        res.json({
            success: true,
            data: upcomingPaymentEmployees
        });
    } catch (error) {
        console.error('Get upcoming payments error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while fetching upcoming payments',
            error: error.message
        });
    }
});

module.exports = router;
