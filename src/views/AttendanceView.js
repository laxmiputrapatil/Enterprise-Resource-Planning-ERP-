import React from 'react';
import Grid from '@mui/material/Grid2';
import PageContainer from '../components/container/PageContainer';
import Breadcrumb from '../layouts/full/shared/breadcrumb/Breadcrumb';
import { Box } from '@mui/material';
import breadcrumbImg from 'src/assets/images/breadcrumb/emailSv.png';
import EmployeeBanner from '../components/apps/userprofile/employee/EmployeeBanner';
import CreateAdmissionPage from '../components/apps/userprofile/admission/create-admission/CreateAdmissionPage';
import CreateAdmissionBanner from '../components/apps/userprofile/admission/create-admission/CreateAdmissionBanner';

const AttendanceView = () => {
  return (
    <PageContainer title="Attendance " description="this is Attendance page">
      <Breadcrumb title="Student Attendance" subtitle={localStorage.getItem('currentBranchName') || ''}>
        <Box>
          <img src={breadcrumbImg} alt={breadcrumbImg} width={'165px'} />
        </Box>
      </Breadcrumb>
      <Grid container spacing={3}>
        <Grid size={12}>
          <CreateAdmissionBanner />
        </Grid>

        {/* intro and Photos Card */}
        <Grid size={{ sm: 12, xs: 12, lg: 12 }}>
          <Grid size={12}>
            <CreateAdmissionPage />
          </Grid>
        </Grid>
      </Grid>
    </PageContainer>
  );
};

export default AttendanceView;
