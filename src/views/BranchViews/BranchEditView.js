import React from 'react';
import Grid from '@mui/material/Grid2';
import PageContainer from '../../components/container/PageContainer';
import Breadcrumb from '../../layouts/full/shared/breadcrumb/Breadcrumb';
import { Box } from '@mui/material';
import breadcrumbImg from 'src/assets/images/breadcrumb/emailSv.png';
import BranchEditPage from '../../components/apps/userprofile/branch/branch-edit/BranchEditPage';
import BranchEditBanner from '../../components/apps/userprofile/branch/branch-edit/BranchEditBanner';

const BranchEditView = () => {
  return (
    <PageContainer title="Edit Branch" description="this is Edit Branch page">
      <Breadcrumb title="Edit Branch" subtitle={localStorage.getItem('currentBranchName') || ''}>
        <Box>
          <img src={breadcrumbImg} alt={breadcrumbImg} width={'165px'} />
        </Box>
      </Breadcrumb>
      <Grid container spacing={3}>
        <Grid size={12}>
          <BranchEditBanner />
        </Grid>

        {/* intro and Photos Card */}
        <Grid size={{ sm: 12, xs: 12, lg: 12 }}>
          <Grid size={12}>
            <BranchEditPage />
          </Grid>
        </Grid>
      </Grid>
    </PageContainer>
  );
};

export default BranchEditView;
