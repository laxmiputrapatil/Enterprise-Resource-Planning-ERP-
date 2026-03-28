import { axiosInstance } from './apiInstance';

async function getAdmissionData(path, programType, fd) {
  fd.append('programType', programType);
  fd.append('authToken', localStorage.getItem('authToken') || '');
  fd.append('centerBranch', localStorage.getItem('currentBranchId') || '');
  fd.append('session', localStorage.getItem('sessionId') || '');

  try {
    const response = await axiosInstance.post(path, fd);
    return response.data;
  } catch (error) {
    console.log(error);
    return error;
  }
}

export { getAdmissionData };
