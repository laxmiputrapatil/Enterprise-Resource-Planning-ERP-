import React, { useEffect } from 'react';
import Breadcrumb from '../../layouts/full/shared/breadcrumb/Breadcrumb';
import { Box, styled } from '@mui/material';
import breadcrumbImg from 'src/assets/images/breadcrumb/emailSv.png';
import OfficeAccountingTopCards from '../../components/dashboards/modern/OfficeAccountingTopCards';
import PageContainer from '../../components/container/PageContainer';

const OfficeAccountingView = () => {

  return (
    <PageContainer title="Office Accounting" description="this is Office Accounting page">
      <Breadcrumb title="Office Accounting" subtitle={localStorage.getItem('currentBranchName') || ''}>
        <Box>
          <img src={breadcrumbImg} alt={breadcrumbImg} width={'165px'} />
        </Box>
      </Breadcrumb>
      <OfficeAccountingTopCards />
    </PageContainer>
  );
};

export default OfficeAccountingView;
