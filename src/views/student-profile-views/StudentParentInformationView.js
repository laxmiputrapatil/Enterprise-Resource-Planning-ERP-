import React from 'react';
import Grid from '@mui/material/Grid2';
import PageContainer from '../../components/container/PageContainer';
import Breadcrumb from '../../layouts/full/shared/breadcrumb/Breadcrumb';
import { Box } from '@mui/material';
import breadcrumbImg from 'src/assets/images/breadcrumb/emailSv.png';
import StudentParentInformationBanner from '../../components/apps/userprofile/admission/student-profile/student-parent-information/StudentParentInformationBanner';
import StudentParentInformationPage from '../../components/apps/userprofile/admission/student-profile/student-parent-information/StudentParentInformationPage';

const StudentParentInformationView = () => {
  
  return (
    <PageContainer title="Student Parent Info" description="this is Student Parent Info page">
      <Breadcrumb title="Student Parent Information" subtitle={localStorage.getItem('currentBranchName') || ''}>
        <Box>
          <img src={breadcrumbImg} alt={breadcrumbImg} width={'165px'} />
        </Box>
      </Breadcrumb>
      <Grid container spacing={3}>
        <Grid size={12}>
          <StudentParentInformationBanner />
        </Grid>

        {/* intro and Photos Card */}
        <Grid size={{ sm: 12, xs: 12, lg: 12 }}>
          <Grid size={12}>
            <StudentParentInformationPage />
          </Grid>
        </Grid>
      </Grid>
    </PageContainer>
  );
};

export default StudentParentInformationView;
