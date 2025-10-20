import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  PlusIcon,
  MagnifyingGlassIcon,
  DocumentArrowDownIcon,
  CheckCircleIcon,
  ClockIcon,
  BanknotesIcon,
  EyeIcon,
  CurrencyDollarIcon,
} from '@heroicons/react/24/outline';
import api from '../services/api';
import { formatDate, formatCurrency, getStatusBadgeClass, getMonthName } from '../utils/helpers';
import LoadingSpinner from '../components/LoadingSpinner';
import GeneratePayrollModal from '../components/GeneratePayrollModal';
import toast from 'react-hot-toast';

const Payroll = () => {
  const [payrolls, setPayrolls] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterMonth, setFilterMonth] = useState('');
  const [filterYear, setFilterYear] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [pagination, setPagination] = useState({});

  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 5 }, (_, i) => currentYear - 2 + i);
  const months = Array.from({ length: 12 }, (_, i) => ({ value: i + 1, name: getMonthName(i + 1) }));

  useEffect(() => {
    fetchPayrolls();
  }, [searchTerm, filterStatus, filterMonth, filterYear]);

  const fetchPayrolls = async (page = 1) => {
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: '10',
      });
      
      if (filterStatus) params.append('status', filterStatus);
      if (filterMonth) params.append('month', filterMonth);
      if (filterYear) params.append('year', filterYear);

      const response = await api.get(`/payroll?${params}`);
      setPayrolls(response.data.data.payrolls);
      setPagination(response.data.data.pagination);
    } catch (error) {
      toast.error('Failed to fetch payrolls');
    } finally {
      setLoading(false);
    }
  };

  const handleApprovePayroll = async (payrollId) => {
    try {
      await api.put(`/payroll/${payrollId}/approve`);
      toast.success('Payroll approved successfully');
      fetchPayrolls();
    } catch (error) {
      toast.error('Failed to approve payroll');
    }
  };

  const handleMarkAsPaid = async (payrollId) => {
    try {
      await api.put(`/payroll/${payrollId}/pay`);
      toast.success('Payroll marked as paid');
      fetchPayrolls();
    } catch (error) {
      toast.error('Failed to mark payroll as paid');
    }
  };

  const handleDownloadPayslip = async (payrollId, employeeName, period) => {
    try {
      const response = await api.get(`/payroll/${payrollId}/payslip`, {
        responseType: 'blob',
      });
      
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `payslip-${employeeName}-${period}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      
      toast.success('Payslip downloaded successfully');
    } catch (error) {
      toast.error('Failed to download payslip');
    }
  };

  const getActionButtons = (payroll) => {
    const buttons = [];

    if (payroll.status === 'pending') {
      buttons.push(
        <button
          key="approve"
          onClick={() => handleApprovePayroll(payroll._id)}
          className="text-blue-400 hover:text-blue-300 transition-colors"
          title="Approve"
        >
          <CheckCircleIcon className="w-4 h-4" />
        </button>
      );
    }

    if (payroll.status === 'approved') {
      buttons.push(
        <button
          key="pay"
          onClick={() => handleMarkAsPaid(payroll._id)}
          className="text-green-400 hover:text-green-300 transition-colors"
          title="Mark as Paid"
        >
          <BanknotesIcon className="w-4 h-4" />
        </button>
      );
    }

    if (payroll.status === 'approved' || payroll.status === 'paid') {
      buttons.push(
        <button
          key="download"
          onClick={() => handleDownloadPayslip(
            payroll._id,
            `${payroll.employee.firstName}-${payroll.employee.lastName}`,
            `${payroll.payPeriod.month}-${payroll.payPeriod.year}`
          )}
          className="text-purple-400 hover:text-purple-300 transition-colors"
          title="Download Payslip"
        >
          <DocumentArrowDownIcon className="w-4 h-4" />
        </button>
      );
    }

    buttons.push(
      <button
        key="view"
        className="text-gray-400 hover:text-gray-300 transition-colors"
        title="View Details"
      >
        <EyeIcon className="w-4 h-4" />
      </button>
    );

    return buttons;
  };

  if (loading) {
    return <LoadingSpinner text="Loading payrolls..." />;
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
          <h1 className="text-2xl font-bold text-white">Payroll Management</h1>
          <p className="text-gray-400 mt-1">Manage employee payrolls and generate payslips</p>
        </div>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setShowCreateModal(true)}
          className="mt-4 sm:mt-0 btn-primary flex items-center"
        >
          <PlusIcon className="w-5 h-5 mr-2" />
          Generate Payroll
        </motion.button>
      </motion.div>

      {/* Quick Stats */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="grid grid-cols-1 md:grid-cols-4 gap-6"
      >
        {[
          { label: 'Pending', count: payrolls.filter(p => p.status === 'pending').length, color: 'yellow' },
          { label: 'Approved', count: payrolls.filter(p => p.status === 'approved').length, color: 'blue' },
          { label: 'Paid', count: payrolls.filter(p => p.status === 'paid').length, color: 'green' },
          { label: 'Total Amount', count: formatCurrency(payrolls.reduce((sum, p) => sum + p.netSalary, 0)), color: 'purple' },
        ].map((stat, index) => (
          <div key={stat.label} className="card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm">{stat.label}</p>
                <p className="text-xl font-bold text-white mt-1">{stat.count}</p>
              </div>
              <div className={`w-8 h-8 rounded-lg bg-${stat.color}-500/20 flex items-center justify-center`}>
                <ClockIcon className={`w-4 h-4 text-${stat.color}-400`} />
              </div>
            </div>
          </div>
        ))}
      </motion.div>

      {/* Filters */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="card"
      >
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {/* Status Filter */}
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="form-input"
          >
            <option value="">All Status</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="paid">Paid</option>
            <option value="cancelled">Cancelled</option>
          </select>

          {/* Month Filter */}
          <select
            value={filterMonth}
            onChange={(e) => setFilterMonth(e.target.value)}
            className="form-input"
          >
            <option value="">All Months</option>
            {months.map(month => (
              <option key={month.value} value={month.value}>{month.name}</option>
            ))}
          </select>

          {/* Year Filter */}
          <select
            value={filterYear}
            onChange={(e) => setFilterYear(e.target.value)}
            className="form-input"
          >
            <option value="">All Years</option>
            {years.map(year => (
              <option key={year} value={year}>{year}</option>
            ))}
          </select>

          {/* Search */}
          <div className="relative">
            <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search payrolls..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="form-input pl-10 w-full"
            />
          </div>
        </div>
      </motion.div>

      {/* Payroll List */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="table-container"
      >
        <table className="min-w-full">
          <thead className="table-header">
            <tr>
              <th className="px-6 py-3 text-left">Employee</th>
              <th className="px-6 py-3 text-left">Period</th>
              <th className="px-6 py-3 text-left">Gross Salary</th>
              <th className="px-6 py-3 text-left">Deductions</th>
              <th className="px-6 py-3 text-left">Net Salary</th>
              <th className="px-6 py-3 text-left">Status</th>
              <th className="px-6 py-3 text-left">Generated</th>
              <th className="px-6 py-3 text-left">Actions</th>
            </tr>
          </thead>
          <tbody>
            <AnimatePresence>
              {payrolls.map((payroll, index) => (
                <motion.tr
                  key={payroll._id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ delay: index * 0.05 }}
                  className="table-row"
                >
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="w-8 h-8 bg-gradient-to-r from-primary-500 to-accent-500 rounded-full flex items-center justify-center text-white text-sm font-medium">
                        {payroll.employee.firstName[0]}{payroll.employee.lastName[0]}
                      </div>
                      <div className="ml-3">
                        <div className="text-sm font-medium text-white">
                          {payroll.employee.firstName} {payroll.employee.lastName}
                        </div>
                        <div className="text-sm text-gray-400">{payroll.employee.employeeId}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">
                    {getMonthName(payroll.payPeriod.month)} {payroll.payPeriod.year}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-white">
                    {formatCurrency(payroll.grossSalary)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-red-400">
                    {formatCurrency(payroll.totalDeductions || 0)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-green-400">
                    {formatCurrency(payroll.netSalary)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={getStatusBadgeClass(payroll.status)}>
                      {payroll.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">
                    {formatDate(payroll.createdAt)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex space-x-2">
                      {getActionButtons(payroll)}
                    </div>
                  </td>
                </motion.tr>
              ))}
            </AnimatePresence>
          </tbody>
        </table>

        {/* Empty State */}
        {payrolls.length === 0 && (
          <div className="text-center py-12">
            <CurrencyDollarIcon className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-white">No payrolls found</h3>
            <p className="mt-1 text-sm text-gray-400">
              Get started by generating your first payroll.
            </p>
            <div className="mt-6">
              <button
                onClick={() => setShowCreateModal(true)}
                className="btn-primary"
              >
                <PlusIcon className="w-5 h-5 mr-2" />
                Generate Payroll
              </button>
            </div>
          </div>
        )}
      </motion.div>

      {/* Pagination */}
      {pagination.totalPages > 1 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="flex items-center justify-between"
        >
          <div className="text-sm text-gray-400">
            Showing {((pagination.currentPage - 1) * 10) + 1} to {Math.min(pagination.currentPage * 10, pagination.totalPayrolls)} of {pagination.totalPayrolls} payrolls
          </div>
          <div className="flex space-x-2">
            <button
              onClick={() => fetchPayrolls(pagination.currentPage - 1)}
              disabled={!pagination.hasPrev}
              className="btn-secondary disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Previous
            </button>
            <button
              onClick={() => fetchPayrolls(pagination.currentPage + 1)}
              disabled={!pagination.hasNext}
              className="btn-secondary disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Next
            </button>
          </div>
        </motion.div>
      )}

      {/* Generate Payroll Modal */}
      <GeneratePayrollModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onSuccess={fetchPayrolls}
      />
    </div>
  );
};

export default Payroll;
