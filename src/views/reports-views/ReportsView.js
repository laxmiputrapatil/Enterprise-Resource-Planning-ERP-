import React from 'react';
import { Box } from '@mui/material';
import breadcrumbImg from 'src/assets/images/breadcrumb/emailSv.png';
import ReportsTopCards from '../../components/dashboards/modern/ReportsTopCards';
import Breadcrumb from '../../layouts/full/shared/breadcrumb/Breadcrumb';
import PageContainer from '../../components/container/PageContainer';

const ReportsView = () => {

  return (
    <PageContainer  sx={{width : '100%'}}  title="Reports" description="this is reports page">
      <Breadcrumb title="Reports" subtitle={localStorage.getItem('currentBranchName') || ''}>
        <Box>
          <img src={breadcrumbImg} alt={breadcrumbImg} width={'165px'} />
        </Box>
      </Breadcrumb>

      <ReportsTopCards />
    </PageContainer>
  );
};

export default ReportsView;
