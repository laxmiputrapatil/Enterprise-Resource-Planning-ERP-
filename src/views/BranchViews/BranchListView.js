import React from 'react';
import Grid from '@mui/material/Grid2';
import PageContainer from '../../components/container/PageContainer';
import Breadcrumb from '../../layouts/full/shared/breadcrumb/Breadcrumb';
import { Box } from '@mui/material';
import breadcrumbImg from 'src/assets/images/breadcrumb/emailSv.png';
import BranchListPage from '../../components/apps/userprofile/branch/branch-list/BranchListPage';
import BranchListBanner from '../../components/apps/userprofile/branch/branch-list/BranchListBanner';

const BranchListView = () => {
  return (
    <PageContainer title="Branch List" description="this is Branch List page">
      <Breadcrumb title="Branch List" subtitle={localStorage.getItem('currentBranchName') || ''}>
        <Box>
          <img src={breadcrumbImg} alt={breadcrumbImg} width={'165px'} />
        </Box>
      </Breadcrumb>
      <Grid container spacing={3}>
        <Grid size={12}>
          <BranchListBanner />
        </Grid>

        {/* intro and Photos Card */}
        <Grid size={{ sm: 12, xs: 12, lg: 12 }}>
          <Grid size={12}>
            <BranchListPage />
          </Grid>
        </Grid>
      </Grid>
    </PageContainer>
  );
};

export default BranchListView;
