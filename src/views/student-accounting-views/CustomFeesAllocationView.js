import React from 'react';
import Grid from '@mui/material/Grid2';
import PageContainer from '../../components/container/PageContainer';
import Breadcrumb from '../../layouts/full/shared/breadcrumb/Breadcrumb';
import { Box } from '@mui/material';
import breadcrumbImg from 'src/assets/images/breadcrumb/emailSv.png';
import FeeAllocationBanner from '../../components/apps/userprofile/student-accounting/fee-allocation/FeeAllocationBanner';
import CustomFeesAllocationListPage from '../../components/apps/userprofile/student-accounting/fee-allocation/CustomFeesAllocationListPage';

const CustomFeesAllocationView = () => {
  return (
    <PageContainer title="Custom Fees Allocation" description="this is Custom Fees Allocation page">
      <Breadcrumb title="Custom Fee Allocation" subtitle={localStorage.getItem('currentBranchName') || ''}>
        <Box>
          <img src={breadcrumbImg} alt={breadcrumbImg} width={'165px'} />
        </Box>
      </Breadcrumb>
      <Grid container spacing={3}>
        <Grid size={12}>
          <FeeAllocationBanner />
        </Grid>

        {/* intro and Photos Card */}
        <Grid size={{ sm: 12, xs: 12, lg: 12 }}>
          <Grid size={12}>
            <CustomFeesAllocationListPage />
          </Grid>
        </Grid>
      </Grid>
    </PageContainer>
  );
};

export default CustomFeesAllocationView;
