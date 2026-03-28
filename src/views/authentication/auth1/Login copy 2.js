import React from 'react';
import { Link } from 'react-router';
import Grid from '@mui/material/Grid2';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import PageContainer from 'src/components/container/PageContainer';
import img1 from 'src/assets/images/backgrounds/login-bg.svg';
import Logo from 'src/layouts/full/shared/logo/Logo';
import AuthLogin from '../authForms/AuthLogin';
import { Paper } from '@mui/material';
import logIn from './logIn.jpg';

const Login = () => (
  <PageContainer title="Login" description="this is Login page">
    <Paper>
      <Box
        sx={{
          position: 'relative',
          backgroundImage: `url(${logIn})`,
          backgroundSize: 'cover', // optional
          backgroundRepeat: 'no-repeat',
          backgroundPosition: 'center',
          '&:before': {
            content: '""',
            background: 'radial-gradient(#d2f1df, #d3d7fa, #bad8f4)',
            backgroundSize: '400% 400%',
            animation: 'gradient 15s ease infinite',
            position: 'absolute',
            height: '100%',
            width: '100%',
            opacity: '0.3',
          },
        }}
      >
        <Grid
          container
          spacing={0}
          alignItems={'center'}
          justifyContent={'center'}
          direction={'column'}
          sx={{ overflowX: 'hidden', height: '100vh' }}
        >
          <Box
            component="img"
            src="/Logo.png"
            alt="bg"
            sx={{
              width: {
                xs: '40%', // width on extra-small screens (This is for Mobile)
                sm: '250px', // small
                md: '80px', // medium
                lg: '10%', // large
                xl: '10%', // extra-large
              },
            }}
          />

          <Grid
            size={{ xs: 12, sm: 12, lg: 5, xl: 4 }}
            display="flex"
            justifyContent="center"
            alignItems="center"
          >
            <Box>
              <AuthLogin
                title="Welcome to Sarvajna"
                subtitle={<Stack direction="row" spacing={1} mt={3}></Stack>}
              />
            </Box>
          </Grid>
        </Grid>
      </Box>
    </Paper>
  </PageContainer>
);

export default Login;
