import React, { useEffect } from 'react';
import Breadcrumb from '../layouts/full/shared/breadcrumb/Breadcrumb';
import { Box, styled, } from '@mui/material';
import breadcrumbImg from 'src/assets/images/breadcrumb/emailSv.png';
import TopCardsEmployee from '../components/dashboards/modern/TopCardsEmployee';

const Employee = () => {
  return (
    <PageContainer title="Employee" description="this is Employee page">
      <Breadcrumb title="Employee" subtitle={localStorage.getItem('currentBranchName') || ''}>
        <Box>
          <img src={breadcrumbImg} alt={breadcrumbImg} width={'165px'} />
        </Box>
      </Breadcrumb>
      <TopCardsEmployee />
    </PageContainer>
  )
}

export default Employee