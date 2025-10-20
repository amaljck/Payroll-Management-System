const express = require('express');
const PDFDocument = require('pdfkit');
const Payroll = require('../models/Payroll');
const Employee = require('../models/Employee');
const { auth, hrOrAdmin } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/payroll
// @desc    Get all payrolls
// @access  Private (HR/Admin)
router.get('/', auth, hrOrAdmin, async (req, res) => {
    try {
        const { page = 1, limit = 10, status, month, year, employeeId } = req.query;
        
        // Build filter object
        const filter = {};
        
        if (status) {
            filter.status = status;
        }
        
        if (month) {
            filter['payPeriod.month'] = parseInt(month);
        }
        
        if (year) {
            filter['payPeriod.year'] = parseInt(year);
        }
        
        if (employeeId) {
            filter.employee = employeeId;
        }

        // Calculate pagination
        const skip = (page - 1) * limit;
        
        // Get payrolls with employee details
        const payrolls = await Payroll.find(filter)
            .populate('employee', 'firstName lastName employeeId department position')
            .populate('generatedBy', 'username email')
            .populate('approvedBy', 'username email')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(parseInt(limit));
            
        const total = await Payroll.countDocuments(filter);

        res.json({
            success: true,
            data: {
                payrolls,
                pagination: {
                    currentPage: parseInt(page),
                    totalPages: Math.ceil(total / limit),
                    totalPayrolls: total,
                    hasNext: page * limit < total,
                    hasPrev: page > 1
                }
            }
        });
    } catch (error) {
        console.error('Get payrolls error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while fetching payrolls',
            error: error.message
        });
    }
});

// @route   GET /api/payroll/:id
// @desc    Get single payroll
// @access  Private (HR/Admin)
router.get('/:id', auth, hrOrAdmin, async (req, res) => {
    try {
        const payroll = await Payroll.findById(req.params.id)
            .populate('employee')
            .populate('generatedBy', 'username email')
            .populate('approvedBy', 'username email');
        
        if (!payroll) {
            return res.status(404).json({
                success: false,
                message: 'Payroll not found'
            });
        }

        res.json({
            success: true,
            data: payroll
        });
    } catch (error) {
        console.error('Get payroll error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while fetching payroll',
            error: error.message
        });
    }
});

// @route   POST /api/payroll
// @desc    Create new payroll
// @access  Private (HR/Admin)
router.post('/', auth, hrOrAdmin, async (req, res) => {
    try {
        const payrollData = {
            ...req.body,
            generatedBy: req.user._id
        };

        // Check if employee exists
        const employee = await Employee.findById(payrollData.employee);
        if (!employee) {
            return res.status(404).json({
                success: false,
                message: 'Employee not found'
            });
        }

        // Check if payroll already exists for this period
        const existingPayroll = await Payroll.findOne({
            employee: payrollData.employee,
            'payPeriod.month': payrollData.payPeriod.month,
            'payPeriod.year': payrollData.payPeriod.year
        });

        if (existingPayroll) {
            return res.status(400).json({
                success: false,
                message: 'Payroll already exists for this employee in this period'
            });
        }

        // Set basic salary from employee if not provided
        if (!payrollData.basicSalary) {
            payrollData.basicSalary = employee.salary;
        }

        const payroll = new Payroll(payrollData);
        await payroll.save();

        // Populate the response
        await payroll.populate('employee', 'firstName lastName employeeId department');

        res.status(201).json({
            success: true,
            message: 'Payroll created successfully',
            data: payroll
        });
    } catch (error) {
        console.error('Create payroll error:', error);
        
        if (error.code === 11000) {
            return res.status(400).json({
                success: false,
                message: 'Payroll already exists for this employee in this period'
            });
        }
        
        if (error.name === 'ValidationError') {
            const errors = Object.values(error.errors).map(e => e.message);
            return res.status(400).json({
                success: false,
                message: 'Validation error',
                errors
            });
        }

        res.status(500).json({
            success: false,
            message: 'Server error while creating payroll',
            error: error.message
        });
    }
});

