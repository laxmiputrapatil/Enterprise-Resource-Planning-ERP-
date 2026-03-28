import React from 'react';
import PageContainer from '../../../components/container/PageContainer';
import OverallReportPage from '../../../components/apps/userprofile/reports/attendance-report/day-report/OverallReportPage';
import Breadcrumb from '../../../layouts/full/shared/breadcrumb/Breadcrumb';
import { Box } from '@mui/material';
import breadcrumbImg from 'src/assets/images/breadcrumb/emailSv.png';

const OverallAttendanceView = () => {
  return (
    <PageContainer title="Overall Reports" description="this is Overall reports page">
      {/* <Breadcrumb title="Overall Reports" subtitle={localStorage.getItem('currentBranchName') || ''}>
        <Box>
          <img src={breadcrumbImg} alt={breadcrumbImg} width={'165px'} />
        </Box>
      </Breadcrumb> */}
      <OverallReportPage />
    </PageContainer>
  );
};

export default OverallAttendanceView;