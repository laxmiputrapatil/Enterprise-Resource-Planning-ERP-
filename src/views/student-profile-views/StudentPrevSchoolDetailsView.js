import React from 'react';
import Grid from '@mui/material/Grid2';
import PageContainer from '../../components/container/PageContainer';
import Breadcrumb from '../../layouts/full/shared/breadcrumb/Breadcrumb';
import { Box } from '@mui/material';
import breadcrumbImg from 'src/assets/images/breadcrumb/emailSv.png';
import StudentPrevSchoolDetailsPage from '../../components/apps/userprofile/admission/student-profile/student-previous-school-details/StudentPrevSchoolDetailsPage';
import StudentPrevSchoolDetailsBanner from '../../components/apps/userprofile/admission/student-profile/student-previous-school-details/StudentPrevSchoolDetailsBanner';

const StudentPrevSchoolDetailsView = () => {
  
  return (
    <PageContainer title="Previous School Details" description="this is Previous School Details page">
      <Breadcrumb title="Previous School Details" subtitle={localStorage.getItem('currentBranchName') || ''}>
        <Box>
          <img src={breadcrumbImg} alt={breadcrumbImg} width={'165px'} />
        </Box>
      </Breadcrumb>
      <Grid container spacing={3}>
        <Grid size={12}>
          <StudentPrevSchoolDetailsBanner />
        </Grid>

        {/* intro and Photos Card */}
        <Grid size={{ sm: 12, xs: 12, lg: 12 }}>
          <Grid size={12}>
            <StudentPrevSchoolDetailsPage />
          </Grid>
        </Grid>
      </Grid>
    </PageContainer>
  );
};

export default StudentPrevSchoolDetailsView;
