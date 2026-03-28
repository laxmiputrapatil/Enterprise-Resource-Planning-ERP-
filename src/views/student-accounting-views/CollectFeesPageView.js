import React from 'react';
import Grid from '@mui/material/Grid2';
import PageContainer from '../../components/container/PageContainer';
import CollectFeesPage from '../../components/apps/userprofile/student-accounting/fee-allocation/collect-fees/CollectFeesPage';

const CollectFeesPageView = () => {
  return (
    <PageContainer title="Collect Fees" description="this is Collect Fees page">
      <Grid container spacing={3}>
        <Grid size={{ sm: 12, xs: 12, lg: 12 }}>
          <Grid size={12}>
            <CollectFeesPage />
          </Grid>
        </Grid>
      </Grid>
    </PageContainer>
  );
};

export default CollectFeesPageView;
