import React, { useEffect } from 'react';
import Breadcrumb from '../../layouts/full/shared/breadcrumb/Breadcrumb';
import { Box, styled } from '@mui/material';
import breadcrumbImg from 'src/assets/images/breadcrumb/emailSv.png';
import BranchTopCards from '../../components/dashboards/modern/BranchTopCards';
import PageContainer from '../../components/container/PageContainer';

const BranchView = () => {

  return (
    <PageContainer title="Branch" description="this is Branch page">
      <Breadcrumb title="Branch" subtitle={localStorage.getItem('currentBranchName') || ''}>
        <Box>
          <img src={breadcrumbImg} alt={breadcrumbImg} width={'165px'} />
        </Box>
      </Breadcrumb>

      <BranchTopCards />
    </PageContainer>
  );
};

export default BranchView;
