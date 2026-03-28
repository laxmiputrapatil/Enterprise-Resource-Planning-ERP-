import { axiosInstance } from './apiInstance';

async function getToken() {
  const fd = new FormData();
  fd.append('session', localStorage.getItem('sessionId') || '');
  fd.append('centerBranch', localStorage.getItem('currentBranchId') || '');
  fd.append('programType', 'getToken');
  try {
    const response = await axiosInstance.post('token/tokenCurl', fd);
    return response.data;
  } catch (error) {
    console.log(error);
    return error;
  }
}
async function getOTPValue(getOtpForm) {
  getOtpForm.append('session', localStorage.getItem('sessionId') || '');
  getOtpForm.append('centerBranch', localStorage.getItem('currentBranchId') || '');
  try {
    const response = await axiosInstance.post('auth/loginCurl', getOtpForm);
    return response.data;
  } catch (error) {
    console.log(error);
    return error;
  }
}
async function loginUser(user) {
  user.append('session', localStorage.getItem('sessionId') || '');
  user.append('centerBranch', localStorage.getItem('currentBranchId') || '');
  try {
    const response = await axiosInstance.post('auth/loginCurl', user);
    return response.data;
  } catch (error) {
    console.log(error);
    return error;
  }
}

export { loginUser, getToken, getOTPValue };
