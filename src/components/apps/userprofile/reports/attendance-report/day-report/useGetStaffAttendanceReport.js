import { useState } from 'react';
import { hitApi } from '../../../../../../api/apiCall';

function useGetStaffAttendanceReport() {
  const [staffAttErr, setStaffAttErr] = useState();
  const [loadingStaffAtt, setLoadingStaffAtt] = useState(false);
  const [staffAtt, setStaffAtt] = useState([]);
  const [dateKeys, setDateKeys] = useState([]);
  const [monthLabel, setMonthLabel] = useState('');

  async function getStaffAttendanceReport(month, empId, roleId) {
    if (!month) {
      setStaffAtt([]);
      setDateKeys([]);
      setMonthLabel('');
      return;
    }

    setStaffAttErr(null);
    setLoadingStaffAtt(true);

    const fd = new FormData();
    fd.append('month', month?.split('-').reverse().join('-'));
    fd.append('roleId', roleId);

    if (Array.isArray(empId) && empId.length > 0) {
      empId.forEach((emp) => fd.append('staffId[]', emp));
    } else if (empId) {
      fd.append('staffId[]', empId);
    }

    fd.append('authToken', localStorage.getItem('authToken') || '');

    try {
      const response = await hitApi('reports/attedance', 'staffAttendanceOfMonth', fd);

      if (response.data && Array.isArray(response.data)) {
        setStaffAtt(response.data);

        // Compute date keys from first record
        const keys = response.data.length > 0 ? Object.keys(response.data[0].attendance) : [];
        setDateKeys(keys);

        // Compute month label
        const label =
          keys.length > 0
            ? new Date(keys[0]).toLocaleString('default', { month: 'long', year: 'numeric' })
            : '';
        setMonthLabel(label);
      } else {
        setStaffAtt([]);
        setDateKeys([]);
        setMonthLabel('');
      }
    } catch (err) {
      console.error('Error fetching employees:', err);
      setStaffAttErr(err);
      setStaffAtt([]);
      setDateKeys([]);
      setMonthLabel('');
    } finally {
      setLoadingStaffAtt(false);
    }
  }

  return { staffAttErr, loadingStaffAtt, staffAtt, dateKeys, monthLabel, getStaffAttendanceReport };
}

export default useGetStaffAttendanceReport;