// @route   PUT /api/payroll/:id
// @desc    Update payroll
// @access  Private (HR/Admin)
router.put('/:id', auth, hrOrAdmin, async (req, res) => {
    try {
        const payroll = await Payroll.findById(req.params.id);
        
        if (!payroll) {
            return res.status(404).json({
                success: false,
                message: 'Payroll not found'
            });
        }

        // Don't allow editing paid payrolls
        if (payroll.status === 'paid') {
            return res.status(400).json({
                success: false,
                message: 'Cannot edit a paid payroll'
            });
        }

        const updatedPayroll = await Payroll.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        ).populate('employee', 'firstName lastName employeeId department');

        res.json({
            success: true,
            message: 'Payroll updated successfully',
            data: updatedPayroll
        });
    } catch (error) {
        console.error('Update payroll error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while updating payroll',
            error: error.message
        });
    }
});

// @route   PUT /api/payroll/:id/approve
// @desc    Approve payroll
// @access  Private (HR/Admin)
router.put('/:id/approve', auth, hrOrAdmin, async (req, res) => {
    try {
        const payroll = await Payroll.findById(req.params.id);
        
        if (!payroll) {
            return res.status(404).json({
                success: false,
                message: 'Payroll not found'
            });
        }

        if (payroll.status !== 'pending') {
            return res.status(400).json({
                success: false,
                message: 'Only pending payrolls can be approved'
            });
        }

        payroll.status = 'approved';
        payroll.approvedBy = req.user._id;
        await payroll.save();

        await payroll.populate('employee', 'firstName lastName employeeId');

        res.json({
            success: true,
            message: 'Payroll approved successfully',
            data: payroll
        });
    } catch (error) {
        console.error('Approve payroll error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while approving payroll',
            error: error.message
        });
    }
});

// @route   PUT /api/payroll/:id/pay
// @desc    Mark payroll as paid
// @access  Private (HR/Admin)
router.put('/:id/pay', auth, hrOrAdmin, async (req, res) => {
    try {
        const payroll = await Payroll.findById(req.params.id);
        
        if (!payroll) {
            return res.status(404).json({
                success: false,
                message: 'Payroll not found'
            });
        }

        if (payroll.status !== 'approved') {
            return res.status(400).json({
                success: false,
                message: 'Only approved payrolls can be marked as paid'
            });
        }

        payroll.status = 'paid';
        payroll.paidBy = req.user._id;
        payroll.paymentDate = new Date();
        await payroll.save();

        await payroll.populate('employee', 'firstName lastName employeeId');

        res.json({
            success: true,
            message: 'Payroll marked as paid successfully',
            data: payroll
        });
    } catch (error) {
        console.error('Pay payroll error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while marking payroll as paid',
            error: error.message
        });
    }
});

