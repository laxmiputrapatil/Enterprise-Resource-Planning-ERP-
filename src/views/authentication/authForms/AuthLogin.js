import React, { useEffect, useState } from 'react';
import { Box, Typography, Button, Stack, TextField, Paper, CircularProgress } from '@mui/material';
import { Link, useNavigate } from 'react-router';
import CustomCheckbox from '../../../components/forms/theme-elements/CustomCheckbox';
import CustomTextField from '../../../components/forms/theme-elements/CustomTextField';
import CustomFormLabel from '../../../components/forms/theme-elements/CustomFormLabel';
import { axiosInstance } from './ApiInstance';
import { Send } from '@mui/icons-material';

const AuthLogin = ({ title, subtitle, subtext }) => {
  const [username, setUsername] = useState('');
  const [otp, setOtp] = useState('');
  const [generatedOtp, setGeneratedOtp] = useState(null);
  const [otpSent, setOtpSent] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const navigate = useNavigate();
  const [isDisabled, setIsDisabled] = useState(false);

  const [password, setPassword] = useState('');
  const [passwordRequired, setPasswordRequired] = useState(false);

  useEffect(() => {
    const authToken = localStorage.getItem('authToken');
    if (authToken) {
      navigate('/all-tabs');
    }
    if (!authToken) {
      localStorage.setItem('sessionId', '000');
      localStorage.setItem('currentBranchId', '000');
      localStorage.setItem('currentBranchName', 'Please Select Branch');
    }
  }, []);

  async function getToken() {
    const fd = new FormData();
    fd.append('programType', 'getToken');
    try {
      const response = await axiosInstance.post('token/tokenCurl', fd);
      const token = response.data;

      if (token) {
        localStorage.setItem('token', token.data);
      }
      return token;
    } catch (error) {
      setErrorMessage('Error fetching token.');
      console.error('Error fetching token:', error);
      return null;
    }
  }

  async function getOtp() {
    setIsDisabled(true);

    if (!username.trim()) {
      setErrorMessage('Please enter a username.');
      setIsDisabled(false);
      return;
    }

    const fd = new FormData();
    fd.append('programType', 'verifyAndSendOTP');
    fd.append('username', username);

    try {
      const response = await axiosInstance.post('auth/loginCurl', fd);
      console.log(response.data);

      if (response.data.success) {

        // ✅ CASE 1: PASSWORD REQUIRED
        if (response.data.type === "password_required") {
          setPasswordRequired(true);
          setOtpSent(false);
          setGeneratedOtp(null);
          setErrorMessage('');
          return;
        }

        // ✅ CASE 2: OTP FLOW
        setGeneratedOtp(response.data.data?.otp);
        setOtpSent(true);
        setPasswordRequired(false);
        setErrorMessage('');

      } else {
        setErrorMessage(response.data.message || 'Failed to send OTP.');
      }

    } catch (error) {
      setErrorMessage('Something went wrong. Please try again.');
      console.error('Error sending OTP:', error);
    } finally {
      setIsDisabled(false);
    }
  }

  async function verifyOtp() {
    setIsDisabled(true);
    if (!otp.trim()) {
      setErrorMessage('Please enter the OTP.');
      return;
    }

    const fd = new FormData();
    fd.append('programType', 'verifyOtp');
    fd.append('username', username);
    fd.append('otp', otp);
    fd.append('playerId', '');

    try {
      const response = await axiosInstance.post('auth/loginCurl', fd);
      console.log(response);

      if (response.data.success) {
        const authToken = response.data.data.authToken;
        const LoggerName = response.data.data.name;
        const username = response.data.data.username;
           const staffId = response.data.staff_id;
        
        localStorage.setItem('authToken', authToken);
        localStorage.setItem('username', username);
        localStorage.setItem('loggerName', LoggerName);
            localStorage.setItem('staffId', staffId);

        setErrorMessage('');
        await getToken();
        navigate('/attendance-dashboard');
      } else {
        setErrorMessage('Invalid OTP, please try again.');
      }
    } catch (error) {
      setErrorMessage('Error verifying OTP.');
      console.error('Error verifying OTP:', error);
    } finally {
      setIsDisabled(false);
    }
  }

  async function loginWithPassword() {
    setIsDisabled(true);

    if (!password.trim()) {
      setErrorMessage('Please enter password.');
      setIsDisabled(false);
      return;
    }

    const fd = new FormData();
    fd.append('programType', 'loginWithPassword');
    fd.append('username', username);
    fd.append('password', password);

    console.log('Logging in with password for user:', username);
    console.log('FormData contents:');
    for (let pair of fd.entries()) {
      console.log(pair[0] + ': ' + pair[1]);
    }

    try {
      const response = await axiosInstance.post('auth/loginCurl', fd);
      console.log(response);

      if (response.data.success) {
        const authToken = response.data.authToken;
        const LoggerName = response.data.name;
        const usernameData = response.data.username;
        const staffId = response.data.staff_id;


        localStorage.setItem('authToken', authToken);
        localStorage.setItem('username', usernameData);
        localStorage.setItem('loggerName', LoggerName);
        localStorage.setItem('staffId', staffId);

        setErrorMessage('');
        await getToken();
        navigate('/attendance-dashboard');
      } else {
        setErrorMessage(response.data.message || 'Invalid password.');
      }

    } catch (error) {
      setErrorMessage('Error logging in.');
      console.error('Error logging in:', error);
    } finally {
      setIsDisabled(false);
    }
  }

  return (
    <Box>
      {title && (
        <Typography fontWeight="700" textAlign={'center'} variant="h3" mb={1}>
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
            onChange={(e) => setUsername(e.target.value)}
          />
        </Box>

        {passwordRequired && (
          <Box mt={2}>
            <CustomFormLabel htmlFor="password">Password</CustomFormLabel>
            <TextField
              id="password"
              type="password"
              fullWidth
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </Box>
        )}

        {generatedOtp && (
          <Typography color="primary" mt={1}>
            OTP: {generatedOtp}
          </Typography>
        )}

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
          </Box>
        )}

        {errorMessage && (
          <Typography color="error" mt={2}>
            {errorMessage}
          </Typography>
        )}
      </Stack>

      <Box mt={2}>
        <Button
          disabled={isDisabled}
          color="primary"
          variant="contained"
          size="large"
          fullWidth
          onClick={
            passwordRequired
              ? loginWithPassword
              : otpSent
                ? verifyOtp
                : getOtp
          }
          endIcon={!isDisabled ? <Send /> : <CircularProgress size={18} />}
        >
          {!isDisabled
            ? passwordRequired
              ? 'Login'
              : otpSent
                ? 'Verify OTP'
                : 'Get OTP'
            : 'Processing...'}
        </Button>
      </Box>

      {subtitle}
    </Box>
  );
};

export default AuthLogin;
