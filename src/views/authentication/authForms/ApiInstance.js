import axios from 'axios';

// const url = 'https://edu.onezo.in/erp/';
// const url = 'https://sarvajna.onezo.in/api/';

// Live
const url = 'https://edu.onezo.in/erp/';
// 
// const url = 'https://devpanel.online/erp-onezo/';
// const url = 'https://devpanel.online/erp_sar/';




// Development
// const url = 'http://192.168.1.103/projects/sarvajna/erp-sarvajna/';

export const axiosInstance = axios.create({
  baseURL: url,
});

axiosInstance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  },
);
