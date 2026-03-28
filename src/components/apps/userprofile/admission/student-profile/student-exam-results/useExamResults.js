import { useEffect, useState } from 'react';
import { hitApi } from '../../../../../../api/apiCall';
import { useParams } from 'react-router';

const mId = 6;
const sId = 1;

export const useExamResults = () => {
  const { sid, eid } = useParams();
  const [state, setState] = useState({
    permissions: null,
    basicData: {},
    examData: [],
    permissionsLoading: true,
    dataLoading: false,
    error: null,
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch permissions
        const permFd = new FormData();
        permFd.append('subMenu', sId);
        permFd.append('menuId', mId);
        const permRes = await hitApi('permission/permission', 'getAccessDetails', permFd);
        setState((s) => ({
          ...s,
          permissions: permRes.success ? permRes.data[0] : {},
          permissionsLoading: false,
        }));
        console.log(permRes);

        if (permRes.success && permRes.data[0]?.is_view === '1' && sid && eid) {
          setState((s) => ({ ...s, dataLoading: true }));

          // Fetch basic details
          const basicFd = new FormData();
          basicFd.append('studentId', sid);
          basicFd.append('enrollId', eid);
          const basicRes = await hitApi(
            'admission/createAddmissionMain',
            'getStudentDetailsAllInfo',
            basicFd,
          );
          //   console.log(basicRes);

          if (basicRes.success && basicRes.data[0]) {
            const studentData = basicRes.data[0];

            // Fetch exam details
            const examFd = new FormData();
            examFd.append('section', studentData.section_id);
            examFd.append('class', studentData.class_id);
            examFd.append('centerBranch', studentData.branch_id);
            examFd.append('studentId', sid);
            const examRes = await hitApi('exam/examCurl', 'getStudentExamDetails', examFd);

            setState((s) => ({
              ...s,
              basicData: studentData,
              examData: examRes.success ? examRes.data : [],
              dataLoading: false,
            }));
          } else {
            setState((s) => ({ ...s, dataLoading: false }));
          }
        } else {
          setState((s) => ({ ...s, dataLoading: false }));
        }
      } catch (err) {
        console.error(err);
        setState((s) => ({ ...s, error: err, permissionsLoading: false, dataLoading: false }));
      }
    };

    fetchData();
  }, [sid, eid]);

  return state;
};
