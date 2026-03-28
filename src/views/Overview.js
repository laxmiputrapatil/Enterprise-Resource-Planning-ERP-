import React from 'react';
import Breadcrumb from '../layouts/full/shared/breadcrumb/Breadcrumb';
import {
  Box,
} from '@mui/material';
import breadcrumbImg from 'src/assets/images/breadcrumb/emailSv.png';
import PageContainer from '../components/container/PageContainer';
import OverviewTopcard from '../components/dashboards/modern/OverviewTopcard';


const Overview = () => {
  return (
    <PageContainer title="Overview" description="this is Overview page">
      <Breadcrumb title="Overview" subtitle={localStorage.getItem('currentBranchName') || ''}>
        <Box>
          <img src={breadcrumbImg} alt="breadcrumb" width="165px" />
        </Box>
      </Breadcrumb>

      {/* ✅ Include the top cards */}
      <OverviewTopcard/>
    </PageContainer>
  );
};

export default Overview;
