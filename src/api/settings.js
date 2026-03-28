import { axiosInstance } from './apiInstance';

async function getSettingsData(path, programType, fd) {
  fd.append('programType', programType);
  fd.append('authToken', localStorage.getItem('authToken') || '');
  fd.append('session', localStorage.getItem('sessionId') || '');
  fd.append('centerBranch', localStorage.getItem('currentBranchId') || '');
  try {
    const response = await axiosInstance.post(path, fd);
    return response.data;
  } catch (error) {
    console.log(error);
    return error;
  }
}

export { getSettingsData };
