import { useEffect, useState } from 'react';
import { getSettingsData } from '../../../../../../api/settings';

const useFetchRoles = () => {
  const [roleData, setRoleData] = useState([]);
  const [loadingRoles, setLoadingRoles] = useState(true);
  const [errorRoles, setErrorRoles] = useState(null);

  useEffect(() => {
    const fetchRoleData = async () => {
      try {
        setLoadingRoles(true);
        const formData = new FormData();
        const result = await getSettingsData('settings/roleCurl', 'getRolesDetails', formData);

        if (result.success) {
          setRoleData(result.data);
          setErrorRoles(null);
        } else {
          setRoleData([]);
          setErrorRoles(new Error('Failed to fetch role data.'));
        }
      } catch (err) {
        setRoleData([]);
        setErrorRoles(err);
      } finally {
        setLoadingRoles(false);
      }
    };

    fetchRoleData();
  }, []);

  return { roleData, loadingRoles, errorRoles };
};

export default useFetchRoles;
