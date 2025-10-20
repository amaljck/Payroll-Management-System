const mongoose = require('mongoose');

const PayrollSchema = new mongoose.Schema({
    employee: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Employee',
        required: true
    },
    payPeriod: {
        startDate: {
            type: Date,
            required: true
        },
        endDate: {
            type: Date,
            required: true
        },
        month: {
            type: Number,
            required: true,
            min: 1,
            max: 12
        },
        year: {
            type: Number,
            required: true
        }
    },
    basicSalary: {
        type: Number,
        required: true,
        min: 0
    },
    allowances: {
        houseRent: { type: Number, default: 0 },
        transportation: { type: Number, default: 0 },
        medical: { type: Number, default: 0 },
        bonus: { type: Number, default: 0 },
        overtime: { type: Number, default: 0 },
        other: { type: Number, default: 0 }
    },
    deductions: {
        tax: { type: Number, default: 0 },
        socialSecurity: { type: Number, default: 0 },
        insurance: { type: Number, default: 0 },
        providentFund: { type: Number, default: 0 },
        loan: { type: Number, default: 0 },
        other: { type: Number, default: 0 }
    },
    attendance: {
        workingDays: { type: Number, required: true },
        presentDays: { type: Number, required: true },
        absentDays: { type: Number, default: 0 },
        leaveDays: { type: Number, default: 0 },
        overtimeHours: { type: Number, default: 0 }
    },
    grossSalary: {
        type: Number,
        default: 0
    },
    totalDeductions: {
        type: Number,
        default: 0
    },
    netSalary: {
        type: Number,
        default: 0
    },
    status: {
        type: String,
        enum: ['pending', 'approved', 'paid', 'cancelled'],
        default: 'pending'
    },
    paymentDate: {
        type: Date,
        default: null
    },
    paymentMethod: {
        type: String,
        enum: ['bank_transfer', 'check', 'cash'],
        default: 'bank_transfer'
    },
    notes: {
        type: String,
        trim: true
    },
    generatedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    approvedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        default: null
    },
    paidBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        default: null
    }
}, {
    timestamps: true
});

// Compound index to ensure one payroll per employee per period
PayrollSchema.index({ employee: 1, 'payPeriod.month': 1, 'payPeriod.year': 1 }, { unique: true });

// Calculate totals before saving
PayrollSchema.pre('save', function(next) {
    // Calculate gross salary
    const totalAllowances = Object.values(this.allowances).reduce((sum, val) => sum + (val || 0), 0);
    this.grossSalary = this.basicSalary + totalAllowances;
    
    // Calculate total deductions
    this.totalDeductions = Object.values(this.deductions).reduce((sum, val) => sum + (val || 0), 0);
    
    // Calculate net salary
    this.netSalary = this.grossSalary - this.totalDeductions;
    
    next();
});

module.exports = mongoose.model('Payroll', PayrollSchema);
