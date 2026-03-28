import React from 'react';
import Grid from '@mui/material/Grid2';
import PageContainer from '../../components/container/PageContainer';
import Breadcrumb from '../../layouts/full/shared/breadcrumb/Breadcrumb';
import { Box } from '@mui/material';
import breadcrumbImg from 'src/assets/images/breadcrumb/emailSv.png';
import StudentBookIssueBanner from '../../components/apps/userprofile/admission/student-profile/student-book-issue/StudentBookIssueBanner';
import StudentBookIssuePage from '../../components/apps/userprofile/admission/student-profile/student-book-issue/StudentBookIssuePage';

const StudentBookIssueView = () => {
  
  return (
    <PageContainer title="Student Book Issue" description="this is Student Book Issue page">
      <Breadcrumb title="Student Book Issue" subtitle={localStorage.getItem('currentBranchName') || ''}>
        <Box>
          <img src={breadcrumbImg} alt={breadcrumbImg} width={'165px'} />
        </Box>
      </Breadcrumb>
      <Grid container spacing={3}>
        <Grid size={12}>
          <StudentBookIssueBanner />
        </Grid>

        {/* intro and Photos Card */}
        <Grid size={{ sm: 12, xs: 12, lg: 12 }}>
          <Grid size={12}>
            <StudentBookIssuePage />
          </Grid>
        </Grid>
      </Grid>
    </PageContainer>
  );
};

export default StudentBookIssueView;
