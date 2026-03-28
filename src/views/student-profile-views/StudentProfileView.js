import React from 'react';
import Grid from '@mui/material/Grid2';
import Breadcrumb from '../../layouts/full/shared/breadcrumb/Breadcrumb';
import { Box } from '@mui/material';
import breadcrumbImg from 'src/assets/images/breadcrumb/emailSv.png';
import StudentProfilePage from '../../components/apps/userprofile/admission/student-profile/student-basic-details/StudentProfilePage';
import PageContainer from '../../components/container/PageContainer';
import StudentProfileBanner from '../../components/apps/userprofile/admission/student-profile/student-basic-details/StudentProfileBanner';

const StudentProfileView = () => {
  
  return (
    <PageContainer title="Student Profile" description="this is Student Profile page">
      <Breadcrumb title="Student Profile" subtitle={localStorage.getItem('currentBranchName') || ''}>
        <Box>
          <img src={breadcrumbImg} alt={breadcrumbImg} width={'165px'} />
        </Box>
      </Breadcrumb>
      <Grid container spacing={3}>
        <Grid size={12}>
          <StudentProfileBanner />
        </Grid>

        {/* intro and Photos Card */}
        <Grid size={{ sm: 12, xs: 12, lg: 12 }}>
          <Grid size={12}>
            <StudentProfilePage />
          </Grid>
        </Grid>
      </Grid>
    </PageContainer>
  );
};

export default StudentProfileView;
