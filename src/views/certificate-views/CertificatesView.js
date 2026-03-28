import React, { useEffect } from 'react';
import Breadcrumb from '../../layouts/full/shared/breadcrumb/Breadcrumb';
import { Box, styled } from '@mui/material';
import breadcrumbImg from 'src/assets/images/breadcrumb/emailSv.png';
import CertificatesTopCards from '../../components/dashboards/modern/CertificatesTopCards';
import PageContainer from '../../components/container/PageContainer';

const CertificatesView = () => {
  return (
    <PageContainer title="Certificates" description="this is Certificates page">
      <Breadcrumb title="Certificates" subtitle={localStorage.getItem('currentBranchName') || ''}>
        <Box>
          <img src={breadcrumbImg} alt={breadcrumbImg} width={'165px'} />
        </Box>
      </Breadcrumb>

      <CertificatesTopCards />
    </PageContainer>
  );
};

export default CertificatesView;
