import { useEffect, useState } from 'react';
import { hitApi } from '../../../../api/apiCall';

const useFetchEmployees = (role, searchQuery) => {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [branch, setBranch] = useState('');

  useEffect(() => {
    const fetchEmployees = async () => {
      // Don't fetch if role or searchQuery is not provided
      if (!role) {
        setEmployees([]);
        return;
      }

      setLoading(true);
      setError(null);

      const fd = new FormData();
      fd.append('role', role);
      fd.append('programType', 'getEmployeeDetails');
      fd.append('authToken', localStorage.getItem('authToken') || '');
      fd.append('searchTerm', searchQuery);
      fd.append('page', 1); // We only need the first page for a single fetch
      fd.append('limit', 500); // Set a reasonable limit to fetch all at once

      try {
        const response = await hitApi('employee/employeeCurl', 'getEmployeeDetails', fd);
        if (response.data && Array.isArray(response.data)) {
          setEmployees(response.data);
          setBranch(response?.data[0]?.branchName);
        } else {
          setEmployees([]);
        }
      } catch (err) {
        console.error('Error fetching employees:', err);
        setError(err);
        setEmployees([]);
      } finally {
        setLoading(false);
      }
    };

    fetchEmployees();
  }, [role, searchQuery]);

  return { employees, loading, error, branch };
};

export default useFetchEmployees;
