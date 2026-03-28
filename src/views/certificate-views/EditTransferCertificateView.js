import React from 'react';
import Grid from '@mui/material/Grid2';
import Breadcrumb from '../../layouts/full/shared/breadcrumb/Breadcrumb';
import { Box } from '@mui/material';
import breadcrumbImg from 'src/assets/images/breadcrumb/emailSv.png';
import TCBanner from '/src/components/apps/userprofile/certificates/tc-certificate/TCBanner';
import PageContainer from '../../components/container/PageContainer';
import EditTCPage from '../../components/apps/userprofile/certificates/tc-certificate/EditTCPage';

const EditTransferCertificateView = () => {
  return (
    <PageContainer title="Edit TC" description="this is Edit TC page">
      <Breadcrumb title="Edit Transfer Certificate" subtitle={localStorage.getItem('currentBranchName') || ''}>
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
            <EditTCPage />
          </Grid>
        </Grid>
      </Grid>
    </PageContainer>
  );
};

export default EditTransferCertificateView;
