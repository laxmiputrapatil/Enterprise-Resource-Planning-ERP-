import React from 'react';
import { Link } from 'react-router';
import Grid from '@mui/material/Grid2';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import PageContainer from 'src/components/container/PageContainer';
import { Card } from '@mui/material';
import logIn from './logIn.jpg';
import justicImg from 'src/assets/images/Justic.jpg';
import AuthLogin from '../authForms/AuthLogin';

const Login = () => (
  <PageContainer title="Login" description="this is Login page">
    <Box
      sx={{
        minHeight: '100vh',
        position: 'relative',
        
        backgroundSize: 'cover',
        backgroundRepeat: 'no-repeat',
        backgroundPosition: 'center',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        '&:before': {
          content: '""',
          position: 'absolute',
          zIndex: 0,
          width: '100%',
          height: '100%',
          top: 0,
          left: 0,
          
          opacity: 0.38,
        },
      }}
    >
      <Grid
        container
        justifyContent="center"
        alignItems="flex-start"
        sx={{
          minHeight: '100vh',
          zIndex: 1,
          position: 'relative',
          px: 0,
          pt: 0, // ✅ No padding at the top
          pb: 4,
          marginTop: 0, // ✅ Ensure grid starts at very top
          width: '100%'
        }}
      >
        {/* FULL-WIDTH HEADER (spans whole page) */}
        <Grid xs={12} sx={{ width: '100%', px: 0 }}>
          <Card
            elevation={8}
            sx={{
              width: '100%',
              maxWidth: '100%',
              mx: 0,
              mt: 0,
              borderRadius: { xs: 0, sm: 0 },
              px: { xs: 2, sm: 4, md: 6 },
              py: { xs: 1.25, sm: 2 },
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexDirection: 'row',
              background: 'rgba(255,255,255,0.95)',
              backdropFilter: 'blur(8px)',
              border: '1px solid rgba(255,255,255,0.4)',
              boxShadow: '0 12px 24px rgba(0,0,0,0.08)',
              transition: 'all 0.3s ease',
              gap: { xs: 1, sm: 2 },
              position: 'sticky',
              top: 0,
              zIndex: 10,
            }}
          >
            {/* Logo - Left */}
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'flex-start',
                minWidth: { xs: '50px', sm: '70px' },
              }}
            >
              <Box
                component="img"
                src={'/Logo.png'}
                alt="Logo"
                sx={{
                  width: { xs: 50, md: 64 },
                  height: { xs: 50, md: 64 },
                  objectFit: 'contain',
                  filter: 'drop-shadow(0 4px 8px rgba(0,0,0,0.15))',
                }}
              />
            </Box>

            {/* Title - Center */}
            <Box
              sx={{
                flex: 1,
                textAlign: 'center',
                px: { xs: 1, sm: 3 },
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {/* For desktop - single line */}
              <Typography
                variant="h4"
                sx={{
                  fontWeight: 600,
                  color: '#1e535f',
                  background: 'linear-gradient(135deg, #1e535f 0%, #283781 100%)',
                  backgroundClip: 'text',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  lineHeight: 1.2,
                  mb: 0.5,
                  fontSize: {
                    xs: '1rem !important',
                    sm: '1.2rem !important',
                    md: '2.3rem !important',
                  },
                  display: { xs: 'none', sm: 'block' }, // hide on mobile
                  whiteSpace: 'nowrap',
                }}
              >
                Sarvajna & Justice Shivaraj  Patil PU College
              </Typography>

              {/* For mobile - two lines */}
              <Box
                sx={{
                  display: { xs: 'flex', sm: 'none' }, // show only on mobile
                  flexDirection: 'column',
                  alignItems: 'center',
                  lineHeight: 1.1,
                }}
              >
                <Typography
                  variant="h6"
                  sx={{
                    fontWeight: 800,
                    color: '#1e535f',
                    background: 'linear-gradient(135deg, #1e535f 0%, #283781 100%)',
                    backgroundClip: 'text',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    fontSize: '1rem !important',
                  }}
                >
                  Sarvajna & Justice
                </Typography>
                <Typography
                  variant="subtitle1"
                  sx={{
                    fontWeight: 700,
                    color: '#1e535f',
                    background: 'linear-gradient(135deg, #1e535f 0%, #283781 100%)',
                    backgroundClip: 'text',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    fontSize: '0.9rem !important',
                  }}
                >
                  Shivaraj  Patil PU College
                </Typography>
              </Box>
            </Box>

            {/* Justice Image - Right */}
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'flex-end',
                alignItems: 'center',
                minWidth: { xs: '50px', sm: '70px' },
              }}
            >
              <Box
                component="img"
                src={justicImg}
                alt="Justice Shivraj Patil"
                sx={{
                  width: { xs: 50, md: 64 },
                  height: { xs: 50, md: 64 },
                  objectFit: 'cover',
                  borderRadius: '50%',
                  boxShadow: '0 6px 16px rgba(0,0,0,0.12)',
                  border: '3px solid rgba(255,255,255,0.9)',
                }}
              />
            </Box>
          </Card>
        </Grid>


        {/* Centered Login Card */}
        <Grid
          xs={12}
          sm={10}
          md={8}
          lg={7}
          xl={6}
          sx={{
            width: { xs: '90%', sm: '80%', md: '70%', lg: '60%' },
            maxWidth: '550px',
          
 // Minimum height
          
            mx: 'auto',
            mt: { xs: 3, sm: 5 }
          }}
        >
          <Card
            elevation={16}
            sx={{
              px: { xs: 3, md: 6 },
              py: { xs: 3, md: 5 },
              background: 'rgba(255,255,255,0.95)',
              backdropFilter: 'blur(12px)',
              borderRadius: 4,
              border: '1px solid rgba(255,255,255,0.5)',
              boxShadow: '0 24px 48px rgba(0,0,0,0.15)',
              position: 'relative',
              overflow: 'hidden',
              transition: 'all 0.3s ease',
              '&:hover': {
                boxShadow: '0 0px 64px rgba(0,0,0,0.2)',
              },
              '&:before': {
                content: '""',
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                height: '6px',

              },
              '&:after': {
                content: '""',
                position: 'absolute',
                bottom: 0,
                right: 0,
                width: '120px',
                height: '120px',
                background:
                  'radial-gradient(circle, rgba(30,83,95,0.1) 0%, transparent 70%)',
                zIndex: 0,
              },
            }}
          >
            <Box sx={{ textAlign: 'center', mb: 3, position: 'relative', zIndex: 1 }}>
              <Typography
                variant="h3"
                sx={{
                  fontWeight: 800,
                  color: '#1e535f',
                  mb: 1,
                  background: 'linear-gradient(135deg, #1e535f 0%, #283781 100%)',
                  backgroundClip: 'text',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  fontSize: { xs: '1.3rem !important', sm: '1.5rem !important' },
                }}
              >
                Welcome Back
              </Typography>
            </Box>

            <Box sx={{ position: 'relative', zIndex: 1 }}>
              <AuthLogin
                subtitle={
                  <Stack direction="row" spacing={1} mt={2} justifyContent="center">
                    {/* subtitle content */}
                  </Stack>
                }
              />
            </Box>
          </Card>
        </Grid>
      </Grid>
    </Box>
  </PageContainer>
);

export default Login;
