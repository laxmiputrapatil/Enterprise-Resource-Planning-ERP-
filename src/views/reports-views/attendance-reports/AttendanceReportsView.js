import React from 'react';
import { Box } from '@mui/material';
import breadcrumbImg from 'src/assets/images/breadcrumb/emailSv.png';
import AttendanceReportTopCards from '../../../components/dashboards/modern/AttendanceReportTopCards';
import Breadcrumb from '../../../layouts/full/shared/breadcrumb/Breadcrumb';
import PageContainer from '../../../components/container/PageContainer';

const AttendanceReportsView = () => {

  return (
    <PageContainer title="Attendance Reports" description="this is Attendance Reports page">
      <Breadcrumb title="Attendance Reports" subtitle={localStorage.getItem('currentBranchName') || ''}>
        <Box>
          <img src={breadcrumbImg} alt={breadcrumbImg} width={'165px'} />
        </Box>
      </Breadcrumb>

      <AttendanceReportTopCards />
    </PageContainer>
  );
};

export default AttendanceReportsView;
