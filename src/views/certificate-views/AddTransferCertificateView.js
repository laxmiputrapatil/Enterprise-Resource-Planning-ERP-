import React from 'react';
import Grid from '@mui/material/Grid2';
import Breadcrumb from '../../layouts/full/shared/breadcrumb/Breadcrumb';
import { Box } from '@mui/material';
import breadcrumbImg from 'src/assets/images/breadcrumb/emailSv.png';
import TCBanner from '/src/components/apps/userprofile/certificates/tc-certificate/TCBanner';
import AddTCPage from '/src/components/apps/userprofile/certificates/tc-certificate/AddTCPage';
import PageContainer from '../../components/container/PageContainer';

const AddTransferCertificateView = () => {
  return (
    <PageContainer title="Add TC" description="this is Add TC page">
      <Breadcrumb title="Add Transfer Certificate" subtitle={localStorage.getItem('currentBranchName') || ''}>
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
            <AddTCPage />
          </Grid>
        </Grid>
      </Grid>
    </PageContainer>
  );
};

export default AddTransferCertificateView;
