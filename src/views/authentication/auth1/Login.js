import React, { useEffect, useState } from 'react';
import { Link } from 'react-router';
import Grid from '@mui/material/Grid2';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import PageContainer from 'src/components/container/PageContainer';
import { Card } from '@mui/material';
import justicImg from 'src/assets/images/Justic.jpg';
import AuthLogin from '../authForms/AuthLogin';
import { axiosInstance } from '../../../api/apiInstance';


const Login = () => {

  const [companyName, setCompanyName] = useState("");
  const [companyLogo, setCompanyLogo] = useState("");
 const [companyLogo2, setCompanyLogo2] = useState(
  localStorage.getItem("companyLogo2") || ""
);


  useEffect(() => {
    fetchData();
  }, []);

async function fetchData() {

  const fd = new FormData();
  fd.append("programType", "getCompanyDetails");

  try {

    const response = await axiosInstance.post(
      "settings/setting",
      fd
    );

    if (response?.data?.success) {

      const data = response.data.data;

      const name = data.company_name || "";
      const logo = data.logo_url || "";
      const logo2 = data.logo2_url || "";
      const favicon = data.favicon_url || "";

      setCompanyName(name);
      setCompanyLogo(logo);
      setCompanyLogo2(logo2);

      // ⭐ store in localStorage
      localStorage.setItem("companyName", name);
      localStorage.setItem("companyLogo", logo);
      localStorage.setItem("companyLogo2", logo2);
      localStorage.setItem("favicon", favicon);

      // ⭐ update page title
      document.title = name || "ERP";

      // ⭐ update favicon
      const faviconLink = document.querySelector("link[rel='icon']");
      if (faviconLink && favicon) {
        faviconLink.href = favicon;
      }
    }

  } catch (error) {
    console.error("Error fetching company details:", error);
  }
}

  return (
    <PageContainer title="Login" description="this is Login page">
      {/* MAIN BACKGROUND */}
      <Box
        sx={{
          minHeight: '100vh',
          position: 'relative',
          background: 'linear-gradient(135deg, #e3f2fd 0%, #dbe5ff 40%, #c8ddff 100%)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          '&:before': {
            content: '""',
            position: 'absolute',
            inset: 0,
            background: 'rgba(255,255,255,0.3)',
            backdropFilter: 'blur(6px)',
            zIndex: 0,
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
            pt: 0,
            pb: 4,
            width: '100%',
          }}
        >
          {/* HEADER */}
          <Grid xs={12} sx={{ width: '100%', px: 0 }}>
            <Card
              elevation={6}
              sx={{
                width: '100%',
                px: { xs: 2, sm: 4, md: 6 },
                py: { xs: 1.5, sm: 2 },
                borderRadius: 0,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                background: 'rgba(255,255,255,0.75)',
                backdropFilter: 'blur(14px)',
                border: '1px solid rgba(255,255,255,0.4)',
                boxShadow: '0 8px 20px rgba(0,0,0,0.06)',
                transition: 'all 0.25s ease',
                position: 'sticky',
                top: 0,
                zIndex: 10,
                '&:hover': {
                  boxShadow: '0 12px 28px rgba(0,0,0,0.12)',
                },
              }}
            >
              {/* LOGO LEFT */}
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <Box
                  component="img"
                  src={companyLogo || '/Logo.png'}
                  alt="Logo"
                  sx={{
                    width: { xs: 48, md: 62 },
                    height: { xs: 48, md: 62 },
                    objectFit: 'contain',
                    filter: 'drop-shadow(0 4px 8px rgba(0,0,0,0.2))',
                  }}
                />
              </Box>

              {/* TITLE CENTER */}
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
                {/* Desktop Title */}
                <Typography
                  sx={{
                    fontWeight: 700,
                    background: 'linear-gradient(135deg, #19314a 0%, #283781 100%)',
                    WebkitBackgroundClip: 'text',
                    color: 'transparent',
                    letterSpacing: 0.5,
                    lineHeight: 1.2,
                    mb: 0.5,
                    fontSize: {
                      xs: '1rem !important',
                      sm: '1.2rem !important',
                      md: '2.1rem !important',
                    },
                    display: { xs: 'none', sm: 'block' },
                    whiteSpace: 'nowrap',
                  }}
                >
                  {companyName || "Onezo ERP"}
                </Typography>

                {/* Mobile Title (2 lines) */}
                <Box
                  sx={{
                    display: { xs: 'flex', sm: 'none' },
                    flexDirection: 'column',
                    alignItems: 'center',
                    lineHeight: 1.1,
                  }}
                >
                  <Typography
                    variant="h6"
                    sx={{
                      fontWeight: 800,
                      background: 'linear-gradient(135deg, #19314a 0%, #283781 100%)',
                      WebkitBackgroundClip: 'text',
                      color: 'transparent',
                      fontSize: '1rem !important',
                    }}
                  >
                {companyName || "Onezo ERP"}
                  </Typography>

                </Box>
              </Box>

              {/* JUSTICE IMAGE */}
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
              <Box
                component="img"
              src={companyLogo2 || justicImg}
                alt="Justice Shivraj Patil"
                sx={{
                  width: { xs: 52, md: 66 },
                  height: { xs: 52, md: 66 },
                  objectFit: 'cover',
                  borderRadius: '50%',
                  border: '3px solid rgba(255,255,255,0.8)',
                  boxShadow: '0 6px 20px rgba(0,0,0,0.18)',
                }}
              />
            </Box>
            </Card>
          </Grid>

          {/* LOGIN CARD CENTER */}
          <Grid
            xs={12}
            sm={10}
            md={8}
            lg={7}
            xl={6}
            sx={{
              width: { xs: '90%', sm: '80%', md: '70%', lg: '60%' },
              maxWidth: '550px',
              mx: 'auto',
              mt: { xs: 0, sm: 0 },
            }}
          >
            <Card
              elevation={14}
              sx={{
                px: { xs: 3, md: 5 },
                py: { xs: 3, md: 4 },
                background: 'rgba(255,255,255,0.78)',
                backdropFilter: 'blur(18px)',
                borderRadius: 4,
                border: '1px solid rgba(255,255,255,0.4)',
                boxShadow: '0 20px 40px rgba(0,0,0,0.12)',
                position: 'relative',
                overflow: 'hidden',
                transition: '0.3s ease',
                '&:hover': {
                  boxShadow: '0 28px 55px rgba(0,0,0,0.16)',
                  transform: 'translateY(-2px)',
                },
                '&:before': {
                  content: '""',
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  right: 0,
                  height: '5px',
                  background: '#F9FBFF',
                },
              }}
            >
              {/* TITLE */}
              <Box sx={{ textAlign: 'center', mb: 3 }}>
                <Typography
                  variant="h4"
                  sx={{
                    fontWeight: 800,
                    background: 'linear-gradient(135deg, #1e535f 0%, #283781 100%)',
                    WebkitBackgroundClip: 'text',
                    color: 'transparent',
                    mb: 1,
                  }}
                >
                  Welcome Back
                </Typography>

                <Typography
                  variant="subtitle2"
                  sx={{ opacity: 0.7, color: '#1e535f' }}
                >
                  Login to continue to your dashboard
                </Typography>
              </Box>

              {/* LOGIN FORM */}
              <Box>
                <AuthLogin
                  subtitle={
                    <Stack
                      direction="row"
                      spacing={1}
                      mt={2}
                      justifyContent="center"
                    ></Stack>
                  }
                />
              </Box>
            </Card>
          </Grid>
        </Grid>
      </Box>
    </PageContainer>
  )
};

export default Login;
