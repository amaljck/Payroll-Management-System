import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { XMarkIcon } from '@heroicons/react/24/outline';
import api from '../services/api';
import { getMonthName } from '../utils/helpers';
import toast from 'react-hot-toast';

const GeneratePayrollModal = ({ isOpen, onClose, onSuccess }) => {
  const [employees, setEmployees] = useState([]);
  const [selectedEmployees, setSelectedEmployees] = useState([]);
  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const [year, setYear] = useState(new Date().getFullYear());
  const [loading, setLoading] = useState(false);
  const [loadingEmployees, setLoadingEmployees] = useState(true);

  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 5 }, (_, i) => currentYear - 2 + i);
  const months = Array.from({ length: 12 }, (_, i) => ({ value: i + 1, name: getMonthName(i + 1) }));

  useEffect(() => {
    if (isOpen) {
      fetchActiveEmployees();
    }
  }, [isOpen]);

  const fetchActiveEmployees = async () => {
    try {
      setLoadingEmployees(true);
      const response = await api.get('/employees?status=active&limit=1000');
      setEmployees(response.data.data.employees || []);
    } catch (error) {
      toast.error('Failed to fetch employees');
    } finally {
      setLoadingEmployees(false);
    }
  };

  const handleSelectAll = (e) => {
    if (e.target.checked) {
      setSelectedEmployees(employees.map(emp => emp._id));
    } else {
      setSelectedEmployees([]);
    }
  };

  const handleSelectEmployee = (employeeId) => {
    if (selectedEmployees.includes(employeeId)) {
      setSelectedEmployees(selectedEmployees.filter(id => id !== employeeId));
    } else {
      setSelectedEmployees([...selectedEmployees, employeeId]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (selectedEmployees.length === 0) {
      toast.error('Please select at least one employee');
      return;
    }

    setLoading(true);

    try {
      // Calculate pay period dates
      const startDate = new Date(year, month - 1, 1);
      const endDate = new Date(year, month, 0);
      
      const promises = selectedEmployees.map(employeeId => {
        const employee = employees.find(emp => emp._id === employeeId);
        
        return api.post('/payroll', {
          employee: employeeId,
          payPeriod: {
            startDate: startDate.toISOString().split('T')[0],
            endDate: endDate.toISOString().split('T')[0],
            month,
            year,
          },
          basicSalary: employee?.salary || 0,
          allowances: {
            houseRent: 0,
            transportation: 0,
            medical: 0,
            bonus: 0,
            overtime: 0,
            other: 0
          },
          deductions: {
            tax: 0,
            socialSecurity: 0,
            insurance: 0,
            providentFund: 0,
            loan: 0,
            other: 0
          },
          attendance: {
            workingDays: endDate.getDate(),
            presentDays: endDate.getDate(),
            absentDays: 0,
            leaveDays: 0,
            overtimeHours: 0
          }
        });
      });

      await Promise.all(promises);
      toast.success(`Generated payroll for ${selectedEmployees.length} employee(s)`);
      onSuccess();
      onClose();
      setSelectedEmployees([]);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to generate payroll');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50"
          />
          
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="fixed inset-0 z-50 overflow-y-auto"
          >
            <div className="flex min-h-full items-center justify-center p-4">
              <div className="card w-full max-w-3xl max-h-[90vh] overflow-y-auto">
                <div className="flex items-center justify-between mb-6 sticky top-0 bg-dark-800 pb-4 border-b border-dark-600">
                  <h3 className="text-xl font-bold text-white">Generate Payroll</h3>
                  <button
                    onClick={onClose}
                    className="text-gray-400 hover:text-white transition-colors"
                  >
                    <XMarkIcon className="w-6 h-6" />
                  </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                  {/* Pay Period */}
                  <div>
                    <h4 className="text-lg font-semibold text-white mb-4">Pay Period</h4>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">
                          Month *
                        </label>
                        <select
                          value={month}
                          onChange={(e) => setMonth(Number(e.target.value))}
                          required
                          className="form-input w-full"
                        >
                          {months.map(m => (
                            <option key={m.value} value={m.value}>{m.name}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">
                          Year *
                        </label>
                        <select
                          value={year}
                          onChange={(e) => setYear(Number(e.target.value))}
                          required
                          className="form-input w-full"
                        >
                          {years.map(y => (
                            <option key={y} value={y}>{y}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>

                  {/* Employee Selection */}
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <h4 className="text-lg font-semibold text-white">Select Employees</h4>
                      <label className="flex items-center text-sm text-gray-300 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={selectedEmployees.length === employees.length && employees.length > 0}
                          onChange={handleSelectAll}
                          className="mr-2 rounded"
                        />
                        Select All ({employees.length})
                      </label>
                    </div>

                    <div className="max-h-96 overflow-y-auto space-y-2 border border-dark-600 rounded-lg p-4">
                      {loadingEmployees ? (
                        <div className="text-center py-8 text-gray-400">
                          Loading employees...
                        </div>
                      ) : employees.length === 0 ? (
                        <div className="text-center py-8 text-gray-400">
                          No active employees found
                        </div>
                      ) : (
                        employees.map(employee => (
                          <label
                            key={employee._id}
                            className="flex items-center p-3 bg-dark-700 rounded-lg hover:bg-dark-600 transition-colors cursor-pointer"
                          >
                            <input
                              type="checkbox"
                              checked={selectedEmployees.includes(employee._id)}
                              onChange={() => handleSelectEmployee(employee._id)}
                              className="mr-3 rounded"
                            />
                            <div className="flex-1">
                              <div className="text-sm font-medium text-white">
                                {employee.firstName} {employee.lastName}
                              </div>
                              <div className="text-xs text-gray-400">
                                {employee.employeeId} • {employee.department} • ${employee.salary}
                              </div>
                            </div>
                          </label>
                        ))
                      )}
                    </div>

                    {selectedEmployees.length > 0 && (
                      <p className="mt-2 text-sm text-gray-400">
                        {selectedEmployees.length} employee(s) selected
                      </p>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex justify-end space-x-4 pt-4 border-t border-dark-600">
                    <button
                      type="button"
                      onClick={onClose}
                      className="btn-secondary"
                      disabled={loading}
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="btn-primary"
                      disabled={loading || selectedEmployees.length === 0}
                    >
                      {loading ? 'Generating...' : `Generate Payroll (${selectedEmployees.length})`}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default GeneratePayrollModal;
