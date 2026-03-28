import { useEffect, useState } from 'react';
import { hitApi } from '../../../../api/apiCall';

function usePermissionForViewingPayslip({ empId }) {
  const [accessViewing, setAccessViewing] = useState({});
  const [loadingPermissionViewing, setLoadingPermissionViewing] = useState(false);
  useEffect(() => {
    async function getAccessDetails() {
      setLoadingPermissionViewing(true);
      const fd = new FormData();
      fd.append('subMenu', 3);
      fd.append('menuId', 19);
      const res = await hitApi('permission/permission', 'getAccessDetails', fd);
      // console.log(res);
      if (res.success) {
        setLoadingPermissionViewing(false);
        setAccessViewing(res.data[0]);
      } else {
        setLoadingPermissionViewing(false);
        setAccessViewing({});
      }
    }
    getAccessDetails();
  }, [empId]);

  return { accessViewing, loadingPermissionViewing };
}

export default usePermissionForViewingPayslip;
