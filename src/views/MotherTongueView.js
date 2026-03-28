import React from 'react';
import Grid from '@mui/material/Grid2';
import PageContainer from '../components/container/PageContainer';
import Breadcrumb from '../layouts/full/shared/breadcrumb/Breadcrumb';
import { Box } from '@mui/material';
import breadcrumbImg from 'src/assets/images/breadcrumb/emailSv.png';
import LanguageBanner from '../components/apps/userprofile/admission/language/LanguageBanner';
import LanguagePage from '../components/apps/userprofile/admission/language/LanguagePage';

const MotherTongueView = () => {
  return (
    <PageContainer title="Language" description="this is Language page">
      <Breadcrumb title="Language" subtitle={localStorage.getItem('currentBranchName') || ''}>
        <Box>
          <img src={breadcrumbImg} alt={breadcrumbImg} width={'165px'} />
        </Box>
      </Breadcrumb>
      <Grid container spacing={3}>
        <Grid size={12}>
          <LanguageBanner />
        </Grid>

        {/* intro and Photos Card */}
        <Grid size={{ sm: 12, xs: 12, lg: 12 }}>
          <Grid size={12}>
            <LanguagePage />
          </Grid>
        </Grid>
      </Grid>
    </PageContainer>
  );
};

export default MotherTongueView;
