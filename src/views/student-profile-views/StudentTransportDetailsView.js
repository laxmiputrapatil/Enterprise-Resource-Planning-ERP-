import React from 'react';
import Grid from '@mui/material/Grid2';
import PageContainer from '../../components/container/PageContainer';
import Breadcrumb from '../../layouts/full/shared/breadcrumb/Breadcrumb';
import { Box } from '@mui/material';
import breadcrumbImg from 'src/assets/images/breadcrumb/emailSv.png';
import StudentBookIssueBanner from '../../components/apps/userprofile/admission/student-profile/student-book-issue/StudentBookIssueBanner';
import StudentBookIssuePage from '../../components/apps/userprofile/admission/student-profile/student-book-issue/StudentBookIssuePage';
import StudentTransportDetailsBanner from '../../components/apps/userprofile/admission/student-profile/student-transport-details/StudentTransportDetailsBanner';
import StudentTransportDetailsPage from '../../components/apps/userprofile/admission/student-profile/student-transport-details/StudentTransportDetailsPage';

const StudentTransportDetailsView = () => {

  return (
    <PageContainer title="Student Transport Details" description="this is Student Transport Details page">
      <Breadcrumb title="Student Transport Details" subtitle={localStorage.getItem('currentBranchName') || ''}>
        <Box>
          <img src={breadcrumbImg} alt={breadcrumbImg} width={'165px'} />
        </Box>
      </Breadcrumb>
      <Grid container spacing={3}>
        <Grid size={12}>
          <StudentTransportDetailsBanner />
        </Grid>

        {/* intro and Photos Card */}
        <Grid size={{ sm: 12, xs: 12, lg: 12 }}>
          <Grid size={12}>
            <StudentTransportDetailsPage />
          </Grid>
        </Grid>
      </Grid>
    </PageContainer>
  );
};

export default StudentTransportDetailsView;
