import React from 'react';
import Grid from '@mui/material/Grid2';
import PageContainer from '../../components/container/PageContainer';
import Breadcrumb from '../../layouts/full/shared/breadcrumb/Breadcrumb';
import { Box } from '@mui/material';
import breadcrumbImg from 'src/assets/images/breadcrumb/emailSv.png';
import AccountBanner from '../../components/apps/userprofile/office-accounting/account/AccountBanner';
import AddNewExpensePage from '../../components/apps/userprofile/office-accounting/new-expense/AddNewExpensePage';

const AddNewExpenseView = () => {
  return (
    <PageContainer title="€Add Expense" description="this is €Add Expense page">
      <Breadcrumb title="Add New Expense" subtitle={localStorage.getItem('currentBranchName') || ''}>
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
            <AddNewExpensePage />
          </Grid>
        </Grid>
      </Grid>
    </PageContainer>
  );
};

export default AddNewExpenseView;
