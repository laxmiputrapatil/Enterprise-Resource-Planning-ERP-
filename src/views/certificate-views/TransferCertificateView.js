import React from 'react';
import Grid from '@mui/material/Grid2';
import PageContainer from '../../components/container/PageContainer';
import Breadcrumb from '../../layouts/full/shared/breadcrumb/Breadcrumb';
import { Box } from '@mui/material';
import breadcrumbImg from 'src/assets/images/breadcrumb/emailSv.png';
import TCPage from '/src/components/apps/userprofile/certificates/tc-certificate/TCPage';
import TCBanner from '/src/components/apps/userprofile/certificates/tc-certificate/TCBanner';

const TransferCertificateView = () => {
  return (
    <PageContainer title="Transfer Certificate" description="this is Transfer Certificate page">
      <Breadcrumb title="Transfer Certificate" subtitle={localStorage.getItem('currentBranchName') || ''}>
        <Box>
          <img src={breadcrumbImg} alt={breadcrumbImg} width={'165px'} />
        </Box>
      </Breadcrumb>
      <Grid container spacing={3}>
        <Grid size={12}>
          <TCBanner />
        </Grid>

        {/* intro and Photos Card */}
        <Grid size={{ sm: 12, xs: 12, lg: 12 }}>
          <Grid size={12}>
            <TCPage />
          </Grid>
        </Grid>
      </Grid>
    </PageContainer>
  );
};

export default TransferCertificateView;
