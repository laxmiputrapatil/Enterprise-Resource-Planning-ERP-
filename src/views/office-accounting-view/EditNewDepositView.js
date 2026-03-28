import React from 'react';
import Grid from '@mui/material/Grid2';
import PageContainer from '../../components/container/PageContainer';
import Breadcrumb from '../../layouts/full/shared/breadcrumb/Breadcrumb';
import { Box } from '@mui/material';
import breadcrumbImg from 'src/assets/images/breadcrumb/emailSv.png';
import AccountBanner from '../../components/apps/userprofile/office-accounting/account/AccountBanner';
import AddNewDepositPage from '../../components/apps/userprofile/office-accounting/new-deposit/AddNewDepositPage';
import EditNewDepositPage from '../../components/apps/userprofile/office-accounting/new-deposit/EditNewDepositPage';

const EditNewDepositView = () => {
  return (
    <PageContainer title="Edit Deposit" description="this is Edit Deposit page">
      <Breadcrumb title="Edit Deposit" subtitle={localStorage.getItem('currentBranchName') || ''}>
        <Box>
          <img src={breadcrumbImg} alt={breadcrumbImg} width={'165px'} />
        </Box>
      </Breadcrumb>
      <Grid container spacing={3}>
        <Grid size={12}>
          <AccountBanner />
        </Grid>

        {/* intro and Photos Card */}
        <Grid size={{ sm: 12, xs: 12, lg: 12 }}>
          <Grid size={12}>
            <EditNewDepositPage />
          </Grid>
        </Grid>
      </Grid>
    </PageContainer>
  );
};

export default EditNewDepositView;
