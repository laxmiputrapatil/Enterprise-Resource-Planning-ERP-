import React from 'react';
import PageContainer from '../../../components/container/PageContainer';
import DayWiseReports from '../../../components/apps/userprofile/reports/attendance-report/day-report/DayWiseReports';
import { Box } from '@mui/material';
import Breadcrumb from '../../../layouts/full/shared/breadcrumb/Breadcrumb';
import breadcrumbImg from 'src/assets/images/breadcrumb/emailSv.png';

const DayWiseAttendanceView = () => {
  return (
    <PageContainer title="Day Wise Reports" description="this is day wise reports page">
      {/* <Breadcrumb title="Day Wise Reports" subtitle={localStorage.getItem('currentBranchName') || ''}>
        <Box>
          <img src={breadcrumbImg} alt={breadcrumbImg} width={'165px'} />
        </Box>
      </Breadcrumb> */}
      <DayWiseReports />
    </PageContainer>
  );
};

export default DayWiseAttendanceView;