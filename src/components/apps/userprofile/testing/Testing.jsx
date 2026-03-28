import React, { useEffect } from 'react';
import { axiosInstance } from '../../../../api/apiInstance';

function Testing() {
  useEffect(() => {
    async function get() {
      const fd = new FormData();
      //   fd.append('authToken', 'NVV4R3dSZEZTYXBJdW1LZzRWRG5TUT09');
      fd.append('date', '2025-07-12');
      fd.append('payVia', '1');
      fd.append('remark', '');
      fd.append('studentId', '1776');
      fd.append('roll', '20250169');
      fd.append('branch', '2');
      //   selectedRows.forEach((ele) => {
      fd.append('allocationId[]', '1616');
      fd.append('feesType[]', '15');
      fd.append('amount[]', '20000');
      fd.append('discount[]', '0');
      //   });

      fd.append('programType', 'collectFees');
      fd.append('authToken', localStorage.getItem('authToken') || '');
      fd.append('session', localStorage.getItem('sessionId') || '');
      fd.append('centerBranch', localStorage.getItem('currentBranchId') || '');

      const res = await axiosInstance.post(
        'https://sarvajna.onezo.in/api/studentAccounting/collect_fees_backup',
        fd,
      );
      //   console.log(JSON.parse(res.data));
      console.log(res.data);
    }
    get();
  }, []);
  return <div>Testing</div>;
}

export default Testing;
