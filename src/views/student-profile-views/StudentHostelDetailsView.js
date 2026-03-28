import React from 'react';
import Grid from '@mui/material/Grid2';
import Breadcrumb from '../../layouts/full/shared/breadcrumb/Breadcrumb';
import { Box } from '@mui/material';
import breadcrumbImg from 'src/assets/images/breadcrumb/emailSv.png';
import PageContainer from '../../components/container/PageContainer';
import StudentHostelDetailsPage from '../../components/apps/userprofile/admission/student-profile/student-hostel-details/StudentHostelDetailsPage';
import StudentHostelBanner from '../../components/apps/userprofile/admission/student-profile/student-hostel-details/StudentHostelBanner';

const StudentHostelDetailsView = () => {
  
  return (
    <PageContainer title="Student Hostel Details" description="this is Student Hostel Details page">
      <Breadcrumb title="Student Hostel Details" subtitle={localStorage.getItem('currentBranchName') || ''}>
        <Box>
          <img src={breadcrumbImg} alt={breadcrumbImg} width={'165px'} />
        </Box>
      </Breadcrumb>
      <Grid container spacing={3}>
        <Grid size={12}>
          <StudentHostelBanner />
        </Grid>

        {/* intro and Photos Card */}
        <Grid size={{ sm: 12, xs: 12, lg: 12 }}>
          <Grid size={12}>
            <StudentHostelDetailsPage />
          </Grid>
        </Grid>
      </Grid>
    </PageContainer>
  );
};

export default StudentHostelDetailsView;
