import { axiosInstance } from './apiInstance';

async function fetchSubMenu(path, programtype, fd) {
  fd.append('programType', programtype);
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

export { fetchSubMenu };
