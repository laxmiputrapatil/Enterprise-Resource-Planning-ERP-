import { useEffect, useState } from 'react';
import { hitApi } from '../../../../api/apiCall';

function usePermissionForPayslip({ empId }) {
  const [access, setAccess] = useState({});
  const [loadingPermission, setLoadingPermission] = useState(false);
  useEffect(() => {
    async function getAccessDetails() {
      setLoadingPermission(true);
      const fd = new FormData();
      fd.append('subMenu', 2);
      fd.append('menuId', 19);
      const res = await hitApi('permission/permission', 'getAccessDetails', fd);
      // console.log(res);
      if (res.success) {
        setLoadingPermission(false);
        setAccess(res.data[0]);
      } else {
        setLoadingPermission(false);
        setAccess({});
      }
    }
    getAccessDetails();
  }, [empId]);

  return { access, loadingPermission };
}

export default usePermissionForPayslip;
