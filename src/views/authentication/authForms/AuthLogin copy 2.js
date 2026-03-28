import React, { useEffect, useState } from 'react';
import {
  Box,
  Typography,
  FormGroup,
  FormControlLabel,
  Button,
  Stack,
  TextField,
} from '@mui/material';
import { Link, useNavigate } from 'react-router';
import CustomCheckbox from '../../../components/forms/theme-elements/CustomCheckbox';
import CustomTextField from '../../../components/forms/theme-elements/CustomTextField';
import CustomFormLabel from '../../../components/forms/theme-elements/CustomFormLabel';
import { axiosInstance } from './ApiInstance';

const AuthLogin = ({ title, subtitle, subtext }) => {
  const [username, setUsername] = useState('');
  const [otp, setOtp] = useState('');
  const [generatedOtp, setGeneratedOtp] = useState(null);
  const [otpSent, setOtpSent] = useState(false); // Track if OTP is sent
  const navigate = useNavigate(); // Initialize navigate

  localStorage.setItem('sessionId', '000');
  localStorage.setItem('currentBranchId', '000');
  localStorage.setItem('currentBranchName', 'Please Select Branch');

  async function getToken() {
    const fd = new FormData();
    fd.append('programType', 'getToken');
    try {
      const response = await axiosInstance.post('token/tokenCurl', fd);
      // console.log("Token Response:", response.data);
      const token = response.data;

      if (token) {
        localStorage.setItem('token', token.data); // Store token in localStorage
        // console.log("Token saved:", token.data);
      }

      return token;
    } catch (error) {
      console.error('Error fetching token:', error);
      return null;
    }
  }
  async function getOtp() {
    if (!username) {
      console.warn('Username is required to get OTP');
      return;
    }

    const fd = new FormData();
    fd.append('programType', 'verifyAndSendOTP');
    fd.append('username', username); // Send username with request
    try {
      const response = await axiosInstance.post('auth/loginCurl', fd);
      // console.log("OTP sent:", response);
      if (response.data.success) {
        setGeneratedOtp(response.data.data.otpSent); // Store the received OTP
        setOtpSent(true); // Change button text to "Verify OTP"
      }
    } catch (error) {
      console.error('Error sending OTP:', error);
    }
  }
  async function verifyOtp() {
    if (!otp) {
      console.warn('Please enter the OTP to verify');
      return;
    }

    const fd = new FormData();
    fd.append('programType', 'verifyOtp');
    fd.append('username', username);
    fd.append('otp', otp);

    try {
      const response = await axiosInstance.post('auth/loginCurl', fd);
      // console.log("OTP Verification Response:", response.data);

      if (response.data.success) {
        // Store authToken in localStorage
        const authToken = response.data.data.authToken;
        localStorage.setItem('authToken', authToken);
        // console.log("Auth Token stored:", authToken);
        getToken();
        navigate('/all-tabs');
      } else {
        alert('Invalid OTP, please try again.');
      }
    } catch (error) {
      console.error('Error verifying OTP:', error);
    }
  }

  // Fetch token on component mount
  useEffect(() => {
    // getToken();
    getOtp();
    verifyOtp();
  }, []);

  return (
    <>
      {title && (
        <Typography fontWeight="700" variant="h3" mb={1}>
          {title}
        </Typography>
      )}

      {subtext}

      <Stack>
        <Box sx={{ minWidth: '300px' }}>
          <CustomFormLabel htmlFor="username">Username</CustomFormLabel>
          <TextField
            id="username"
            name="username"
            variant="outlined"
            autoFocus
            fullWidth
            value={username}
            onChange={(e) => setUsername(e.target.value)} // Update state
          />
          {/* <CustomTextField
            id="username"
            name="username"
            variant="outlined"
            fullWidth
            value={username}
            onChange={(e) => setUsername(e.target.value)} // Update state
          /> */}
        </Box>

        {/* Show OTP if received */}
        {generatedOtp && (
          <Typography color="primary" mt={1}>
            OTP: {generatedOtp}
          </Typography>
        )}

        {/* OTP Input (Only show if OTP is sent) */}
        {otpSent && (
          <Box mt={2}>
            <CustomFormLabel htmlFor="otp">Enter OTP</CustomFormLabel>
            <TextField
              id="otp"
              name="otp"
              variant="outlined"
              autoFocus
              fullWidth
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
            />
            {/* <CustomTextField
              id="otp"
              name="otp"
              variant="outlined"
              fullWidth
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
            /> */}
          </Box>
        )}

        {/* <Stack justifyContent="space-between" direction="row" alignItems="center" my={2}>
          <FormGroup>
            <FormControlLabel
              control={<CustomCheckbox defaultChecked />}
              label="Remember this Device"
            />
          </FormGroup>
          <Typography
            component={Link}
            to="/auth/forgot-password"
            fontWeight="500"
            sx={{
              textDecoration: 'none',
              color: 'primary.main',
            }}
          >
            Forgot Password?
          </Typography>
        </Stack> */}
      </Stack>

      {/* Button changes dynamically */}
      <Box mt={2}>
        <Button
          color="primary"
          variant="contained"
          size="large"
          fullWidth
          onClick={otpSent ? verifyOtp : getOtp} // Change action dynamically
        >
          {otpSent ? 'Verify OTP' : 'Get OTP'}
        </Button>
      </Box>

      {subtitle}
    </>
  );
};

export default AuthLogin;
