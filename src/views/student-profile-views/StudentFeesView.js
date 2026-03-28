import React from 'react';
import Grid from '@mui/material/Grid2';
import PageContainer from '../../components/container/PageContainer';
import Breadcrumb from '../../layouts/full/shared/breadcrumb/Breadcrumb';
import { Box } from '@mui/material';
import breadcrumbImg from 'src/assets/images/breadcrumb/emailSv.png';
import StudentFeesPage from '../../components/apps/userprofile/admission/student-profile/student-fees/StudentFeesPage';
import StudentFeesBanner from '../../components/apps/userprofile/admission/student-profile/student-fees/StudentFeesBanner';

const StudentFeesView = () => {
  console.log();

  return (
    <PageContainer title="Student Fees" description="this is Student Fees page">
      <Breadcrumb title="Student Fees" subtitle={localStorage.getItem('currentBranchName') || ''}>
        <Box>
          <img src={breadcrumbImg} alt={breadcrumbImg} width={'165px'} />
        </Box>
      </Breadcrumb>
      <Grid container spacing={3}>
        <Grid size={12}>
          <StudentFeesBanner />
        </Grid>

        {/* intro and Photos Card */}
        <Grid size={{ sm: 12, xs: 12, lg: 12 }}>
          <Grid size={12}>
            <StudentFeesPage />
          </Grid>
        </Grid>
      </Grid>
    </PageContainer>
  );
};

export default StudentFeesView;
