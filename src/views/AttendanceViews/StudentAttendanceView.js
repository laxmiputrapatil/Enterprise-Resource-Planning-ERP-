import React from 'react';
import Grid from '@mui/material/Grid2';
import PageContainer from '../../components/container/PageContainer';
import Breadcrumb from '../../layouts/full/shared/breadcrumb/Breadcrumb';
import { Box } from '@mui/material';
import breadcrumbImg from 'src/assets/images/breadcrumb/emailSv.png';
import StudentAttendanceListPage from '../../components/apps/userprofile/attendance/student-attendance/StudentAttendanceListPage';
import AttendanceBanner from '../../components/apps/userprofile/attendance/AttendanceBanner';

const StudentAttendanceView = () => {
  return (
    <PageContainer title="Student Attendance" description="this is Student Attendance page">
      <Grid container spacing={2}>
        <Grid size={{ sm: 12, xs: 12, lg: 12 }}>
          <Breadcrumb
            title="Student Attendance"
            subtitle={localStorage.getItem('currentBranchName') || ''}
          >
            <Box>
              <img src={breadcrumbImg} alt={breadcrumbImg} width={'165px'} />
            </Box>
          </Breadcrumb>
        </Grid>
        <Grid size={{ sm: 12, xs: 12, lg: 12 }}>
          <AttendanceBanner />
        </Grid>

        {/* intro and Photos Card */}
        <Grid size={{ sm: 12, xs: 12, lg: 12 }}>
          <StudentAttendanceListPage />
        </Grid>
      </Grid>
    </PageContainer>
  );
};

export default StudentAttendanceView;
