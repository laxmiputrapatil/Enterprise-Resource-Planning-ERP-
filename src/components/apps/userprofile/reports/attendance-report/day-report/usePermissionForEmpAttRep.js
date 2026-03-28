import { useEffect, useState } from 'react';
import { hitApi } from '../../../../../../api/apiCall';

const mId = 16;
const sId = 5;

function usePermissionForEmpAttRep() {
  const [access, setAccess] = useState({});
  const [loadingPermission, setLoadingPermission] = useState(false);
  useEffect(() => {
    async function getAccessDetails() {
      setLoadingPermission(true);
      const fd = new FormData();
      fd.append('subMenu', sId);
      fd.append('menuId', mId);
      const res = await hitApi('permission/permission', 'getAccessDetails', fd);
      console.log(res);
      if (res.success) {
        setLoadingPermission(false);
        setAccess(res.data[0]);
      } else {
        setLoadingPermission(false);
        setAccess({});
      }
    }
    getAccessDetails();
  }, []);

  return { access, loadingPermission };
}

export default usePermissionForEmpAttRep;
