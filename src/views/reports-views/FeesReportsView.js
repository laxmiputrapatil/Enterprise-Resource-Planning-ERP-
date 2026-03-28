import React from 'react';
import { Box } from '@mui/material';
import breadcrumbImg from 'src/assets/images/breadcrumb/emailSv.png';
import Breadcrumb from '../../layouts/full/shared/breadcrumb/Breadcrumb';
import FeesReportTopCards from '../../components/dashboards/modern/FeesReportTopCards';
import PageContainer from '../../components/container/PageContainer';

const FeesReportsView = () => {

  return (
    <PageContainer title="Fees Reports" description="this is User Profile page">
      <Breadcrumb title="Fees Reports" subtitle={localStorage.getItem('currentBranchName') || ''}>
        <Box>
          <img src={breadcrumbImg} alt={breadcrumbImg} width={'165px'} />
        </Box>
      </Breadcrumb>

      <FeesReportTopCards />
    </PageContainer>
  );
};

export default FeesReportsView;
