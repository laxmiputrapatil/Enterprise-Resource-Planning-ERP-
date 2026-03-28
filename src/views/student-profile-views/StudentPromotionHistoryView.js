import React from 'react';
import Grid from '@mui/material/Grid2';
import PageContainer from '../../components/container/PageContainer';
import { Box } from '@mui/material';
import breadcrumbImg from 'src/assets/images/breadcrumb/emailSv.png';
import Breadcrumb from '../../layouts/full/shared/breadcrumb/Breadcrumb';
import StudentPromotionHistoryBanner from '../../components/apps/userprofile/admission/student-profile/student-promotion-history/StudentPromotionHistoryBanner';
import StudentPromotionHistoryPage from '../../components/apps/userprofile/admission/student-profile/student-promotion-history/StudentPromotionHistoryPage';

const StudentPromotionHistoryView = () => {
  
  return (
    <PageContainer title="Student Promption History" description="this is Student Promption History page">
      <Breadcrumb title="Student Promotion Hiostory" subtitle={localStorage.getItem('currentBranchName') || ''}>
        <Box>
          <img src={breadcrumbImg} alt={breadcrumbImg} width={'165px'} />
        </Box>
      </Breadcrumb>
      <Grid container spacing={3}>
        <Grid size={12}>
          <StudentPromotionHistoryBanner />
        </Grid>

        {/* intro and Photos Card */}
        <Grid size={{ sm: 12, xs: 12, lg: 12 }}>
          <Grid size={12}>
            <StudentPromotionHistoryPage/>
          </Grid>
        </Grid>
      </Grid>
    </PageContainer>
  );
};

export default StudentPromotionHistoryView;
