import React from 'react';
import Grid from '@mui/material/Grid2';
import PageContainer from '../components/container/PageContainer';
import Breadcrumb from '../layouts/full/shared/breadcrumb/Breadcrumb';
import { Box } from '@mui/material';
import breadcrumbImg from 'src/assets/images/breadcrumb/emailSv.png';
import StudentsBanner from '../components/apps/userprofile/admission/students/StudentsBanner';
import StudentsListPage from '../components/apps/userprofile/admission/students/StudentsListPage';

const StudentsListView = () => {
  return (
    <PageContainer title="Student List" description="this is Student List page">
      <Breadcrumb title="Students List" subtitle={localStorage.getItem('currentBranchName') || ''}>
        <Box>
          <img src={breadcrumbImg} alt={breadcrumbImg} width={'165px'} />
        </Box>
      </Breadcrumb>
      <Grid container spacing={3}>
        <Grid size={12}>
          <StudentsBanner />
        </Grid>

        {/* intro and Photos Card */}
        <Grid size={{ sm: 12, xs: 12, lg: 12 }}>
          <Grid size={12}>
            <StudentsListPage />
          </Grid>
        </Grid>
      </Grid>
    </PageContainer>
  );
};

export default StudentsListView;
