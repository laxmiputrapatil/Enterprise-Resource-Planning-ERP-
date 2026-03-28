import React from 'react';
import Grid from '@mui/material/Grid2';
import PageContainer from '../../components/container/PageContainer';
import Breadcrumb from '../../layouts/full/shared/breadcrumb/Breadcrumb';
import { Box } from '@mui/material';
import breadcrumbImg from 'src/assets/images/breadcrumb/emailSv.png';
import BranchCreateBanner from '../../components/apps/userprofile/branch/branch-create/BranchCreateBanner';
import BranchCreatePage from '../../components/apps/userprofile/branch/branch-create/BranchCreatePage';
import TeacherAttendanceListPage from '../../components/apps/userprofile/attendance/teacher-attendance/TeacherAttendanceListPage';
import AttendanceBanner from '../../components/apps/userprofile/attendance/AttendanceBanner';

const TeacherAttendanceView = () => {
  return (
    <PageContainer title="Staff Attendance" description="this is staff attendance page">
      <Breadcrumb
        title="Staff Attendance"
        subtitle={localStorage.getItem('currentBranchName') || ''}
      >
        <Box>
          <img src={breadcrumbImg} alt={breadcrumbImg} width={'165px'} />
        </Box>
      </Breadcrumb>
      <Grid container spacing={3}>
        <Grid size={12}>
          <AttendanceBanner />
        </Grid>

        {/* intro and Photos Card */}
        <Grid size={{ sm: 12, xs: 12, lg: 12 }}>
          <Grid size={12}>
            <TeacherAttendanceListPage />
          </Grid>
        </Grid>
      </Grid>
    </PageContainer>
  );
};

export default TeacherAttendanceView;
