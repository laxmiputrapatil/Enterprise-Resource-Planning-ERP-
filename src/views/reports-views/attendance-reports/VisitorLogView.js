import React from 'react';
import PageContainer from '../../../components/container/PageContainer';
import VisitorLogReportPage from '../../../components/apps/userprofile/reports/attendance-report/day-report/VisitorLogReportPage';
import Breadcrumb from '../../../layouts/full/shared/breadcrumb/Breadcrumb';
import { Box } from '@mui/material';
import breadcrumbImg from 'src/assets/images/breadcrumb/emailSv.png';

const VisitorLogView = () => {
  return (
    <PageContainer title="Visitor Log Reports" description="this is Visitor Log reports page">
      {/* <Breadcrumb title="Visitor Log Reports" subtitle={localStorage.getItem('currentBranchName') || ''}>
        <Box>
          <img src={breadcrumbImg} alt={breadcrumbImg} width={'165px'} />
        </Box>
      </Breadcrumb> */}
      <VisitorLogReportPage />
    </PageContainer>
  );
};

export default VisitorLogView;