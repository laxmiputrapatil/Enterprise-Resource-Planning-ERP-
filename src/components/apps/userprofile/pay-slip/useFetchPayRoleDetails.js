import { useEffect, useState } from 'react';
import { getSettingsData } from '../../../../api/settings';

const useFetchPayRoleDetails = () => {
  const [payRoleData, setPayRoleData] = useState([]);
  const [loadingPayRoles, setLoadingPayRoles] = useState(true);
  const [errorPayRoles, setErrorPayRoles] = useState(null);

  const fetchPayRoleData = async (month, empId) => {
    try {
      setLoadingPayRoles(true);
      const fd = new FormData();

      fd.append('month', month?.split('-')?.reverse().join('-'));
      if (Array.isArray(empId) && empId.length > 0) {
        empId.forEach((emp) => fd.append('staff_id[]', emp));
      } else if (empId) {
        fd.append('staff_id[]', empId);
      }
      fd.append('limit', 1000);
      // fd.forEach((v, k) => console.log(k, v));
      const result = await getSettingsData(
        'payRoll/payRollDetails',
        'getGeneratedPayrollDetails',
        fd,
      );
      // console.log(result);

      if (result.success) {
        setPayRoleData(result.data);
        setErrorPayRoles(null);
      } else {
        setPayRoleData([]);
        setErrorPayRoles(new Error('Failed to fetch role data.'));
      }
    } catch (err) {
      setPayRoleData([]);
      setErrorPayRoles(err);
    } finally {
      setLoadingPayRoles(false);
    }
  };

  // useEffect(() => {
  //   fetchPayRoleData(month, empId);
  // }, [month, empId]);

  return { payRoleData, loadingPayRoles, errorPayRoles, fetchPayRoleData };
};

export default useFetchPayRoleDetails;