// @route   GET /api/payroll/:id/payslip
// @desc    Generate payslip PDF
// @access  Private (HR/Admin)
router.get('/:id/payslip', auth, hrOrAdmin, async (req, res) => {
    try {
        const payroll = await Payroll.findById(req.params.id)
            .populate('employee')
            .populate('generatedBy', 'username');
        
        if (!payroll) {
            return res.status(404).json({
                success: false,
                message: 'Payroll not found'
            });
        }

        // Create PDF document
        const doc = new PDFDocument({ margin: 50 });
        
        // Set response headers
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename="payslip-${payroll.employee.employeeId}-${payroll.payPeriod.month}-${payroll.payPeriod.year}.pdf"`);
        
        // Pipe PDF to response
        doc.pipe(res);

        // Add company header
        doc.fontSize(20).font('Helvetica-Bold').text('PAYROLL MANAGEMENT SYSTEM', 50, 50);
        doc.fontSize(12).font('Helvetica').text('Payslip', 50, 80);
        
        // Add payslip details
        doc.text(`Employee: ${payroll.employee.fullName}`, 50, 120);
        doc.text(`Employee ID: ${payroll.employee.employeeId}`, 50, 140);
        doc.text(`Department: ${payroll.employee.department}`, 50, 160);
        doc.text(`Position: ${payroll.employee.position}`, 50, 180);
        
        doc.text(`Pay Period: ${payroll.payPeriod.month}/${payroll.payPeriod.year}`, 350, 120);
        doc.text(`Generated Date: ${payroll.createdAt.toLocaleDateString()}`, 350, 140);
        doc.text(`Status: ${payroll.status.toUpperCase()}`, 350, 160);
        
        // Add earnings section
        let yPos = 220;
        doc.fontSize(14).font('Helvetica-Bold').text('EARNINGS', 50, yPos);
        yPos += 25;
        
        doc.fontSize(10).font('Helvetica');
        doc.text('Basic Salary', 50, yPos);
        doc.text(`$${payroll.basicSalary.toFixed(2)}`, 400, yPos);
        yPos += 20;
        
        if (payroll.allowances.houseRent > 0) {
            doc.text('House Rent Allowance', 50, yPos);
            doc.text(`$${payroll.allowances.houseRent.toFixed(2)}`, 400, yPos);
            yPos += 20;
        }
        
        if (payroll.allowances.transportation > 0) {
            doc.text('Transportation Allowance', 50, yPos);
            doc.text(`$${payroll.allowances.transportation.toFixed(2)}`, 400, yPos);
            yPos += 20;
        }
        
        if (payroll.allowances.medical > 0) {
            doc.text('Medical Allowance', 50, yPos);
            doc.text(`$${payroll.allowances.medical.toFixed(2)}`, 400, yPos);
            yPos += 20;
        }
        
        if (payroll.allowances.bonus > 0) {
            doc.text('Bonus', 50, yPos);
            doc.text(`$${payroll.allowances.bonus.toFixed(2)}`, 400, yPos);
            yPos += 20;
        }
        
        // Add line
        doc.moveTo(50, yPos + 10).lineTo(500, yPos + 10).stroke();
        yPos += 25;
        
        doc.font('Helvetica-Bold').text('Gross Salary', 50, yPos);
        doc.text(`$${payroll.grossSalary.toFixed(2)}`, 400, yPos);
        yPos += 40;
        
        // Add deductions section
        doc.fontSize(14).font('Helvetica-Bold').text('DEDUCTIONS', 50, yPos);
        yPos += 25;
        
        doc.fontSize(10).font('Helvetica');
        if (payroll.deductions.tax > 0) {
            doc.text('Tax', 50, yPos);
            doc.text(`$${payroll.deductions.tax.toFixed(2)}`, 400, yPos);
            yPos += 20;
        }
        
        if (payroll.deductions.socialSecurity > 0) {
            doc.text('Social Security', 50, yPos);
            doc.text(`$${payroll.deductions.socialSecurity.toFixed(2)}`, 400, yPos);
            yPos += 20;
        }
        
        if (payroll.deductions.insurance > 0) {
            doc.text('Insurance', 50, yPos);
            doc.text(`$${payroll.deductions.insurance.toFixed(2)}`, 400, yPos);
            yPos += 20;
        }
        
        // Add line
        doc.moveTo(50, yPos + 10).lineTo(500, yPos + 10).stroke();
        yPos += 25;
        
        doc.font('Helvetica-Bold').text('Total Deductions', 50, yPos);
        doc.text(`$${payroll.totalDeductions.toFixed(2)}`, 400, yPos);
        yPos += 30;
        
        // Add net salary
        doc.fontSize(16).font('Helvetica-Bold').text('NET SALARY', 50, yPos);
        doc.text(`$${payroll.netSalary.toFixed(2)}`, 400, yPos);
        
        // Add footer
        doc.fontSize(8).font('Helvetica').text('This is a computer generated payslip.', 50, 700);
        
        // Finalize PDF
        doc.end();
        
    } catch (error) {
        console.error('Generate payslip error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while generating payslip',
            error: error.message
        });
    }
});

// @route   GET /api/payroll/stats/overview
// @desc    Get payroll statistics
// @access  Private (HR/Admin)
router.get('/stats/overview', auth, hrOrAdmin, async (req, res) => {
    try {
        const currentMonth = new Date().getMonth() + 1;
        const currentYear = new Date().getFullYear();
        
        const pendingPayrolls = await Payroll.countDocuments({ status: 'pending' });
        const approvedPayrolls = await Payroll.countDocuments({ status: 'approved' });
        const paidPayrolls = await Payroll.countDocuments({ status: 'paid' });
        
        const currentMonthPayrolls = await Payroll.countDocuments({
            'payPeriod.month': currentMonth,
            'payPeriod.year': currentYear
        });
        
        // Total payroll amount for current month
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
                    totalAmount: { $sum: '$netSalary' }
                }
            }
        ]);

        res.json({
            success: true,
            data: {
                pendingPayrolls,
                approvedPayrolls,
                paidPayrolls,
                currentMonthPayrolls,
                currentMonthTotal: currentMonthTotal[0]?.totalAmount || 0
            }
        });
    } catch (error) {
        console.error('Get payroll stats error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while fetching payroll statistics',
            error: error.message
        });
    }
});

module.exports = router;
