import { axiosInstance } from './apiInstance';

async function getBranchData(fd) {
  fd.append('session', localStorage.getItem('sessionId') || '');
  fd.append('centerBranch', localStorage.getItem('currentBranchId') || '');
  fd.append('authToken', localStorage.getItem('authToken') || '');
  try {
    const response = await axiosInstance.post('branch/branchCurl', fd);
    return response.data;
  } catch (error) {
    console.log(error);
    return error;
  }
}
async function createBranchData(fd) {
  fd.append('session', localStorage.getItem('sessionId') || '');
  fd.append('centerBranch', localStorage.getItem('currentBranchId') || '');
  try {
    const response = await axiosInstance.post('branch/branchCurl', fd);
    return response.data;
  } catch (error) {
    console.log(error);
    return error;
  }
}
async function deleteBranchData(fd) {
  fd.append('session', localStorage.getItem('sessionId') || '');
  fd.append('centerBranch', localStorage.getItem('currentBranchId') || '');
  try {
    const response = await axiosInstance.post('branch/branchCurl', fd);
    return response.data;
  } catch (error) {
    console.log(error);
    return error;
  }
}
async function getDetailsForUpDate(fd) {
  fd.append('session', localStorage.getItem('sessionId') || '');
  fd.append('centerBranch', localStorage.getItem('currentBranchId') || '');
  try {
    const response = await axiosInstance.post('branch/branchCurl', fd);
    // console.log("getDetailsForUpDate response:", response.data);  
    return response.data;
  } catch (error) {
    console.log(error);
    return error;
  }
}
async function editBranchData(fd) {
  fd.append('session', localStorage.getItem('sessionId') || '');
  fd.append('centerBranch', localStorage.getItem('currentBranchId') || '');
  try {
    const response = await axiosInstance.post('branch/branchCurl', fd);
    return response.data;
  } catch (error) {
    console.log(error);
    return error;
  }
}

export { getBranchData, createBranchData, deleteBranchData, editBranchData, getDetailsForUpDate };
