const express = require('express');
const Employee = require('../models/Employee');
const { auth, hrOrAdmin } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/employees
// @desc    Get all employees
// @access  Private (HR/Admin)
router.get('/', auth, hrOrAdmin, async (req, res) => {
    try {
        const { page = 1, limit = 10, search, department, status } = req.query;
        
        // Build filter object
        const filter = {};
        
        if (search) {
            filter.$or = [
                { firstName: { $regex: search, $options: 'i' } },
                { lastName: { $regex: search, $options: 'i' } },
                { email: { $regex: search, $options: 'i' } },
                { employeeId: { $regex: search, $options: 'i' } }
            ];
        }
        
        if (department) {
            filter.department = department;
        }
        
        if (status) {
            filter.status = status;
        }

        // Calculate pagination
        const skip = (page - 1) * limit;
        
        // Get employees with pagination
        const employees = await Employee.find(filter)
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(parseInt(limit));
            
        const total = await Employee.countDocuments(filter);

        res.json({
            success: true,
            data: {
                employees,
                pagination: {
                    currentPage: parseInt(page),
                    totalPages: Math.ceil(total / limit),
                    totalEmployees: total,
                    hasNext: page * limit < total,
                    hasPrev: page > 1
                }
            }
        });
    } catch (error) {
        console.error('Get employees error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while fetching employees',
            error: error.message
        });
    }
});

// @route   GET /api/employees/:id
// @desc    Get single employee
// @access  Private (HR/Admin)
router.get('/:id', auth, hrOrAdmin, async (req, res) => {
    try {
        const employee = await Employee.findById(req.params.id);
        
        if (!employee) {
            return res.status(404).json({
                success: false,
                message: 'Employee not found'
            });
        }

        res.json({
            success: true,
            data: employee
        });
    } catch (error) {
        console.error('Get employee error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while fetching employee',
            error: error.message
        });
    }
});

// @route   POST /api/employees
// @desc    Create new employee
// @access  Private (HR/Admin)
router.post('/', auth, hrOrAdmin, async (req, res) => {
    try {
        const employeeData = req.body;
        
        // Generate employee ID if not provided
        if (!employeeData.employeeId) {
            const lastEmployee = await Employee.findOne().sort({ createdAt: -1 });
            const lastId = lastEmployee ? parseInt(lastEmployee.employeeId.slice(3)) : 0;
            employeeData.employeeId = `EMP${String(lastId + 1).padStart(4, '0')}`;
        }

        const employee = new Employee(employeeData);
        await employee.save();

        res.status(201).json({
            success: true,
            message: 'Employee created successfully',
            data: employee
        });
    } catch (error) {
        console.error('Create employee error:', error);
        
        if (error.code === 11000) {
            return res.status(400).json({
                success: false,
                message: 'Employee with this email or ID already exists'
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
            message: 'Server error while creating employee',
            error: error.message
        });
    }
});

// @route   PUT /api/employees/:id
// @desc    Update employee
// @access  Private (HR/Admin)
router.put('/:id', auth, hrOrAdmin, async (req, res) => {
    try {
        const employee = await Employee.findById(req.params.id);
        
        if (!employee) {
            return res.status(404).json({
                success: false,
                message: 'Employee not found'
            });
        }

        // Update employee
        const updatedEmployee = await Employee.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        res.json({
            success: true,
            message: 'Employee updated successfully',
            data: updatedEmployee
        });
    } catch (error) {
        console.error('Update employee error:', error);
        
        if (error.code === 11000) {
            return res.status(400).json({
                success: false,
                message: 'Employee with this email already exists'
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
            message: 'Server error while updating employee',
            error: error.message
        });
    }
});

// @route   DELETE /api/employees/:id
// @desc    Delete employee
// @access  Private (HR/Admin)
router.delete('/:id', auth, hrOrAdmin, async (req, res) => {
    try {
        const employee = await Employee.findById(req.params.id);
        
        if (!employee) {
            return res.status(404).json({
                success: false,
                message: 'Employee not found'
            });
        }

        // Soft delete - change status to terminated
        employee.status = 'terminated';
        await employee.save();

        res.json({
            success: true,
            message: 'Employee deleted successfully'
        });
    } catch (error) {
        console.error('Delete employee error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while deleting employee',
            error: error.message
        });
    }
});

// @route   GET /api/employees/stats/overview
// @desc    Get employee statistics
// @access  Private (HR/Admin)
router.get('/stats/overview', auth, hrOrAdmin, async (req, res) => {
    try {
        const totalEmployees = await Employee.countDocuments();
        const activeEmployees = await Employee.countDocuments({ status: 'active' });
        const inactiveEmployees = await Employee.countDocuments({ status: 'inactive' });
        const terminatedEmployees = await Employee.countDocuments({ status: 'terminated' });
        
        // Department wise count
        const departmentStats = await Employee.aggregate([
            { $match: { status: 'active' } },
            { $group: { _id: '$department', count: { $sum: 1 } } },
            { $sort: { count: -1 } }
        ]);

        res.json({
            success: true,
            data: {
                totalEmployees,
                activeEmployees,
                inactiveEmployees,
                terminatedEmployees,
                departmentStats
            }
        });
    } catch (error) {
        console.error('Get employee stats error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while fetching employee statistics',
            error: error.message
        });
    }
});

module.exports = router;
