import React, { useEffect } from 'react';
import { Link, useNavigate } from 'react-router';
import Grid from '@mui/material/Grid2';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import PageContainer from '../../../components/container/PageContainer';
import Logo from 'src/assets/Logo.png';
import Logo3 from 'src/assets/Logo3.png';
import AuthLoginForm from '../authForms/AuthLoginForm';
import { ReactComponent as LoginImg } from 'src/assets/svgs/LoginImg.svg';
import logIn from './logIn.jpg';

const Login = () => {
  const user = localStorage.getItem('authToken');
  const store = localStorage.getItem('storeId');
  const navigate = useNavigate(); // Initialize navigate

  useEffect(() => {
    if (!!user && !!store) {
      navigate('/', { replace: true });
    }
  }, [user, store]);

  return (
    <PageContainer title="Login" description="this is Login page">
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
        // sx={{
        //   position: 'relative',
        //   backgroundImage: `url(${logIn})`,
        //   backgroundSize: 'cover', // optional
        //   backgroundRepeat: 'no-repeat',
        //   backgroundPosition: 'center',
        //   '&:before': {
        //     content: '""',
        //     position: 'absolute',
        //     height: '100%',
        //     width: '100%',
        //   },
        // }}
      >
        <Grid container spacing={0} p={1.5} justifyContent="center" sx={{ height: '100vh' }}>
          <Grid
            size={{ xs: 12, sm: 12, lg: 12, xl: 12 }}
            display="flex"
            justifyContent="center"
            alignItems="center"
            width={'100%'}
            maxWidth={'1000px'}
          >
            <Card
              elevation={20}
              sx={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                zIndex: 1,
                width: '100%',
                maxWidth: '400px',
                margin: '0 auto',
              }}
            >
              <Box display="flex" alignItems="center" justifyContent="center">
                <img src={Logo3} width={120} />
              </Box>
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  flexDirection: ['column-reverse', 'row'], // Column on xs, row on sm and up
                  width: '100%',
                  zIndex: 1,
                }}
              >
                {/* <Box display="flex" alignItems="center" justifyContent="center">
                  <LoginImg style={{ width: 350, height: 350 }} />
                </Box> */}
                <Box
                  width={'100%'}
                  //  paddingRight={[0, 4]}
                  py={3}
                  px={2}
                  flexDirection={'column'}
                >
                  <AuthLoginForm />
                </Box>
              </Box>
            </Card>
          </Grid>
        </Grid>
      </Box>
    </PageContainer>
  );
};

export default Login;
