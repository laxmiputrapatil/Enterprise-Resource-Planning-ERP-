import { useState } from 'react';
import { hitApi } from '../../../../api/apiCall';
import toast from 'react-hot-toast';

function useGeneratePayslip() {
  const [payslipErr, setPayslipErr] = useState();
  const [loadingPayslip, setLoadingPayslip] = useState(false);
  const [payslip, setPayslip] = useState(null);

  async function generatePayslip(month, empId) {
    if (!month || !empId) {
      setPayslip([]);
      return;
    }

    setPayslipErr(null);
    setLoadingPayslip(true);

    const fd = new FormData();
    // fd.append('programType', 'generatePayRoll');
    fd.append('month', month?.split('-').reverse().join('-'));
    if (Array.isArray(empId) && empId.length > 0) {
      empId.forEach((emp) => fd.append('staffId[]', emp));
    } else if (empId) {
      fd.append('staffId[]', empId);
    }
    fd.append('authToken', localStorage.getItem('authToken') || '');
    fd.forEach((v, k) => console.log(k, v));
    try {
      const response = await hitApi('payRoll/payRollDetails', 'generatePayRoll', fd);
      console.log(response);

      if (response.success) {
        toast.success(response.message);
        setPayslip(response.data);
      } else {
        toast.error(response.message);
        setPayslip([]);
      }
    } catch (err) {
      console.error('Error fetching employees:', err);
      setPayslipErr(err);
      setPayslip([]);
    } finally {
      setLoadingPayslip(false);
    }
  }
  return { payslipErr, loadingPayslip, payslip, generatePayslip };
}

export default useGeneratePayslip;
