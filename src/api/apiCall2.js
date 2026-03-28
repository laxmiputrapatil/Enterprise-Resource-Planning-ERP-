import { axiosInstance } from './apiInstance';

async function hitApi2(path, programtype, fd) {
  fd.append('programType', programtype);
  fd.append('authToken', localStorage.getItem('authToken') || '');
  fd.append('session', localStorage.getItem('sessionId') || '');
  fd.append('centerBranch', localStorage.getItem('currentBranchId') || '');

  // fd.forEach((v, k) => console.log(k, v));
  try {
    const response = await axiosInstance.post(path, fd);
    console.log(response.data);
    console.log(response.data.success);

    if (response.data) {
      return response.data;
    } else {
      if (
        response.data.data === 'Unauthorized user' &&
        window.location.pathname !== '/auth/login'
      ) {
        window.location.href = '/auth/login';
        return { data: [], success: false, message: 'Unauthorized User' };
      }
    }
  } catch (error) {
    console.log(error);
    return error;
  }
}

export { hitApi2 };
