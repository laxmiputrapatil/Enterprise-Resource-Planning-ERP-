import React from 'react';
import Grid from '@mui/material/Grid2';
import Breadcrumb from '../../layouts/full/shared/breadcrumb/Breadcrumb';
import { Box } from '@mui/material';
import breadcrumbImg from 'src/assets/images/breadcrumb/emailSv.png';
import PageContainer from '../../components/container/PageContainer';
import StudentHealthBanner from '../../components/apps/userprofile/admission/student-profile/stdent-health/StudentHealthBanner';
import StudentHealth from '../../components/apps/userprofile/admission/student-profile/stdent-health/StudentHealth';

const StudentHealthDetails = () => {
  
  return (
    <PageContainer title="Student Health Details" description="This is Student Health page">
      <Breadcrumb title="Student Health" subtitle={localStorage.getItem('currentBranchName') || ''}>
        <Box>
          <img src={breadcrumbImg} alt={breadcrumbImg} width={'165px'} />
        </Box>
      </Breadcrumb>
      <Grid container spacing={3}>
        <Grid size={12}>
          <StudentHealthBanner />
        </Grid>

        {/* intro and Photos Card */}
        <Grid size={{ sm: 12, xs: 12, lg: 12 }}>
          <Grid size={12}>
            <StudentHealth />
          </Grid>
        </Grid>
      </Grid>
    </PageContainer>
  );
};

export default StudentHealthDetails;
