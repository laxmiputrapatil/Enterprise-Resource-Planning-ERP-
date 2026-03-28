import React from 'react';
import Grid from '@mui/material/Grid2';
import PageContainer from '../../components/container/PageContainer';
import Breadcrumb from '../../layouts/full/shared/breadcrumb/Breadcrumb';
import { Box } from '@mui/material';
import breadcrumbImg from 'src/assets/images/breadcrumb/emailSv.png';
import StudyCertificatePage from '/src/components/apps/userprofile/certificates/study-certificate/StudyCertificatePage';
import StudyCertificateBanner from '/src/components/apps/userprofile/certificates/study-certificate/StudyCertificateBanner';

const StudyCertificateView = () => {
  return (
    <PageContainer title="Study Certificate" description="this is Study Certificate page">
      <Breadcrumb
        title="Study Certificate"
        subtitle={localStorage.getItem('currentBranchName') || ''}
      >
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
            <StudyCertificatePage />
          </Grid>
        </Grid>
      </Grid>
    </PageContainer>
  );
};

export default StudyCertificateView;
