import { axiosInstance } from './apiInstance';

async function getComplaintDetailsData(fd) {
  fd.append('programType', 'getComplaintDetails');
  fd.append('authToken', localStorage.getItem('authToken') || '');
  fd.append('session', localStorage.getItem('sessionId') || '');
  fd.append('centerBranch', localStorage.getItem('currentBranchId') || '');
  try {
    const response = await axiosInstance.post('reception/complaintCurl', fd);
    return response.data;
  } catch (error) {
    console.log(error);
    return error;
  }
}

async function getDetailsForUpdateData(fd) {
  fd.append('programType', 'getDetailsForUpdate');
  fd.append('authToken', localStorage.getItem('authToken') || '');
  fd.append('session', localStorage.getItem('sessionId') || '');
  fd.append('centerBranch', localStorage.getItem('currentBranchId') || '');
  try {
    const response = await axiosInstance.post('reception/complaintCurl', fd);
    return response.data;
  } catch (error) {
    console.log(error);
    return error;
  }
}
async function getReceptionData(path, programType, fd) {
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

export { getComplaintDetailsData, getDetailsForUpdateData, getReceptionData };
