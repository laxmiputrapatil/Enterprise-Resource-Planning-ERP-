import React from 'react';
import Grid from '@mui/material/Grid2';
import PageContainer from '../../components/container/PageContainer';
import Breadcrumb from '../../layouts/full/shared/breadcrumb/Breadcrumb';
import { Box } from '@mui/material';
import breadcrumbImg from 'src/assets/images/breadcrumb/emailSv.png';
import StudyCertificateBanner from '/src/components/apps/userprofile/certificates/study-certificate/StudyCertificateBanner';
import UpdateStudyCertificatePage from '../../components/apps/userprofile/certificates/study-certificate/UpdateStudyCertificatePage';

const UpdateStudyCertificateView = () => {
  return (
    <PageContainer title="Update Study Certificate" description="this is Update Study Certificate page">
      <Breadcrumb title="Update Study Certificate" subtitle={localStorage.getItem('currentBranchName') || ''}>
        <Box>
          <img src={breadcrumbImg} alt={breadcrumbImg} width={'165px'} />
        </Box>
      </Breadcrumb>
      <Grid container spacing={3}>
        <Grid size={12}>
          <StudyCertificateBanner />
        </Grid>

        {/* intro and Photos Card */}
        <Grid size={{ sm: 12, xs: 12, lg: 12 }}>
          <Grid size={12}>
            <UpdateStudyCertificatePage />
          </Grid>
        </Grid>
      </Grid>
    </PageContainer>
  );
};

export default UpdateStudyCertificateView;
