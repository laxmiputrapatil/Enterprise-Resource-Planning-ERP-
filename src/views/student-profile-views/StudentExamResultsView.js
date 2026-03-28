import React from 'react';
import Grid from '@mui/material/Grid2';
import PageContainer from '../../components/container/PageContainer';
import Breadcrumb from '../../layouts/full/shared/breadcrumb/Breadcrumb';
import { Box } from '@mui/material';
import breadcrumbImg from 'src/assets/images/breadcrumb/emailSv.png';
import StudentExamResultsBanner from '../../components/apps/userprofile/admission/student-profile/student-exam-results/StudentExamResultsBanner';
import StudentExamResultsPage from '../../components/apps/userprofile/admission/student-profile/student-exam-results/StudentExamResultsPage';

const StudentExamResultsView = () => {
  
  return (
    <PageContainer title="Exam Results" description="this is Exam Results page">
      <Breadcrumb title="Student Exam Results" subtitle={localStorage.getItem('currentBranchName') || ''}>
        <Box>
          <img src={breadcrumbImg} alt={breadcrumbImg} width={'165px'} />
        </Box>
      </Breadcrumb>
      <Grid container spacing={3}>
        <Grid size={12}>
          <StudentExamResultsBanner />
        </Grid>

        {/* intro and Photos Card */}
        <Grid size={{ sm: 12, xs: 12, lg: 12 }}>
          <Grid size={12}>
            <StudentExamResultsPage />
          </Grid>
        </Grid>
      </Grid>
    </PageContainer>
  );
};

export default StudentExamResultsView;
