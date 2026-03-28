import React from 'react';
import PageContainer from '../../components/container/PageContainer';
import ReceitReportsPage from '../../components/apps/userprofile/reports/receit-report/ReceitReportsPage';
import { Grid2 as Grid } from '@mui/material';

const ReceitReportView = () => {
  return (
    <PageContainer
      title="Collection Wise Reports"
      description="this is Collection Wise Reports page"
    >
      <Grid>
        <ReceitReportsPage />
      </Grid>
    </PageContainer>
  );
};

export default ReceitReportView;
