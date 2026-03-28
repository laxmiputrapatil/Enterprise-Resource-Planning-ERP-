import React from 'react';
import PageContainer from '../../../components/container/PageContainer';
import MonthAndDayWiseReportPage from '../../../components/apps/userprofile/reports/attendance-report/day-report/MonthAndDayWiseReportPage';
import Breadcrumb from '../../../layouts/full/shared/breadcrumb/Breadcrumb';
import { Box } from '@mui/material';
import breadcrumbImg from 'src/assets/images/breadcrumb/emailSv.png';

const MonthAdnDayWiseView = () => {
  return (
    <PageContainer title="Month And Day Wise Reports" description="this is Month And Day Wise reports page">
      {/* <Breadcrumb title="Month And Day Wise Reports" subtitle={localStorage.getItem('currentBranchName') || ''}>
        <Box>
          <img src={breadcrumbImg} alt={breadcrumbImg} width={'165px'} />
        </Box>
      </Breadcrumb> */}
      <MonthAndDayWiseReportPage />
    </PageContainer>
  );
};

export default MonthAdnDayWiseView;