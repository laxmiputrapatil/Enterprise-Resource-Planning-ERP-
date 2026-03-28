import React from 'react';
import Grid from '@mui/material/Grid2';
import PageContainer from '../components/container/PageContainer';
import Breadcrumb from '../layouts/full/shared/breadcrumb/Breadcrumb';
import { Box } from '@mui/material';
import breadcrumbImg from 'src/assets/images/breadcrumb/emailSv.png';
import AdmissionBanner from '../components/apps/userprofile/reception/AdmissionBanner';
import AdmissionEnquiry from '../components/apps/userprofile/reception/AdmissionEnquiry';

const Enquiry = () => {
  return (
    <PageContainer title="Reception" description="this is Reception page">
      <Breadcrumb title="Reception" subtitle={localStorage.getItem('currentBranchName') || ''}>
        <Box>
          <img src={breadcrumbImg} alt={breadcrumbImg} width={'165px'} />
        </Box>
      </Breadcrumb>
      <Grid container spacing={3}>
        <Grid size={12}>
          <AdmissionBanner />
        </Grid>

        {/* intro and Photos Card */}
        <Grid size={{ sm: 12, xs: 12, lg: 4 }}>
          <Grid size={12}>
            <AdmissionEnquiry />
          </Grid>
        </Grid>
      </Grid>
    </PageContainer>
  );
};

export default Enquiry;
