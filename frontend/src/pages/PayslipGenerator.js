import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import {
  DocumentArrowDownIcon,
  PrinterIcon,
  MagnifyingGlassIcon,
  CalendarIcon,
  UserIcon,
  CurrencyDollarIcon,
} from '@heroicons/react/24/outline';
import api from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import toast from 'react-hot-toast';
import { formatCurrency, formatDate, getMonthName } from '../utils/helpers';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

const PayslipGenerator = () => {
  const [employees, setEmployees] = useState([]);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [payrollData, setPayrollData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [showPreview, setShowPreview] = useState(false);
  
  const payslipRef = useRef(null);
  
  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 5 }, (_, i) => currentYear - 2 + i);
  const months = Array.from({ length: 12 }, (_, i) => ({ 
    value: i + 1, 
    name: getMonthName(i + 1) 
  }));

  useEffect(() => {
    fetchEmployees();
  }, []);

  useEffect(() => {
    if (selectedEmployee) {
      fetchPayrollData();
    }
  }, [selectedEmployee, selectedMonth, selectedYear]);

  const fetchEmployees = async () => {
    try {
      setLoading(true);
      const response = await api.get('/employees');
      setEmployees(response.data.data.employees.filter(emp => emp.status === 'active'));
    } catch (error) {
      toast.error('Failed to fetch employees');
    } finally {
      setLoading(false);
    }
  };

  const fetchPayrollData = async () => {
    if (!selectedEmployee) return;
    
    try {
      setLoading(true);
      const response = await api.get(`/payroll`, {
        params: {
          employee: selectedEmployee._id,
          month: selectedMonth,
          year: selectedYear,
        }
      });
      
      if (response.data.data.payrolls.length > 0) {
        setPayrollData(response.data.data.payrolls[0]);
        setShowPreview(true);
      } else {
        setPayrollData(null);
        setShowPreview(false);
        toast.error('No payroll found for selected period');
      }
    } catch (error) {
      toast.error('Failed to fetch payroll data');
      setPayrollData(null);
      setShowPreview(false);
    } finally {
      setLoading(false);
    }
  };

  const generatePDF = async () => {
    if (!payslipRef.current || !payrollData) return;

    try {
      setGenerating(true);
      
      // Capture the payslip as canvas
      const canvas = await html2canvas(payslipRef.current, {
        scale: 2,
        backgroundColor: '#1a1b2e',
        logging: false,
      });
      
      // Create PDF
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();
      const imgWidth = canvas.width;
      const imgHeight = canvas.height;
      const ratio = Math.min(pdfWidth / imgWidth, pdfHeight / imgHeight);
      const imgX = (pdfWidth - imgWidth * ratio) / 2;
      const imgY = 10;
      
      pdf.addImage(imgData, 'PNG', imgX, imgY, imgWidth * ratio, imgHeight * ratio);
      
      // Download the PDF
      const fileName = `Payslip_${selectedEmployee.firstName}_${selectedEmployee.lastName}_${getMonthName(selectedMonth)}_${selectedYear}.pdf`;
      pdf.save(fileName);
      
      toast.success('Payslip downloaded successfully');
    } catch (error) {
      console.error('Error generating PDF:', error);
      toast.error('Failed to generate PDF');
    } finally {
      setGenerating(false);
    }
  };

  const handlePrint = () => {
    if (!payslipRef.current) return;
    
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Payslip - ${selectedEmployee?.firstName} ${selectedEmployee?.lastName}</title>
          <style>
            body { margin: 0; padding: 20px; font-family: Arial, sans-serif; }
            @media print { body { margin: 0; } }
          </style>
        </head>
        <body>
          ${payslipRef.current.innerHTML}
        </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => {
      printWindow.print();
      printWindow.close();
    }, 250);
  };

  const filteredEmployees = employees.filter(emp => 
    emp.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    emp.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    emp.employeeId.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const calculateTotalAllowances = () => {
    if (!payrollData?.allowances) return 0;
    return Object.values(payrollData.allowances).reduce((sum, val) => sum + (val || 0), 0);
  };

  const calculateTotalDeductions = () => {
    if (!payrollData?.totalDeductions) return 0;
    return payrollData.totalDeductions;
  };

  if (loading && !selectedEmployee) {
    return <LoadingSpinner message="Loading employees..." />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row sm:items-center sm:justify-between"
      >
        <div>
          <h1 className="text-2xl font-bold text-white">Generate Payslip</h1>
          <p className="text-gray-400 mt-1">Select employee and period to generate payslip</p>
        </div>
        {showPreview && payrollData && (
          <div className="flex space-x-3 mt-4 sm:mt-0">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handlePrint}
              className="btn-secondary flex items-center"
            >
              <PrinterIcon className="w-5 h-5 mr-2" />
              Print
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={generatePDF}
              disabled={generating}
              className="btn-primary flex items-center"
            >
              {generating ? (
                <>
                  <LoadingSpinner size="small" />
                  <span className="ml-2">Generating...</span>
                </>
              ) : (
                <>
                  <DocumentArrowDownIcon className="w-5 h-5 mr-2" />
                  Download PDF
                </>
              )}
            </motion.button>
          </div>
        )}
      </motion.div>

      {/* Selection Panel */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="card"
      >
        <h2 className="text-lg font-semibold text-white mb-4">Selection Criteria</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          {/* Month Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              <CalendarIcon className="w-4 h-4 inline mr-1" />
              Month
            </label>
            <select
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(Number(e.target.value))}
              className="form-input w-full"
            >
              {months.map(month => (
                <option key={month.value} value={month.value}>{month.name}</option>
              ))}
            </select>
          </div>

          {/* Year Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              <CalendarIcon className="w-4 h-4 inline mr-1" />
              Year
            </label>
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(Number(e.target.value))}
              className="form-input w-full"
            >
              {years.map(year => (
                <option key={year} value={year}>{year}</option>
              ))}
            </select>
          </div>

          {/* Search Employee */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              <UserIcon className="w-4 h-4 inline mr-1" />
              Search Employee
            </label>
            <div className="relative">
              <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search by name or ID..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="form-input pl-10 w-full"
              />
            </div>
          </div>
        </div>

        {/* Employee List */}
        <div>
          <h3 className="text-sm font-medium text-gray-300 mb-3">Select Employee</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 max-h-64 overflow-y-auto">
            {filteredEmployees.map(employee => (
              <motion.button
                key={employee._id}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setSelectedEmployee(employee)}
                className={`p-4 rounded-lg text-left transition-all ${
                  selectedEmployee?._id === employee._id
                    ? 'bg-primary-500/20 border-2 border-primary-500'
                    : 'bg-dark-800/50 border border-dark-700 hover:border-primary-500/50'
                }`}
              >
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-gradient-to-r from-primary-500 to-accent-500 rounded-full flex items-center justify-center text-white text-sm font-medium">
                    {employee.firstName[0]}{employee.lastName[0]}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-white truncate">
                      {employee.firstName} {employee.lastName}
                    </p>
                    <p className="text-xs text-gray-400 truncate">{employee.employeeId}</p>
                    <p className="text-xs text-gray-400 truncate">{employee.designation}</p>
                  </div>
                </div>
              </motion.button>
            ))}
          </div>
          
          {filteredEmployees.length === 0 && (
            <div className="text-center py-8 text-gray-400">
              No employees found
            </div>
          )}
        </div>
      </motion.div>

      {/* Payslip Preview */}
      {showPreview && payrollData && selectedEmployee && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="card"
        >
          <div ref={payslipRef} className="bg-white text-gray-900 p-8 rounded-lg">
            {/* Company Header */}
            <div className="text-center border-b-2 border-gray-800 pb-6 mb-6">
              <h1 className="text-3xl font-bold text-gray-900">PayrollMaster Pro</h1>
              <p className="text-gray-600 mt-2">123 Business Street, City, State 12345</p>
              <p className="text-gray-600">Email: hr@payrollmaster.com | Phone: (555) 123-4567</p>
            </div>

            {/* Payslip Title */}
            <div className="text-center mb-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-2">SALARY SLIP</h2>
              <p className="text-lg text-gray-700">
                For the Month of {getMonthName(payrollData.payPeriod.month)} {payrollData.payPeriod.year}
              </p>
            </div>

            {/* Employee Details */}
            <div className="grid grid-cols-2 gap-6 mb-8">
              <div>
                <h3 className="text-sm font-semibold text-gray-500 uppercase mb-3">Employee Details</h3>
                <div className="space-y-2">
                  <p className="flex justify-between">
                    <span className="text-gray-600">Employee Name:</span>
                    <span className="font-semibold">{selectedEmployee.firstName} {selectedEmployee.lastName}</span>
                  </p>
                  <p className="flex justify-between">
                    <span className="text-gray-600">Employee ID:</span>
                    <span className="font-semibold">{selectedEmployee.employeeId}</span>
                  </p>
                  <p className="flex justify-between">
                    <span className="text-gray-600">Designation:</span>
                    <span className="font-semibold">{selectedEmployee.designation}</span>
                  </p>
                  <p className="flex justify-between">
                    <span className="text-gray-600">Department:</span>
                    <span className="font-semibold">{selectedEmployee.department}</span>
                  </p>
                </div>
              </div>

              <div>
                <h3 className="text-sm font-semibold text-gray-500 uppercase mb-3">Payment Details</h3>
                <div className="space-y-2">
                  <p className="flex justify-between">
                    <span className="text-gray-600">Pay Period:</span>
                    <span className="font-semibold">{getMonthName(payrollData.payPeriod.month)} {payrollData.payPeriod.year}</span>
                  </p>
                  <p className="flex justify-between">
                    <span className="text-gray-600">Payment Date:</span>
                    <span className="font-semibold">{payrollData.paymentDate ? formatDate(payrollData.paymentDate) : 'Pending'}</span>
                  </p>
                  <p className="flex justify-between">
                    <span className="text-gray-600">Status:</span>
                    <span className="font-semibold uppercase">{payrollData.status}</span>
                  </p>
                  <p className="flex justify-between">
                    <span className="text-gray-600">Bank Account:</span>
                    <span className="font-semibold">****{selectedEmployee.bankAccount?.accountNumber?.slice(-4)}</span>
                  </p>
                </div>
              </div>
            </div>

            {/* Salary Breakdown */}
            <div className="grid grid-cols-2 gap-8 mb-8">
              {/* Earnings */}
              <div>
                <h3 className="text-sm font-semibold text-gray-900 bg-gray-200 px-4 py-2 mb-3">EARNINGS</h3>
                <div className="space-y-2">
                  <div className="flex justify-between px-4 py-2">
                    <span className="text-gray-700">Basic Salary</span>
                    <span className="font-semibold">{formatCurrency(payrollData.basicSalary)}</span>
                  </div>
                  {payrollData.allowances?.houseRent > 0 && (
                    <div className="flex justify-between px-4 py-2 bg-gray-50">
                      <span className="text-gray-700">House Rent Allowance</span>
                      <span className="font-semibold">{formatCurrency(payrollData.allowances.houseRent)}</span>
                    </div>
                  )}
                  {payrollData.allowances?.transportation > 0 && (
                    <div className="flex justify-between px-4 py-2 bg-gray-50">
                      <span className="text-gray-700">Transportation Allowance</span>
                      <span className="font-semibold">{formatCurrency(payrollData.allowances.transportation)}</span>
                    </div>
                  )}
                  {payrollData.allowances?.medical > 0 && (
                    <div className="flex justify-between px-4 py-2 bg-gray-50">
                      <span className="text-gray-700">Medical Allowance</span>
                      <span className="font-semibold">{formatCurrency(payrollData.allowances.medical)}</span>
                    </div>
                  )}
                  {payrollData.allowances?.bonus > 0 && (
                    <div className="flex justify-between px-4 py-2 bg-gray-50">
                      <span className="text-gray-700">Bonus</span>
                      <span className="font-semibold">{formatCurrency(payrollData.allowances.bonus)}</span>
                    </div>
                  )}
                  {payrollData.allowances?.overtime > 0 && (
                    <div className="flex justify-between px-4 py-2 bg-gray-50">
                      <span className="text-gray-700">Overtime</span>
                      <span className="font-semibold">{formatCurrency(payrollData.allowances.overtime)}</span>
                    </div>
                  )}
                  {payrollData.allowances?.other > 0 && (
                    <div className="flex justify-between px-4 py-2 bg-gray-50">
                      <span className="text-gray-700">Other Allowances</span>
                      <span className="font-semibold">{formatCurrency(payrollData.allowances.other)}</span>
                    </div>
                  )}
                  <div className="flex justify-between px-4 py-3 bg-gray-200 font-bold border-t-2 border-gray-300">
                    <span>Gross Earnings</span>
                    <span>{formatCurrency(payrollData.grossSalary)}</span>
                  </div>
                </div>
              </div>

              {/* Deductions */}
              <div>
                <h3 className="text-sm font-semibold text-gray-900 bg-gray-200 px-4 py-2 mb-3">DEDUCTIONS</h3>
                <div className="space-y-2">
                  {payrollData.totalDeductions > 0 ? (
                    <>
                      {payrollData.deductions?.tax > 0 && (
                        <div className="flex justify-between px-4 py-2 bg-gray-50">
                          <span className="text-gray-700">Tax</span>
                          <span className="font-semibold">{formatCurrency(payrollData.deductions.tax)}</span>
                        </div>
                      )}
                      {payrollData.deductions?.socialSecurity > 0 && (
                        <div className="flex justify-between px-4 py-2 bg-gray-50">
                          <span className="text-gray-700">Social Security</span>
                          <span className="font-semibold">{formatCurrency(payrollData.deductions.socialSecurity)}</span>
                        </div>
                      )}
                      {payrollData.deductions?.insurance > 0 && (
                        <div className="flex justify-between px-4 py-2 bg-gray-50">
                          <span className="text-gray-700">Insurance</span>
                          <span className="font-semibold">{formatCurrency(payrollData.deductions.insurance)}</span>
                        </div>
                      )}
                      {payrollData.deductions?.providentFund > 0 && (
                        <div className="flex justify-between px-4 py-2 bg-gray-50">
                          <span className="text-gray-700">Provident Fund</span>
                          <span className="font-semibold">{formatCurrency(payrollData.deductions.providentFund)}</span>
                        </div>
                      )}
                      {payrollData.deductions?.loan > 0 && (
                        <div className="flex justify-between px-4 py-2 bg-gray-50">
                          <span className="text-gray-700">Loan Repayment</span>
                          <span className="font-semibold">{formatCurrency(payrollData.deductions.loan)}</span>
                        </div>
                      )}
                      {payrollData.deductions?.other > 0 && (
                        <div className="flex justify-between px-4 py-2 bg-gray-50">
                          <span className="text-gray-700">Other Deductions</span>
                          <span className="font-semibold">{formatCurrency(payrollData.deductions.other)}</span>
                        </div>
                      )}
                      <div className="flex justify-between px-4 py-3 bg-gray-200 font-bold border-t-2 border-gray-300">
                        <span>Total Deductions</span>
                        <span>{formatCurrency(payrollData.totalDeductions)}</span>
                      </div>
                    </>
                  ) : (
                    <div className="flex justify-center items-center px-4 py-8 text-gray-500">
                      No Deductions
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Net Salary */}
            <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-4 rounded-lg mb-8">
              <div className="flex justify-between items-center">
                <span className="text-xl font-bold">NET SALARY</span>
                <span className="text-3xl font-bold">{formatCurrency(payrollData.netSalary)}</span>
              </div>
              <p className="text-blue-100 text-sm mt-2">
                Amount in words: {numberToWords(payrollData.netSalary)} Only
              </p>
            </div>

            {/* Footer */}
            <div className="border-t-2 border-gray-300 pt-6 mt-8">
              <div className="flex justify-between items-end">
                <div>
                  <p className="text-xs text-gray-500 mb-2">
                    Generated on: {formatDate(new Date())}
                  </p>
                  <p className="text-xs text-gray-500">
                    This is a computer-generated payslip and does not require a signature
                  </p>
                </div>
                <div className="text-center">
                  <div className="border-t-2 border-gray-900 w-48 mb-2"></div>
                  <p className="text-sm font-semibold">Authorized Signatory</p>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {/* No Data State */}
      {!showPreview && selectedEmployee && !loading && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="card text-center py-12"
        >
          <CurrencyDollarIcon className="mx-auto h-16 w-16 text-gray-400 mb-4" />
          <h3 className="text-lg font-medium text-white mb-2">No Payroll Data Found</h3>
          <p className="text-gray-400">
            No payroll record found for {selectedEmployee.firstName} {selectedEmployee.lastName} in {getMonthName(selectedMonth)} {selectedYear}
          </p>
        </motion.div>
      )}
    </div>
  );
};

// Helper function to convert number to words (basic implementation)
const numberToWords = (num) => {
  if (num === 0) return 'Zero';
  
  const ones = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'];
  const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
  const teens = ['Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
  
  const numToWords = (n) => {
    if (n < 10) return ones[n];
    if (n < 20) return teens[n - 10];
    if (n < 100) return tens[Math.floor(n / 10)] + (n % 10 ? ' ' + ones[n % 10] : '');
    if (n < 1000) return ones[Math.floor(n / 100)] + ' Hundred' + (n % 100 ? ' ' + numToWords(n % 100) : '');
    if (n < 1000000) return numToWords(Math.floor(n / 1000)) + ' Thousand' + (n % 1000 ? ' ' + numToWords(n % 1000) : '');
    return 'Number too large';
  };
  
  const dollars = Math.floor(num);
  const cents = Math.round((num - dollars) * 100);
  
  let result = numToWords(dollars) + ' Dollars';
  if (cents > 0) {
    result += ' and ' + numToWords(cents) + ' Cents';
  }
  
  return result;
};

export default PayslipGenerator;
