import React, { useEffect } from 'react';
import Breadcrumb from '../layouts/full/shared/breadcrumb/Breadcrumb';
import { Box, styled } from '@mui/material';
import breadcrumbImg from 'src/assets/images/breadcrumb/emailSv.png';
import PageContainer from '../components/container/PageContainer';
import PayrollTopCards from '../components/dashboards/modern/PayrollTopCards';

const PayrollView = () => {
  return (
    <PageContainer title="Payroll" description="this is Payroll page">
      <Breadcrumb title="Payroll" subtitle={localStorage.getItem('currentBranchName') || ''}>
        <Box>
          <img src={breadcrumbImg} alt={breadcrumbImg} width={'165px'} />
        </Box>
      </Breadcrumb>

      <PayrollTopCards />
    </PageContainer>
  );
};

export default PayrollView;
